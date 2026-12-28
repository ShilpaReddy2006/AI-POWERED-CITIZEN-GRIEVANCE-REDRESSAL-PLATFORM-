package com.grievance.platform.scheduler;
import com.grievance.platform.entity.ComplaintStatus;import com.grievance.platform.repository.ComplaintRepository;import org.springframework.scheduling.annotation.Scheduled;import org.springframework.stereotype.Component;import org.springframework.transaction.annotation.Transactional;import java.time.Instant;import java.util.List;
@Component public class SlaScheduler {
 private final ComplaintRepository repo;public SlaScheduler(ComplaintRepository r){repo=r;}
 @Scheduled(fixedDelay=300000) @Transactional public void escalateOverdue(){var overdue=repo.findByStatusNotInAndDueAtBeforeAndEscalatedFalse(List.of(ComplaintStatus.RESOLVED,ComplaintStatus.REJECTED),Instant.now());overdue.forEach(c->c.setEscalated(true));}
}
