package com.vidhyardhi.backend.service;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Service;
import jakarta.mail.MessagingException;
import jakarta.mail.internet.MimeMessage;

@Service
public class NotificationService {
    
    @Autowired
    private JavaMailSender mailSender;

    @Value("${spring.mail.username}")
    private String fromEmail;

    public void sendOtp(String identifier, Integer otp) {
        sendOtp(identifier, otp, false);
    }

    public void sendOtp(String identifier, Integer otp, boolean isSignUp) {
        if (identifier.contains("@")) {
            try {
                MimeMessage message = mailSender.createMimeMessage();
                MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");
                
                String subject = isSignUp ? "Your Vidhyardhi ERP Sign Up OTP" : "Your Vidhyardhi ERP Login OTP";
                String subtitle = isSignUp 
                    ? "Enter the 6-digit code sent to your registered email to complete your sign up."
                    : "Enter the 6-digit code sent to your registered email to complete your login.";
                
                String otpStr = String.format("%06d", otp);
                StringBuilder digitsHtml = new StringBuilder();
                for (int i = 0; i < otpStr.length(); i++) {
                    char digit = otpStr.charAt(i);
                    digitsHtml.append("<td style=\"padding: 0 4px;\">")
                              .append("<div style=\"width: 45px; height: 45px; line-height: 45px; border: 1.5px solid #e9d5ff; border-radius: 10px; font-size: 20px; font-weight: bold; color: #3c0d66; text-align: center; background-color: #faf5ff;\">")
                              .append(digit)
                              .append("</div>")
                              .append("</td>");
                }

                String htmlContent = "<!DOCTYPE html>\n" +
                    "<html>\n" +
                    "<head>\n" +
                    "    <meta charset=\"utf-8\">\n" +
                    "    <meta name=\"viewport\" content=\"width=device-width, initial-scale=1.0\">\n" +
                    "    <title>OTP Verification</title>\n" +
                    "</head>\n" +
                    "<body style=\"margin: 0; padding: 0; background-color: #f8f6fc; font-family: 'Outfit', 'Inter', 'Helvetica Neue', Helvetica, Arial, sans-serif;\">\n" +
                    "    <table border=\"0\" cellpadding=\"0\" cellspacing=\"0\" width=\"100%\" style=\"background-color: #f8f6fc; padding: 40px 0;\">\n" +
                    "        <tr>\n" +
                    "            <td align=\"center\">\n" +
                    "                <table border=\"0\" cellpadding=\"0\" cellspacing=\"0\" width=\"100%\" style=\"max-width: 480px; background-color: #ffffff; border-radius: 24px; overflow: hidden; border: 1px solid #f1ecf7; box-shadow: 0 10px 25px rgba(60, 13, 102, 0.05); text-align: center;\">\n" +
                    "                    <tr>\n" +
                    "                        <td align=\"center\" style=\"background: #4B1A7A; background: linear-gradient(135deg, #4B1A7A 0%, #2E0B54 100%); padding: 40px 30px;\">\n" +
                    "                            <div style=\"background-color: #ffffff; padding: 12px 24px; border-radius: 18px; display: inline-block; margin-bottom: 24px; box-shadow: 0 4px 15px rgba(0, 0, 0, 0.15);\">\n" +
                    "                                <img src=\"https://www.vidhyardhischoolnellore.com/assets/logo-DZmZnB3w.png\" alt=\"Vidhyardhi Logo\" style=\"height: 55px; max-width: 140px; display: block; border: none; outline: none; text-decoration: none;\" />\n" +
                    "                            </div>\n" +
                    "                            <h2 style=\"margin: 0 0 10px 0; font-size: 26px; font-weight: 700; color: #ffffff; letter-spacing: 0.5px;\">OTP Verification</h2>\n" +
                    "                            <p style=\"margin: 0; font-size: 14px; line-height: 1.5; color: #dcd1eb;\">\n" +
                    "                                " + subtitle + "\n" +
                    "                            </p>\n" +
                    "                        </td>\n" +
                    "                    </tr>\n" +
                    "                    <tr>\n" +
                    "                        <td align=\"center\" style=\"padding: 40px 30px; background-color: #ffffff;\">\n" +
                    "                            <table border=\"0\" cellpadding=\"0\" cellspacing=\"0\" style=\"margin: 0 auto 30px auto;\">\n" +
                    "                                <tr>\n" +
                    "                                    " + digitsHtml.toString() + "\n" +
                    "                                </tr>\n" +
                    "                            </table>\n" +
                    "                            <p style=\"margin: 0 0 30px 0; font-size: 14px; line-height: 1.5; color: #7c7289;\">\n" +
                    "                                This OTP is valid for 10 minutes.<br/>\n" +
                    "                                <span style=\"font-size: 12px; color: #a197b0;\">Didn't request this? Please ignore this email.</span>\n" +
                    "                            </p>\n" +
                    "                            <div style=\"border-top: 1px solid #f1ecf7; margin-bottom: 30px;\"></div>\n" +
                    "                            <div style=\"font-size: 13px; color: #16a34a; font-weight: 600; display: inline-block; padding: 8px 18px; background-color: #f0fdf4; border-radius: 20px; border: 1px solid #dcfce7;\">\n" +
                    "                                <span style=\"font-size: 14px; margin-right: 6px; vertical-align: middle; color: #15803d;\">✓</span> Secured by Vidhyardhi ERP\n" +
                    "                            </div>\n" +
                    "                        </td>\n" +
                    "                    </tr>\n" +
                    "                </table>\n" +
                    "                <table border=\"0\" cellpadding=\"0\" cellspacing=\"0\" width=\"100%\" style=\"max-width: 480px; text-align: center; margin-top: 20px;\">\n" +
                    "                    <tr>\n" +
                    "                        <td>\n" +
                    "                            <p style=\"margin: 0; font-size: 12px; color: #9ca3af;\">\n" +
                    "                                © 2026 Vidhyardhi ERP. All rights reserved.\n" +
                    "                            </p>\n" +
                    "                        </td>\n" +
                    "                    </tr>\n" +
                    "                </table>\n" +
                    "            </td>\n" +
                    "        </tr>\n" +
                    "    </table>\n" +
                    "</body>\n" +
                    "</html>";

                helper.setFrom(fromEmail);
                helper.setTo(identifier);
                helper.setSubject(subject);
                helper.setText(htmlContent, true);
                
                mailSender.send(message);
                System.out.println("Email sent successfully to " + identifier + " from " + fromEmail);
            } catch (MessagingException e) {
                System.err.println("Failed to send HTML email: " + e.getMessage());
                e.printStackTrace();
                throw new RuntimeException("Failed to send email", e);
            }
        } else {
            // MOCK IMPLEMENTATION for SMS
            System.out.println("\n=========================================");
            System.out.println("Sending SMS OTP to: " + identifier);
            System.out.println("OTP Code: " + otp);
            System.out.println("=========================================\n");
        }
    }
}
