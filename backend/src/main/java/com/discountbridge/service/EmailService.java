package com.discountbridge.service;

import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;

@Service
@Slf4j
public class EmailService {

    private final JavaMailSender mailSender;

    @Value("${spring.mail.username:}")
    private String mailUsername;

    @Value("${app.frontend.url:http://localhost:5173}")
    private String frontendUrl;

    public EmailService(@Autowired(required = false) JavaMailSender mailSender) {
        this.mailSender = mailSender;
    }

    public void sendPasswordResetEmail(String toEmail, String resetToken) {
        String resetLink = frontendUrl + "/reset-password?token=" + resetToken;

        if (!isSmtpConfigured()) {
            log.info("[DEV ONLY] SMTP not configured. Password reset link for {}: {}", toEmail, resetLink);
            return;
        }

        try {
            SimpleMailMessage message = new SimpleMailMessage();
            message.setFrom(mailUsername);
            message.setTo(toEmail);
            message.setSubject("DiscountBridge — Reset your password");
            message.setText(
                    "Hello,\n\n" +
                    "We received a request to reset your DiscountBridge password.\n" +
                    "Click the link below to choose a new password (valid for 1 hour):\n\n" +
                    resetLink + "\n\n" +
                    "If you did not request this, you can safely ignore this email.\n\n" +
                    "— DiscountBridge Team"
            );
            mailSender.send(message);
            log.info("Password reset email sent to {}", toEmail);
        } catch (Exception ex) {
            log.error("Failed to send password reset email to {}: {}", toEmail, ex.getMessage());
        }
    }

    public boolean isSmtpConfigured() {
        return mailSender != null && StringUtils.hasText(mailUsername);
    }
}
