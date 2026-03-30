package com.optivio.dto;

public class AuthResponse {
    private String token;
    private String name;
    private String role;
    private String message;
    private boolean requires2FA;
    private boolean requiresEmailVerification;
    private String simulatedCode; // We pass this back in dev so the UI can auto-fill or display it, since we have no real email server
    private String email;
    private String profilePicture;

    public AuthResponse() {}

    public AuthResponse(String token, String name, String role) {
        this.token = token;
        this.name = name;
        this.role = role;
    }

    public String getToken() { return token; }
    public void setToken(String token) { this.token = token; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getRole() { return role; }
    public void setRole(String role) { this.role = role; }

    public String getMessage() { return message; }
    public void setMessage(String message) { this.message = message; }

    public boolean isRequires2FA() { return requires2FA; }
    public void setRequires2FA(boolean requires2FA) { this.requires2FA = requires2FA; }

    public boolean isRequiresEmailVerification() { return requiresEmailVerification; }
    public void setRequiresEmailVerification(boolean requiresEmailVerification) { this.requiresEmailVerification = requiresEmailVerification; }

    public String getSimulatedCode() { return simulatedCode; }
    public void setSimulatedCode(String simulatedCode) { this.simulatedCode = simulatedCode; }

    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }

    public String getProfilePicture() { return profilePicture; }
    public void setProfilePicture(String profilePicture) { this.profilePicture = profilePicture; }
}
