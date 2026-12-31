
package com.grievance.platform.service;

import com.grievance.platform.dto.ComplaintDtos.*;
import com.grievance.platform.entity.*;
import com.grievance.platform.repository.*;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.nio.file.Path;
import java.time.*;
import java.util.*;

@Service
public class ComplaintService {

    private final ComplaintRepository complaints;
    private final ComplaintUpdateRepository updates;
    private final AiClassificationService ai;
    private final FileStorageService storage;

    public ComplaintService(
            ComplaintRepository c,
            ComplaintUpdateRepository u,
            AiClassificationService a,
            FileStorageService s
    ) {
        complaints = c;
        updates = u;
        ai = a;
        storage = s;
    }

    @Transactional
    public ComplaintResponse create(CreateRequest r, User citizen) {

        var cl = ai.classify(r.title(), r.description());

        Complaint c = new Complaint();

        c.setTitle(r.title().trim());
        c.setDescription(r.description().trim());
        c.setAddress(r.address());
        c.setLatitude(r.latitude());
        c.setLongitude(r.longitude());
        c.setImageUrl(r.imageUrl());

        c.setCategory(cl.category());
        c.setDepartment(cl.department());
        c.setPriority(Priority.valueOf(cl.priority()));
        c.setAiSummary(cl.summary() + "\nReason: " + cl.reason());

        int hours = switch (c.getPriority()) {
            case HIGH -> 24;
            case MEDIUM -> 48;
            case LOW -> 72;
        };

        c.setDueAt(Instant.now().plus(Duration.ofHours(hours)));
        c.setCitizen(citizen);

        complaints.save(c);

        updates.save(
                new ComplaintUpdate(
                        c,
                        c.getStatus(),
                        "Complaint submitted",
                        citizen
                )
        );

        return toResponse(c);
    }

    @Transactional
    public ComplaintResponse createWithImage(CreateRequest r, MultipartFile image, User citizen) {
        String stored = null;
        try {
            if (image != null && !image.isEmpty()) {
                stored = storage.storeImage(image);
            }

            var cl = ai.classify(r.title(), r.description());

            Complaint c = new Complaint();
            c.setTitle(r.title().trim());
            c.setDescription(r.description().trim());
            c.setAddress(r.address());
            c.setLatitude(r.latitude());
            c.setLongitude(r.longitude());

            c.setCategory(cl.category());
            c.setDepartment(cl.department());
            c.setPriority(Priority.valueOf(cl.priority()));
            c.setAiSummary(cl.summary() + "\nReason: " + cl.reason());

            int hours = switch (c.getPriority()) {
                case HIGH -> 24;
                case MEDIUM -> 48;
                case LOW -> 72;
            };

            c.setDueAt(Instant.now().plus(Duration.ofHours(hours)));
            c.setCitizen(citizen);

            complaints.save(c);

            if (stored != null) {
                c.setImageUrl("/api/complaints/" + c.getId() + "/image/" + stored);
                complaints.save(c);
            }

            updates.save(new ComplaintUpdate(c, c.getStatus(), "Complaint submitted", citizen));
            return toResponse(c);
        } catch (RuntimeException e) {
            storage.deleteQuietly(stored);
            throw e;
        }
    }

    @Transactional(readOnly = true)
    public Path resolveImage(Long id, String filename, User viewer, boolean admin) {
        Complaint c = complaints.findById(id)
                .orElseThrow(() -> new NoSuchElementException("Complaint not found"));

        if (!admin && !c.getCitizen().getId().equals(viewer.getId())) {
            throw new SecurityException("You cannot view this complaint image");
        }

        String expected = "/api/complaints/" + id + "/image/" + filename;
        if (c.getImageUrl() == null || !c.getImageUrl().equals(expected)) {
            throw new NoSuchElementException("Complaint image not found");
        }

        return storage.loadImage(filename);
    }

