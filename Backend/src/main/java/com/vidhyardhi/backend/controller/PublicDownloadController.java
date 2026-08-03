package com.vidhyardhi.backend.controller;

import com.vidhyardhi.backend.service.S3Service;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.io.IOException;

@RestController
@RequestMapping("/api/v1/public")
public class PublicDownloadController {

    @Autowired
    private S3Service s3Service;

    @GetMapping("/assignments/submissions/download")
    public ResponseEntity<byte[]> downloadSubmissionFile(@RequestParam("fileUrl") String fileUrl) {
        if (fileUrl == null || fileUrl.trim().isEmpty() || "#".equals(fileUrl)) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(null);
        }

        try {
            byte[] fileBytes = s3Service.downloadFile(fileUrl);
            String filename = fileUrl.substring(fileUrl.lastIndexOf("/") + 1);

            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_OCTET_STREAM);
            headers.setContentDispositionFormData("attachment", filename);
            headers.setContentLength(fileBytes.length);

            return new ResponseEntity<>(fileBytes, headers, HttpStatus.OK);
        } catch (IOException e) {
            System.err.println("Error downloading file: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(null);
        }
    }
}
