package com.grievance.platform.service;
import com.grievance.platform.dto.AuthDtos.*; import com.grievance.platform.entity.*; import com.grievance.platform.repository.UserRepository; import com.grievance.platform.security.JwtService;
import org.springframework.security.crypto.password.PasswordEncoder; import org.springframework.stereotype.Service;
@Service
public class AuthService {
 private final UserRepository users;private final PasswordEncoder encoder;private final JwtService jwt;
 public AuthService(UserRepository u,PasswordEncoder e,JwtService j){users=u;encoder=e;jwt=j;}
 public AuthResponse register(RegisterRequest r){
  String email=r.email().trim().toLowerCase();if(users.existsByEmail(email))throw new IllegalArgumentException("Email is already registered");
  User u=new User();u.setFullName(r.fullName().trim());u.setEmail(email);u.setPassword(encoder.encode(r.password()));u.setRole(Role.CITIZEN);users.save(u);return response(u);
 }
 public AuthResponse login(LoginRequest r){User u=users.findByEmail(r.email().trim().toLowerCase()).orElseThrow(()->new IllegalArgumentException("Invalid email or password"));if(!encoder.matches(r.password(),u.getPassword()))throw new IllegalArgumentException("Invalid email or password");return response(u);}
 public User current(String email){return users.findByEmail(email).orElseThrow();}
 private AuthResponse response(User u){return new AuthResponse(jwt.generate(u.getEmail()),u.getId(),u.getFullName(),u.getEmail(),u.getRole().name());}
}
