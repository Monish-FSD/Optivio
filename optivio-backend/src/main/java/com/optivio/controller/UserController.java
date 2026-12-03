package com.optivio.controller;

import com.optivio.dto.UserUpdateRequest;
import com.optivio.entity.User;
import com.optivio.service.UserService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/users")
public class UserController {

    private final UserService userService;

    public UserController(UserService userService) {
        this.userService = userService;
    }

    @GetMapping("/profile")
    public ResponseEntity<User> getProfile(Principal principal) {
        return ResponseEntity.ok(userService.getProfile(principal.getName()));
    }

    @PutMapping("/profile")
    public ResponseEntity<User> updateProfile(Principal principal, @RequestBody UserUpdateRequest request) {
        return ResponseEntity.ok(userService.updateProfile(principal.getName(), request));
    }

    /** Admin: list all users from DB with their roles */
    @GetMapping("/all")
    public ResponseEntity<?> getAllUsers() {
        try {
            List<User> users = userService.getAllUsers();
            // Return safe subset: no password hash
            var result = users.stream().map(u -> Map.of(
                "id",      u.getId(),
                "name",    u.getName() != null ? u.getName() : "",
                "email",   u.getEmail() != null ? u.getEmail() : "",
                "role",    u.getRole() != null ? u.getRole() : "USER",
                "company", u.getCompany() != null ? u.getCompany() : "",
                "phone",   u.getPhone() != null ? u.getPhone() : ""
            )).toList();
            return ResponseEntity.ok(result);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }
}
