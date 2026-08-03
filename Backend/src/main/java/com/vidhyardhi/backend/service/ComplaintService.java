package com.vidhyardhi.backend.service;

import com.vidhyardhi.backend.dto.ApiResponse;
import com.vidhyardhi.backend.dto.ComplaintMultipartRequest;
import com.vidhyardhi.backend.dto.ComplaintResponseDto;
import com.vidhyardhi.backend.dto.ComplaintStatusUpdateRequest;
import com.vidhyardhi.backend.entity.Complaint;
import com.vidhyardhi.backend.entity.Parent;
import com.vidhyardhi.backend.entity.Student;
import com.vidhyardhi.backend.exceptions.AssessmentException;
import com.vidhyardhi.backend.exceptions.StudentParentMismatchException;
import com.vidhyardhi.backend.repository.ComplaintRepository;
import com.vidhyardhi.backend.repository.ParentRepository;
import com.vidhyardhi.backend.repository.StudentRepository;
import com.vidhyardhi.backend.util.JwtUtil;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.List;
import java.util.Random;
import java.util.stream.Collectors;

@Service
public class ComplaintService {

    @Autowired
    private ComplaintRepository complaintRepository;

    @Autowired
    private ParentRepository parentRepository;

    @Autowired
    private StudentRepository studentRepository;

    @Autowired
    private JwtUtil jwtUtil;

    @Autowired
    private S3Service s3Service;

    private static final DateTimeFormatter FORMATTER = DateTimeFormatter.ofPattern("MMM dd, yyyy hh:mm a");

    private List<Parent> verifyParentAndGetParents(String authHeader) {
        if (authHeader == null || !authHeader.startsWith("Bearer ")) {
            throw new AssessmentException(401, "Access Denied: Missing or invalid Authorization header");
        }
        String token = authHeader.substring(7).trim();
        String role = jwtUtil.extractRole(token);
        if (!"Parent".equalsIgnoreCase(role)) {
            throw new AssessmentException(403, "Access Denied: Role in token is not Parent");
        }
        String identifier = jwtUtil.extractUsername(token);
        if (identifier == null) {
            throw new AssessmentException(401, "Access Denied: Invalid token");
        }

        List<Parent> parents = parentRepository.findByEmailOrPhoneNumber(identifier, identifier);
        if (parents.isEmpty()) {
            throw new AssessmentException(403, "Access Denied: Parent not registered");
        }
        return parents;
    }

    private Student verifyAndGetStudent(List<Parent> parents, Long studentId) {
        if (studentId != null) {
            Student student = studentRepository.findById(studentId)
                    .orElseThrow(() -> new StudentParentMismatchException(404, "Student not found"));

            boolean belongsToParent = parents.stream().anyMatch(p -> {
                if (p.getStudent() == null) return false;
                if (p.getStudent().getId().equals(studentId)) return true;
                if (p.getStudent().getUser() != null && student.getUser() != null &&
                    p.getStudent().getUser().getId().equals(student.getUser().getId())) {
                    return true;
                }
                return false;
            });

            if (!belongsToParent) {
                throw new StudentParentMismatchException(403, "Access Denied: Student ID " + studentId + " does not belong to this parent");
            }
            return student;
        } else {
            Parent activeParent = parents.stream()
                    .filter(p -> p.getStudent() != null)
                    .findFirst()
                    .orElseThrow(() -> new StudentParentMismatchException(400, "No student associated with this parent account"));
            return activeParent.getStudent();
        }
    }

    private Parent findMatchingParentRecord(List<Parent> parents, Student student) {
        if (student != null) {
            for (Parent p : parents) {
                if (p.getStudent() != null && p.getStudent().getId().equals(student.getId())) {
                    return p;
                }
            }
        }
        return parents.get(0);
    }

    private void validateWordCount(String text, int maxWords, String fieldName) {
        if (text == null || text.trim().isEmpty()) return;
        String[] words = text.trim().split("\\s+");
        if (words.length > maxWords) {
            throw new AssessmentException(400, fieldName + " cannot exceed " + maxWords + " words");
        }
    }

    private void validateImageFile(MultipartFile file, String fieldName) {
        if (file == null || file.isEmpty()) return;
        String contentType = file.getContentType();
        if (contentType != null && !contentType.startsWith("image/")) {
            throw new AssessmentException(400, fieldName + " must be a photo/image file");
        }
        String filename = file.getOriginalFilename();
        if (filename != null) {
            String lower = filename.toLowerCase();
            if (!lower.endsWith(".png") && !lower.endsWith(".jpg") && !lower.endsWith(".jpeg") && 
                !lower.endsWith(".webp") && !lower.endsWith(".gif") && !lower.endsWith(".bmp")) {
                throw new AssessmentException(400, fieldName + " must be a photo/image file");
            }
        }
    }

