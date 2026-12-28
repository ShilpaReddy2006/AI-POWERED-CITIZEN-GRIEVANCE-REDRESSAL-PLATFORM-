package com.grievance.platform.controller;
import com.grievance.platform.dto.AuthDtos.*;import com.grievance.platform.service.AuthService;import jakarta.validation.Valid;import org.springframework.security.core.Authentication;import org.springframework.web.bind.annotation.*;
@RestController @RequestMapping("/api/auth")
public class AuthController {
 private final AuthService service;public AuthController(AuthService s){service=s;}
 @PostMapping("/register") public AuthResponse register(@Valid @RequestBody RegisterRequest r){return service.register(r);}
 @PostMapping("/login") public AuthResponse login(@Valid @RequestBody LoginRequest r){return service.login(r);}
 @GetMapping("/me") public UserResponse me(Authentication a){var u=service.current(a.getName());return new UserResponse(u.getId(),u.getFullName(),u.getEmail(),u.getRole().name());}
}
