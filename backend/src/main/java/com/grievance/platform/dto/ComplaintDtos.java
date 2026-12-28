package com.grievance.platform.dto;
import jakarta.validation.constraints.*;
import java.time.Instant; import java.util.List;
public class ComplaintDtos {
 public record CreateRequest(@NotBlank @Size(max=160) String title,@NotBlank @Size(max=10000) String description,
  String address, Double latitude, Double longitude, String imageUrl){}
 public record StatusRequest(@NotNull com.grievance.platform.entity.ComplaintStatus status,String remark){}
 public record UpdateResponse(Long id,String status,String remark,String updatedBy,Instant createdAt){}
 public record ComplaintResponse(Long id,String title,String description,String category,String department,String priority,
  String status,String address,Double latitude,Double longitude,String imageUrl,String aiSummary,String adminRemark,
  Instant createdAt,Instant dueAt,Instant resolvedAt,boolean escalated,String citizenName,String citizenEmail,List<UpdateResponse> history){}
 public record Classification(String category,String priority,String department,String summary,String reason){}
 public record Dashboard(long total,long pending,long inProgress,long resolved,long rejected,long overdue){}
}
