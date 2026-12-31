package com.grievance.platform.controller;

import com.grievance.platform.dto.ComplaintDtos.*;
import com.grievance.platform.entity.Role;
import com.grievance.platform.entity.User;
import com.grievance.platform.service.*;
import jakarta.validation.Valid;
import org.springframework.core.io.Resource;
import org.springframework.core.io.UrlResource;
import org.springframework.http.*;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.nio.file.Files;
import java.nio.file.Path;
import java.util.List;
import java.util.NoSuchElementException;

@RestController
@RequestMapping("/api/complaints")
public class ComplaintController {
    private final ComplaintService complaints;
    private final AuthService auth;
    private final FileStorageService storage;

    public ComplaintController(ComplaintService c, AuthService a, FileStorageService s) {
        complaints = c;
        auth = a;
        storage = s;
    }

    @PostMapping(consumes = MediaType.APPLICATION_JSON_VALUE)
    public ComplaintResponse create(@Valid @RequestBody CreateRequest r, Authentication a) {
        return complaints.create(r, auth.current(a.getName()));
    }

    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ComplaintResponse createMultipart(
            @RequestParam("title") String title,
            @RequestParam("description") String description,
            @RequestParam(value = "address", required = false) String address,
            @RequestParam(value = "latitude", required = false) Double latitude,
            @RequestParam(value = "longitude", required = false) Double longitude,
            @RequestPart(value = "image", required = false) MultipartFile image,
            Authentication a) {
        if (title == null || title.isBlank() || title.trim().length() > 160) {
            throw new IllegalArgumentException("Title is required and must be at most 160 characters");
        }
        if (description == null || description.isBlank() || description.trim().length() > 10000) {
            throw new IllegalArgumentException("Description is required and must be at most 10000 characters");
        }
        CreateRequest req = new CreateRequest(title, description, address, latitude, longitude, null);
        return complaints.createWithImage(req, image, auth.current(a.getName()));
    }

    @GetMapping("/my")
    public List<ComplaintResponse> mine(Authentication a) {
        return complaints.mine(auth.current(a.getName()));
    }

    @GetMapping("/{id}")
    public ComplaintResponse get(@PathVariable Long id, Authentication a) {
        User viewer = auth.current(a.getName());
        return complaints.get(id, viewer, viewer.getRole() == Role.ADMIN);
    }

    @GetMapping("/{id}/image/{filename}")
    public ResponseEntity<Resource> image(
            @PathVariable Long id,
            @PathVariable String filename,
            Authentication a) throws Exception {
        User viewer = auth.current(a.getName());
        Path path = complaints.resolveImage(id, filename, viewer, viewer.getRole() == Role.ADMIN);
        if (!Files.exists(path) || !Files.isReadable(path)) {
            throw new NoSuchElementException("Complaint image not found");
        }
        Resource resource = new UrlResource(path.toUri());
        return ResponseEntity.ok()
                .contentType(MediaType.parseMediaType(storage.contentTypeFor(filename)))
                .cacheControl(CacheControl.maxAge(java.time.Duration.ofMinutes(5)).cachePrivate())
                .body(resource);
    }
}
