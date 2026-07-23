package com.vidhyardhi.backend.service;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

@Service
public class NotificationService {
    
    @Autowired
    private JavaMailSender mailSender;

    public void sendOtp(String identifier, Integer otp) {
        if (identifier.contains("@")) {
            SimpleMailMessage message = new SimpleMailMessage();
            message.setFrom("futurefitnessnellore@gmail.com");
            message.setTo(identifier);
            message.setSubject("Your Vidhyardhi ERP Login OTP");
            message.setText("Your OTP for login is: " + otp + "\n\nThis OTP is valid for 10 minutes.");
            
            mailSender.send(message);
            System.out.println("Email sent successfully to " + identifier);
        } else {
            // MOCK IMPLEMENTATION for SMS
            System.out.println("\n=========================================");
            System.out.println("Sending SMS OTP to: " + identifier);
            System.out.println("OTP Code: " + otp);
            System.out.println("=========================================\n");
        }
    }
}
