package com.optivio.service;

import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Service;

import jakarta.mail.MessagingException;
import jakarta.mail.internet.MimeMessage;

@Service
public class EmailService {

    private final JavaMailSender mailSender;

    public EmailService(JavaMailSender mailSender) {
        this.mailSender = mailSender;
    }

    /**
     * Sends an HTML email verification code to the user.
     */
    public void sendVerificationEmail(String toEmail, String userName, String code) {
        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");

            helper.setTo(toEmail);
            helper.setSubject("Optivio – Your Email Verification Code");
            helper.setFrom("optilytics@gmail.com");

            String html = buildVerificationEmailHtml(userName, code);
            helper.setText(html, true);

            mailSender.send(message);
        } catch (MessagingException e) {
            throw new RuntimeException("Failed to send verification email: " + e.getMessage(), e);
        }
    }

    /**
     * Sends an HTML two-factor authentication code to the user.
     */
    public void send2FAEmail(String toEmail, String userName, String code) {
        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");

            helper.setTo(toEmail);
            helper.setSubject("Optivio – Your Two-Factor Authentication Code");
            helper.setFrom("optilytics@gmail.com");

            String html = build2FAEmailHtml(userName, code);
            helper.setText(html, true);

            mailSender.send(message);
        } catch (MessagingException e) {
            throw new RuntimeException("Failed to send 2FA email: " + e.getMessage(), e);
        }
    }

    private String buildVerificationEmailHtml(String userName, String code) {
        return "<!DOCTYPE html>" +
                "<html><head><meta charset='UTF-8'></head>" +
                "<body style='margin:0;padding:0;background:#0f0f1a;font-family:Inter,Arial,sans-serif;'>" +
                "<table width='100%' cellpadding='0' cellspacing='0' style='background:#0f0f1a;padding:40px 0;'>" +
                "<tr><td align='center'>" +
                "<table width='560' cellpadding='0' cellspacing='0' style='background:linear-gradient(135deg,#1a1a2e,#16213e);border-radius:16px;border:1px solid rgba(99,102,241,0.3);overflow:hidden;'>"
                +
                "<tr><td style='background:linear-gradient(135deg,#6366f1,#8b5cf6);padding:32px;text-align:center;'>" +
                "<h1 style='color:#fff;margin:0;font-size:28px;font-weight:700;letter-spacing:-0.5px;'>📊 Optivio</h1>"
                +
                "<p style='color:rgba(255,255,255,0.8);margin:6px 0 0;font-size:14px;'>Sales Intelligence Platform</p>"
                +
                "</td></tr>" +
                "<tr><td style='padding:40px 48px;'>" +
                "<h2 style='color:#e2e8f0;margin:0 0 16px;font-size:22px;font-weight:600;'>Verify your email address</h2>"
                +
                "<p style='color:#94a3b8;margin:0 0 28px;font-size:15px;line-height:1.6;'>Hi <strong style='color:#c7d2fe;'>"
                + userName + "</strong>, welcome to Optivio! " +
                "Use the code below to verify your email and activate your account.</p>" +
                "<div style='background:rgba(99,102,241,0.1);border:1px solid rgba(99,102,241,0.3);border-radius:12px;padding:24px;text-align:center;margin:0 0 28px;'>"
                +
                "<p style='color:#94a3b8;margin:0 0 8px;font-size:12px;text-transform:uppercase;letter-spacing:2px;'>Verification Code</p>"
                +
                "<span style='color:#6366f1;font-size:42px;font-weight:700;letter-spacing:12px;'>" + code + "</span>" +
                "</div>" +
                "<p style='color:#64748b;margin:0;font-size:13px;line-height:1.6;'>This code expires in <strong style='color:#94a3b8;'>10 minutes</strong>. "
                +
                "If you did not create an account, please ignore this email.</p>" +
                "</td></tr>" +
                "<tr><td style='background:rgba(0,0,0,0.2);padding:20px 48px;border-top:1px solid rgba(99,102,241,0.15);'>"
                +
                "<p style='color:#475569;margin:0;font-size:12px;text-align:center;'>© 2025 Optivio · Sales Intelligence Platform</p>"
                +
                "</td></tr>" +
                "</table></td></tr></table>" +
                "</body></html>";
    }

    private String build2FAEmailHtml(String userName, String code) {
        return "<!DOCTYPE html>" +
                "<html><head><meta charset='UTF-8'></head>" +
                "<body style='margin:0;padding:0;background:#0f0f1a;font-family:Inter,Arial,sans-serif;'>" +
                "<table width='100%' cellpadding='0' cellspacing='0' style='background:#0f0f1a;padding:40px 0;'>" +
                "<tr><td align='center'>" +
                "<table width='560' cellpadding='0' cellspacing='0' style='background:linear-gradient(135deg,#1a1a2e,#16213e);border-radius:16px;border:1px solid rgba(99,102,241,0.3);overflow:hidden;'>"
                +
                "<tr><td style='background:linear-gradient(135deg,#7c3aed,#6366f1);padding:32px;text-align:center;'>" +
                "<h1 style='color:#fff;margin:0;font-size:28px;font-weight:700;letter-spacing:-0.5px;'>🔑 Optivio</h1>"
                +
                "<p style='color:rgba(255,255,255,0.8);margin:6px 0 0;font-size:14px;'>Two-Factor Authentication</p>" +
                "</td></tr>" +
                "<tr><td style='padding:40px 48px;'>" +
                "<h2 style='color:#e2e8f0;margin:0 0 16px;font-size:22px;font-weight:600;'>Your login code</h2>" +
                "<p style='color:#94a3b8;margin:0 0 28px;font-size:15px;line-height:1.6;'>Hi <strong style='color:#c7d2fe;'>"
                + userName + "</strong>, " +
                "a sign-in attempt was made on your Optivio account. Use the code below to complete login.</p>" +
                "<div style='background:rgba(124,58,237,0.1);border:1px solid rgba(124,58,237,0.3);border-radius:12px;padding:24px;text-align:center;margin:0 0 28px;'>"
                +
                "<p style='color:#94a3b8;margin:0 0 8px;font-size:12px;text-transform:uppercase;letter-spacing:2px;'>2FA Code</p>"
                +
                "<span style='color:#7c3aed;font-size:42px;font-weight:700;letter-spacing:12px;'>" + code + "</span>" +
                "</div>" +
                "<p style='color:#64748b;margin:0;font-size:13px;line-height:1.6;'>This code expires in <strong style='color:#94a3b8;'>5 minutes</strong>. "
                +
                "If you did not attempt to log in, please secure your account immediately.</p>" +
                "</td></tr>" +
                "<tr><td style='background:rgba(0,0,0,0.2);padding:20px 48px;border-top:1px solid rgba(99,102,241,0.15);'>"
                +
                "<p style='color:#475569;margin:0;font-size:12px;text-align:center;'>© 2025 Optivio · Sales Intelligence Platform</p>"
                +
                "</td></tr>" +
                "</table></td></tr></table>" +
                "</body></html>";
    }
}
