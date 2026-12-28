package com.grievance.platform.entity;
import jakarta.persistence.*;
import java.time.Instant;
@Entity @Table(name="complaints", indexes={@Index(name="idx_complaint_status",columnList="status"),@Index(name="idx_complaint_created",columnList="createdAt")})
public class Complaint {
 @Id @GeneratedValue(strategy=GenerationType.IDENTITY) private Long id;
 @Column(nullable=false,length=160) private String title;
 @Column(nullable=false,columnDefinition="TEXT") private String description;
 @Column(length=80) private String category;
 @Column(length=100) private String department;
 @Enumerated(EnumType.STRING) @Column(nullable=false,length=20) private Priority priority=Priority.MEDIUM;
 @Enumerated(EnumType.STRING) @Column(nullable=false,length=20) private ComplaintStatus status=ComplaintStatus.PENDING;
 @Column(length=500) private String address;
 private Double latitude; private Double longitude;
 @Column(length=1000) private String imageUrl;
 @Column(columnDefinition="TEXT") private String aiSummary;
 @Column(columnDefinition="TEXT") private String adminRemark;
 @Column(nullable=false) private Instant createdAt=Instant.now();
 @Column(nullable=false) private Instant dueAt;
 private Instant resolvedAt;
 @Column(nullable=false) private boolean escalated=false;
 @ManyToOne(fetch=FetchType.LAZY,optional=false) @JoinColumn(name="citizen_id") private User citizen;
 public Long getId(){return id;} public String getTitle(){return title;} public void setTitle(String v){title=v;}
 public String getDescription(){return description;} public void setDescription(String v){description=v;}
 public String getCategory(){return category;} public void setCategory(String v){category=v;}
 public String getDepartment(){return department;} public void setDepartment(String v){department=v;}
 public Priority getPriority(){return priority;} public void setPriority(Priority v){priority=v;}
 public ComplaintStatus getStatus(){return status;} public void setStatus(ComplaintStatus v){status=v;}
 public String getAddress(){return address;} public void setAddress(String v){address=v;}
 public Double getLatitude(){return latitude;} public void setLatitude(Double v){latitude=v;}
 public Double getLongitude(){return longitude;} public void setLongitude(Double v){longitude=v;}
 public String getImageUrl(){return imageUrl;} public void setImageUrl(String v){imageUrl=v;}
 public String getAiSummary(){return aiSummary;} public void setAiSummary(String v){aiSummary=v;}
 public String getAdminRemark(){return adminRemark;} public void setAdminRemark(String v){adminRemark=v;}
 public Instant getCreatedAt(){return createdAt;} public Instant getDueAt(){return dueAt;} public void setDueAt(Instant v){dueAt=v;}
 public Instant getResolvedAt(){return resolvedAt;} public void setResolvedAt(Instant v){resolvedAt=v;}
 public boolean isEscalated(){return escalated;} public void setEscalated(boolean v){escalated=v;}
 public User getCitizen(){return citizen;} public void setCitizen(User v){citizen=v;}
}
