package com.grievance.platform.repository;

import com.grievance.platform.entity.*;
import org.springframework.data.jpa.repository.JpaRepository;
import java.time.Instant;
import java.util.*;

public interface ComplaintRepository extends JpaRepository<Complaint, Long> {

    List<Complaint> findByCitizenIdOrderByCreatedAtDesc(Long id);

    List<Complaint> findAllByOrderByCreatedAtDesc();

    long countByStatus(ComplaintStatus status);

    List<Complaint> findByStatusNotInAndDueAtBeforeAndEscalatedFalse(
            Collection<ComplaintStatus> statuses, Instant now
    );

    long countByStatusNotInAndDueAtBefore(
            Collection<ComplaintStatus> statuses, Instant now
    );
}