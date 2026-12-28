package com.grievance.platform.entity;
import jakarta.persistence.*;
import java.time.Instant;
@Entity @Table(name="complaint_updates")
public class ComplaintUpdate {
 @Id @GeneratedValue(strategy=GenerationType.IDENTITY) private Long id;
 @ManyToOne(optional=false) @JoinColumn(name="complaint_id") private Complaint complaint;
 @Enumerated(EnumType.STRING) private ComplaintStatus status;
 @Column(length=1000) private String remark;
 @ManyToOne(optional=false) @JoinColumn(name="updated_by") private User updatedBy;
 @Column(nullable=false) private Instant createdAt=Instant.now();
 protected ComplaintUpdate(){}
 public ComplaintUpdate(Complaint c, ComplaintStatus s, String r, User u){complaint=c;status=s;remark=r;updatedBy=u;}
 public Long getId(){return id;} public ComplaintStatus getStatus(){return status;} public String getRemark(){return remark;} public Instant getCreatedAt(){return createdAt;}
}
