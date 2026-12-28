package com.grievance.platform.controller;
import com.grievance.platform.dto.ComplaintDtos.*;import com.grievance.platform.service.*;import jakarta.validation.Valid;import org.springframework.security.core.Authentication;import org.springframework.web.bind.annotation.*;
@RestController @RequestMapping("/api/admin")
public class AdminController {
 private final ComplaintService complaints;private final AuthService auth;
 public AdminController(ComplaintService c,AuthService a){complaints=c;auth=a;}
 @GetMapping("/dashboard") public Dashboard dashboard(){return complaints.dashboard();}
 @GetMapping("/complaints") public java.util.List<ComplaintResponse> all(){return complaints.all();}
 @GetMapping("/complaints/map") public java.util.List<ComplaintResponse> map(){return complaints.mapComplaints();}
 @GetMapping("/complaints/{id}") public ComplaintResponse get(@PathVariable Long id,Authentication a){return complaints.get(id,auth.current(a.getName()),true);}
 @PutMapping("/complaints/{id}/status") public ComplaintResponse status(@PathVariable Long id,@Valid @RequestBody StatusRequest r,Authentication a){return complaints.updateStatus(id,r,auth.current(a.getName()));}
}
