package com.vidhyardhi.backend.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import software.amazon.awssdk.auth.credentials.AwsBasicCredentials;
import software.amazon.awssdk.auth.credentials.StaticCredentialsProvider;
import software.amazon.awssdk.regions.Region;
import software.amazon.awssdk.services.s3.S3Client;

@Configuration
public class S3Config {

    @Value("${aws.s3.access-key:}")
    private String accessKey;

    @Value("${aws.s3.secret-key:}")
    private String secretKey;

    @Value("${aws.s3.region:us-east-1}")
    private String region;

    @Bean
    public S3Client s3Client() {
        if (accessKey == null || accessKey.trim().isEmpty() || 
            "YOUR_ACCESS_KEY".equalsIgnoreCase(accessKey.trim()) || 
            secretKey == null || secretKey.trim().isEmpty() || 
            "YOUR_SECRET_KEY".equalsIgnoreCase(secretKey.trim())) {
            System.out.println("Warning: AWS S3 credentials are not configured or are placeholders. S3Client bean will be null (falling back to local file storage).");
            return null;
        }
        try {
            return S3Client.builder()
                .region(Region.of(region))
                .credentialsProvider(StaticCredentialsProvider.create(
                    AwsBasicCredentials.create(accessKey, secretKey)
                ))
                .build();
        } catch (Exception e) {
            System.err.println("Failed to build S3Client: " + e.getMessage());
            return null;
        }
    }
}
