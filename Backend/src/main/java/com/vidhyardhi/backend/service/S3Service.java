package com.vidhyardhi.backend.service;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;
import software.amazon.awssdk.core.ResponseBytes;
import software.amazon.awssdk.core.sync.RequestBody;
import software.amazon.awssdk.services.s3.S3Client;
import software.amazon.awssdk.services.s3.model.GetObjectRequest;
import software.amazon.awssdk.services.s3.model.GetObjectResponse;
import software.amazon.awssdk.services.s3.model.PutObjectRequest;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.UUID;

@Service
public class S3Service {

    @Autowired(required = false)
    private S3Client s3Client;

    @Value("${aws.s3.bucket-name:vidhyardhi-assignments}")
    private String bucketName;

    @Value("${aws.s3.region:us-east-1}")
    private String region;

    public String uploadFile(MultipartFile file) throws IOException {
        String originalFilename = file.getOriginalFilename();
        String extension = "";
        if (originalFilename != null && originalFilename.contains(".")) {
            extension = originalFilename.substring(originalFilename.lastIndexOf("."));
        }
        String uniqueFilename = UUID.randomUUID().toString() + extension;

        if (s3Client == null) {
            // Save locally as fallback
            System.out.println("AWS S3 client not active. Storing file locally in 'uploads' directory.");
            Path uploadDir = Paths.get("uploads");
            if (!Files.exists(uploadDir)) {
                Files.createDirectories(uploadDir);
            }
            Path destination = uploadDir.resolve(uniqueFilename);
            Files.copy(file.getInputStream(), destination);
            return "https://" + bucketName + "-mock.s3." + region + ".amazonaws.com/" + uniqueFilename;
        }

        try {
            PutObjectRequest putObjectRequest = PutObjectRequest.builder()
                    .bucket(bucketName)
                    .key(uniqueFilename)
                    .contentType(file.getContentType())
                    .build();

            s3Client.putObject(putObjectRequest, RequestBody.fromInputStream(file.getInputStream(), file.getSize()));

            return "https://" + bucketName + ".s3." + region + ".amazonaws.com/" + uniqueFilename;
        } catch (Exception e) {
            throw new IOException("Failed to upload file to S3: " + e.getMessage(), e);
        }
    }

    public byte[] downloadFile(String fileUrl) throws IOException {
        // Parse the unique filename (key) from the URL
        String key = fileUrl.substring(fileUrl.lastIndexOf("/") + 1);

        if (s3Client == null || fileUrl.contains("-mock.s3.")) {
            // Read from local fallback
            Path filePath = Paths.get("uploads").resolve(key);
            if (Files.exists(filePath)) {
                return Files.readAllBytes(filePath);
            }
            throw new IOException("File not found locally in 'uploads' directory.");
        }

        try {
            GetObjectRequest getObjectRequest = GetObjectRequest.builder()
                    .bucket(bucketName)
                    .key(key)
                    .build();

            ResponseBytes<GetObjectResponse> objectBytes = s3Client.getObjectAsBytes(getObjectRequest);
            return objectBytes.asByteArray();
        } catch (Exception e) {
            throw new IOException("Failed to download file from S3: " + e.getMessage(), e);
        }
    }
}