    @Transactional(readOnly = true)
    public List<ComplaintResponse> mine(User u) {

        return complaints.findByCitizenIdOrderByCreatedAtDesc(u.getId())
                .stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public ComplaintResponse get(Long id, User viewer, boolean admin) {

        Complaint c = complaints.findById(id)
                .orElseThrow(() ->
                        new NoSuchElementException("Complaint not found")
                );

        if (!admin && !c.getCitizen().getId().equals(viewer.getId())) {
            throw new SecurityException(
                    "You cannot view this complaint"
            );
        }

        return toResponse(c);
    }

    @Transactional(readOnly = true)
    public List<ComplaintResponse> all() {

        return complaints.findAllByOrderByCreatedAtDesc()
                .stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional
    public ComplaintResponse updateStatus(
            Long id,
            StatusRequest r,
            User admin
    ) {

        Complaint c = complaints.findById(id)
                .orElseThrow(() ->
                        new NoSuchElementException("Complaint not found")
                );

        if (c.getStatus() == ComplaintStatus.RESOLVED
                || c.getStatus() == ComplaintStatus.REJECTED) {

            throw new IllegalArgumentException(
                    "Closed complaints cannot be changed"
            );
        }

        if (r.status() == ComplaintStatus.REJECTED
                && (r.remark() == null || r.remark().isBlank())) {

            throw new IllegalArgumentException(
                    "A reason is required to reject a complaint"
            );
        }

        if (r.status() == ComplaintStatus.PENDING) {
            throw new IllegalArgumentException(
                    "Status cannot be moved back to PENDING"
            );
        }

        c.setStatus(r.status());
        c.setAdminRemark(r.remark());

        if (r.status() == ComplaintStatus.RESOLVED) {
            c.setResolvedAt(Instant.now());
        }

        complaints.save(c);

        updates.save(
                new ComplaintUpdate(
                        c,
                        r.status(),
                        r.remark(),
                        admin
                )
        );

        return toResponse(c);
    }

    public Dashboard dashboard() {

        long total = complaints.count();

        long pending = complaints.countByStatus(
                ComplaintStatus.PENDING
        );

        long progress = complaints.countByStatus(
                ComplaintStatus.IN_PROGRESS
        );

        long resolved = complaints.countByStatus(
                ComplaintStatus.RESOLVED
        );

        long rejected = complaints.countByStatus(
                ComplaintStatus.REJECTED
        );

        long overdue = complaints.countByStatusNotInAndDueAtBefore(
                List.of(
                        ComplaintStatus.RESOLVED,
                        ComplaintStatus.REJECTED
                ),
                Instant.now()
        );

        return new Dashboard(
                total,
                pending,
                progress,
                resolved,
                rejected,
                overdue
        );
    }

    // Map API: keep the Hibernate session open while converting complaints.
    @Transactional(readOnly = true)
    public List<ComplaintResponse> mapComplaints() {

        return all().stream()
                .filter(c ->
                        c.latitude() != null
                                && c.longitude() != null
                )
                .toList();
    }

    private ComplaintResponse toResponse(Complaint c) {

        var history = updates
                .findByComplaintIdOrderByCreatedAtAsc(c.getId())
                .stream()
                .map(u ->
                        new UpdateResponse(
                                u.getId(),
                                u.getStatus().name(),
                                u.getRemark(),
                                null,
                                u.getCreatedAt()
                        )
                )
                .toList();

        return new ComplaintResponse(
                c.getId(),
                c.getTitle(),
                c.getDescription(),
                c.getCategory(),
                c.getDepartment(),
                c.getPriority().name(),
                c.getStatus().name(),
                c.getAddress(),
                c.getLatitude(),
                c.getLongitude(),
                c.getImageUrl(),
                c.getAiSummary(),
                c.getAdminRemark(),
                c.getCreatedAt(),
                c.getDueAt(),
                c.getResolvedAt(),
                c.isEscalated(),
                c.getCitizen().getFullName(),
                c.getCitizen().getEmail(),
                history
        );
    }
}
