package com.grievance.platform.controller;
import com.grievance.platform.dto.ComplaintDtos.*;import com.grievance.platform.service.*;import jakarta.validation.Valid;import org.springframework.security.core.Authentication;import org.springframework.web.bind.annotation.*;
@RestController @RequestMapping("/api/complaints")
public class ComplaintController {
 private final ComplaintService complaints;private final AuthService auth;
 public ComplaintController(ComplaintService c,AuthService a){complaints=c;auth=a;}
 @PostMapping public ComplaintResponse create(@Valid @RequestBody CreateRequest r,Authentication a){return complaints.create(r,auth.current(a.getName()));}
 @GetMapping("/my") public java.util.List<ComplaintResponse> mine(Authentication a){return complaints.mine(auth.current(a.getName()));}
 @GetMapping("/{id}") public ComplaintResponse get(@PathVariable Long id,Authentication a){return complaints.get(id,auth.current(a.getName()),false);}
}
