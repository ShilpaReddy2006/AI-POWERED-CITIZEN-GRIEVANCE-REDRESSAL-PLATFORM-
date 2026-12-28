package com.grievance.platform.repository;
import com.grievance.platform.entity.ComplaintUpdate; import org.springframework.data.jpa.repository.JpaRepository; import java.util.List;
public interface ComplaintUpdateRepository extends JpaRepository<ComplaintUpdate,Long>{ List<ComplaintUpdate> findByComplaintIdOrderByCreatedAtAsc(Long id); }