    @Transactional
    public ApiResponse createComplaint(String authHeader, ComplaintMultipartRequest request, MultipartFile image1, MultipartFile image2) {
        List<Parent> parents = verifyParentAndGetParents(authHeader);

        validateWordCount(request.getSubject(), 100, "Complaint subject");
        validateWordCount(request.getDescription(), 250, "Detailed explanation");

        // Verify that the files uploaded are photos/images
        validateImageFile(image1, "image1");
        validateImageFile(image2, "image2");

        // Verify student existence and parent-student relationship strictly
        Student student = verifyAndGetStudent(parents, request.getStudentId());
        Parent activeParent = findMatchingParentRecord(parents, student);

        Complaint complaint = new Complaint();
        complaint.setParent(activeParent);
        complaint.setStudent(student);
        complaint.setCategory(request.getCategory());
        complaint.setSubject(request.getSubject());
        complaint.setDescription(request.getDescription());
        complaint.setStatus("Open");

//        if (request.getImage1Url() != null && !request.getImage1Url().trim().isEmpty()) {
//            complaint.setImage1Url(request.getImage1Url().trim());
//        }
//        if (request.getImage2Url() != null && !request.getImage2Url().trim().isEmpty()) {
//            complaint.setImage2Url(request.getImage2Url().trim());
//        }

        // Generate Ticket No e.g., CMP-2026-123
        int randomNum = 100 + new Random().nextInt(900);
        complaint.setTicketNo("CMP-2026-" + randomNum);

        List<String> attachmentNames = new ArrayList<>();

        // Handle up to 2 image uploads to S3
        if (image1 != null && !image1.isEmpty()) {
            try {
                String img1Url = s3Service.uploadFile(image1);
                complaint.setImage1Url(img1Url);
                attachmentNames.add(image1.getOriginalFilename());
            } catch (Exception e) {
                throw new AssessmentException(500, "Failed to upload image 1: " + e.getMessage());
            }
        }

        if (image2 != null && !image2.isEmpty()) {
            try {
                String img2Url = s3Service.uploadFile(image2);
                complaint.setImage2Url(img2Url);
                attachmentNames.add(image2.getOriginalFilename());
            } catch (Exception e) {
                throw new AssessmentException(500, "Failed to upload image 2: " + e.getMessage());
            }
        }

        if (!attachmentNames.isEmpty()) {
            complaint.setAttachmentName(String.join(", ", attachmentNames));
        } else if (complaint.getImage1Url() != null || complaint.getImage2Url() != null) {
            List<String> urls = new ArrayList<>();
            if (complaint.getImage1Url() != null) urls.add("image1");
            if (complaint.getImage2Url() != null) urls.add("image2");
            complaint.setAttachmentName(String.join(", ", urls));
        }

        Complaint saved = complaintRepository.save(complaint);
        return new ApiResponse(201, "Complaint logged successfully", mapToDto(saved));
    }

    public ApiResponse getParentComplaints(String authHeader, Long studentId) {
        List<Parent> parents = verifyParentAndGetParents(authHeader);

        List<Complaint> complaints;
        if (studentId != null) {
            Student student = verifyAndGetStudent(parents, studentId);
            complaints = complaintRepository.findByStudentIdAndIsDeletedFalseOrderByCreatedAtDesc(student.getId());
        } else {
            Long parentId = parents.get(0).getId();
            complaints = complaintRepository.findByParentIdAndIsDeletedFalseOrderByCreatedAtDesc(parentId);
        }

        List<ComplaintResponseDto> dtoList = complaints.stream()
                .map(this::mapToDto)
                .collect(Collectors.toList());

        return new ApiResponse(200, "Complaints retrieved successfully", dtoList);
    }

    public ApiResponse getAllComplaintsForAdmin() {
        List<Complaint> complaints = complaintRepository.findByIsDeletedFalseOrderByCreatedAtDesc();
        List<ComplaintResponseDto> dtoList = complaints.stream()
                .map(this::mapToDto)
                .collect(Collectors.toList());

        return new ApiResponse(200, "All complaints retrieved successfully", dtoList);
    }

    @Transactional
    public ApiResponse updateComplaintStatus(Long complaintId, ComplaintStatusUpdateRequest request) {
        Complaint complaint = complaintRepository.findById(complaintId)
                .orElseThrow(() -> new AssessmentException(404, "Complaint not found for ID: " + complaintId));

        if (request.getAdminResponse() != null) {
            validateWordCount(request.getAdminResponse(), 250, "Official response");
            complaint.setAdminResponse(request.getAdminResponse());
        }

        if (request.getStatus() != null && !request.getStatus().trim().isEmpty()) {
            String newStatus = request.getStatus().trim();
            if ("inProcess".equalsIgnoreCase(newStatus)) {
                newStatus = "In Progress";
            }
            complaint.setStatus(newStatus);
        }

        if (request.getAssignedTo() != null) {
            complaint.setAssignedTo(request.getAssignedTo());
        }

        Complaint updated = complaintRepository.save(complaint);
        return new ApiResponse(200, "Complaint updated successfully", mapToDto(updated));
    }

    public ComplaintResponseDto mapToDto(Complaint complaint) {
        ComplaintResponseDto dto = new ComplaintResponseDto();
        dto.setId(String.valueOf(complaint.getId()));
        dto.setTicketNo(complaint.getTicketNo());
        dto.setCategory(complaint.getCategory());
        dto.setSubject(complaint.getSubject());
        dto.setDescription(complaint.getDescription());
        dto.setStatus(complaint.getStatus());
        dto.setImage1Url(complaint.getImage1Url());
        dto.setImage2Url(complaint.getImage2Url());
        dto.setAttachmentName(complaint.getAttachmentName());
        dto.setAssignedTo(complaint.getAssignedTo());
        dto.setAdminResponse(complaint.getAdminResponse());

        if (complaint.getCreatedAt() != null) {
            dto.setCreatedAt(complaint.getCreatedAt().format(FORMATTER));
        }
        if (complaint.getUpdatedAt() != null) {
            dto.setUpdatedAt(complaint.getUpdatedAt().format(FORMATTER));
        }

        if (complaint.getParent() != null) {
            dto.setParentName(complaint.getParent().getParentName());
        }

        if (complaint.getStudent() != null) {
            Student s = complaint.getStudent();
            if (s.getUser() != null) {
                String fullName = s.getUser().getFirstName() + (s.getUser().getLastName() != null ? " " + s.getUser().getLastName() : "");
                dto.setStudentName(fullName);
            }
            if (s.getSchoolClass() != null) {
                dto.setStudentClass(s.getSchoolClass().getName());
            }
        }

        return dto;
    }
}
