package com.optivio.service;

import com.optivio.dto.UserUpdateRequest;
import com.optivio.entity.User;
import com.optivio.repository.UserRepository;
import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class UserService {

    private final UserRepository userRepository;

    public UserService(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    public User updateProfile(String email, UserUpdateRequest request) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));
        
        if (request.getName() != null) user.setName(request.getName());
        if (request.getPhone() != null) user.setPhone(request.getPhone());
        if (request.getCompany() != null) user.setCompany(request.getCompany());
        if (request.getProfilePicture() != null) user.setProfilePicture(request.getProfilePicture());
        user.setTwoFactorEnabled(request.isTwoFactorEnabled());

        return userRepository.save(user);
    }

    public User getProfile(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));
    }

    /** Admin: fetch all registered users from DB */
    public List<User> getAllUsers() {
        return userRepository.findAll();
    }
}
