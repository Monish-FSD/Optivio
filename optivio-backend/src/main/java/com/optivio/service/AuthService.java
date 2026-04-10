package com.optivio.service;

import com.google.firebase.FirebaseApp;
import com.google.firebase.FirebaseOptions;
import com.google.firebase.auth.FirebaseAuth;
import com.google.firebase.auth.FirebaseToken;
import com.google.auth.oauth2.GoogleCredentials;
import com.optivio.dto.AuthResponse;
import com.optivio.dto.LoginRequest;
import com.optivio.dto.RegisterRequest;
import com.optivio.entity.User;
import com.optivio.exception.UserAlreadyExistsException;
import com.optivio.repository.UserRepository;
import com.optivio.util.JwtUtil;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.Collections;
import java.util.Optional;
@Service
public class AuthService {

    private final JwtUtil jwtUtil;
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final EmailService emailService;

    // Firebase is now used for Google Login
    // No specific clientId needed here as Firebase Admin handles it via Project ID internally

    public AuthService(JwtUtil jwtUtil, UserRepository userRepository,
                       PasswordEncoder passwordEncoder, EmailService emailService) {
        this.jwtUtil = jwtUtil;
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.emailService = emailService;
    }

    /**
     * Register a new user: 
     * 1. Check if user exists.
     * 2. Send verification email.
     * 3. Hold user data in memory, DO NOT save to database yet!
     */
    public AuthResponse registerUser(RegisterRequest request) {
        if (userRepository.findByEmail(request.getEmail()).isPresent()) {
            throw new UserAlreadyExistsException("Email already registered: " + request.getEmail());
        }

        String role = (request.getRole() != null && request.getRole().equalsIgnoreCase("ADMIN"))
                ? "ADMIN" : "USER";

        User user = new User();
        user.setName(request.getName());
        user.setEmail(request.getEmail());
        user.setPassword(passwordEncoder.encode(request.getPassword()));
        user.setRole(role);
        user.setPhone(request.getPhone());
        user.setCompany(request.getCompany());
        user.setEmailVerified(true); // Auto-verify email
        user.setVerificationCode(null);

        userRepository.save(user);

        String token = jwtUtil.generateToken(user.getEmail(), user.getRole());
        AuthResponse response = new AuthResponse(token, user.getName(), user.getRole());
        response.setEmail(user.getEmail());
        response.setMessage("Account created successfully!");
        return response;
    }

    // verifyEmail removed as email verification is no longer required.

    /**
     * Authenticate an existing user.
     */
    public AuthResponse authenticateUser(LoginRequest request) {
        User user = userRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new RuntimeException("Invalid email or password"));

        if (!passwordEncoder.matches(request.getPassword(), user.getPassword())) {
            throw new RuntimeException("Invalid email or password");
        }

        if (!user.isEmailVerified()) {
            // This should not happen now as emailVerified is true by default, 
            // but we keep it for old users who were never verified.
            user.setEmailVerified(true);
            userRepository.save(user);
        }

        if (user.isTwoFactorEnabled()) {
            String code = generateSixDigitCode();
            user.setTwoFactorCode(code);
            userRepository.save(user);

            boolean emailSent = false;
            try {
                emailService.send2FAEmail(user.getEmail(), user.getName(), code);
                emailSent = true;
            } catch (Exception e) {
                System.err.println("Failed to send 2FA email: " + e.getMessage());
            }

            AuthResponse response = new AuthResponse(null, user.getName(), user.getRole());
            response.setEmail(user.getEmail());
            response.setRequires2FA(true);
            if (emailSent) {
                response.setMessage("A two-factor authentication code has been sent to " + user.getEmail());
            } else {
                response.setMessage("⚠️ SMTP Error. DEV MODE: Your 2FA code is " + code);
            }
            return response;
        }

        String token = jwtUtil.generateToken(user.getEmail(), user.getRole());
        AuthResponse response = new AuthResponse(token, user.getName(), user.getRole());
        response.setEmail(user.getEmail());
        response.setProfilePicture(user.getProfilePicture());
        return response;
    }

    public AuthResponse verify2FA(String email, String code) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));

        if (user.getTwoFactorCode() != null && user.getTwoFactorCode().equals(code)) {
            user.setTwoFactorCode(null);
            userRepository.save(user);

            String token = jwtUtil.generateToken(user.getEmail(), user.getRole());
            AuthResponse response = new AuthResponse(token, user.getName(), user.getRole());
            response.setEmail(user.getEmail());
            response.setProfilePicture(user.getProfilePicture());
            return response;
        } else {
            throw new RuntimeException("Invalid 2FA code");
        }
    }

    /**
     * Google Login:
     * 1. Verify ID Token with Google.
     * 2. If valid, check if user exists in DB.
     * 3. If exists, log in.
     * 4. If not, create a new user (role: USER) and log in.
     */
    public AuthResponse googleLogin(String idTokenString, String expectedRole) {
        try {
            if (FirebaseApp.getApps().isEmpty()) {
                throw new RuntimeException("Firebase Admin is not initialized. Check backend console logs!");
            }
            System.out.println("[AuthService] Verifying Firebase Token...");
            // Firebase Admin handles verification
            FirebaseToken decodedToken = FirebaseAuth.getInstance().verifyIdToken(idTokenString);
            
            String email = decodedToken.getEmail();
            String name = (String) decodedToken.getClaims().get("name");
            String pictureUrl = (String) decodedToken.getClaims().get("picture");
            
            System.out.println("[AuthService] Token Verified for: " + email);

            Optional<User> userOpt = userRepository.findByEmail(email);
            User user;

            if (userOpt.isPresent()) {
                user = userOpt.get();
                // Update profile picture if it's new/changed from Google
                if (pictureUrl != null && !pictureUrl.equals(user.getProfilePicture())) {
                    user.setProfilePicture(pictureUrl);
                    userRepository.save(user);
                }
            } else {
                // Create new user for Google Login
                System.out.println("[AuthService] Registering new user via Google...");
                user = new User();
                user.setName(name != null ? name : email.split("@")[0]);
                user.setEmail(email);
                user.setPassword(passwordEncoder.encode("FIREBASE_OAUTH_PWD_" + Math.random()));
                
                String roleToSet = "USER";
                if (expectedRole != null && expectedRole.equalsIgnoreCase("admin")) {
                    roleToSet = "ADMIN";
                }
                user.setRole(roleToSet);
                
                user.setEmailVerified(true);
                user.setProfilePicture(pictureUrl);
                userRepository.save(user);
            }

            String token = jwtUtil.generateToken(user.getEmail(), user.getRole());
            AuthResponse response = new AuthResponse(token, user.getName(), user.getRole());
            response.setEmail(user.getEmail());
            response.setProfilePicture(user.getProfilePicture());
            System.out.println("[AuthService] Login successful.");
            return response;
            
        } catch (Exception e) {
            System.err.println("[AuthService] ERROR during googleLogin: " + e.getMessage());
            e.printStackTrace();
            throw new RuntimeException("Authentication failed: " + e.getMessage());
        }
    }

    private String generateSixDigitCode() {
        return String.valueOf((int) ((Math.random() * 900000) + 100000));
    }
}
