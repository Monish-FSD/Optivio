package com.optivio.controller;

import com.optivio.dto.UserUpdateRequest;
import com.optivio.entity.User;
import com.optivio.service.UserService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;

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
}
