package com.vidhyardhi.backend.service;

import com.vidhyardhi.backend.dto.ApiResponse;
import com.vidhyardhi.backend.dto.SubjectRequest;
import com.vidhyardhi.backend.dto.SubjectResponseDto;
import com.vidhyardhi.backend.entity.Subject;
import com.vidhyardhi.backend.repository.SubjectRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
public class SubjectService {

    @Autowired
    private SubjectRepository subjectRepository;

    @Autowired
    private SchoolClassService schoolClassService;

    @Transactional
    public ApiResponse createSubject(SubjectRequest request) {
        if (request.getSubjectName() == null || request.getSubjectName().trim().isEmpty()) {
            return new ApiResponse(400, "Subject name is required");
        }

        if (subjectRepository.existsBySubjectName(request.getSubjectName().trim())) {
            return new ApiResponse(400, "Subject already exists");
        }

        Boolean isActive = request.getIsActive() != null ? request.getIsActive() : true;
        Subject subject = new Subject(request.getSubjectName().trim(), isActive);
        subjectRepository.save(subject);

        return new ApiResponse(200, "Subject created successfully");
    }

    @Transactional
    public ApiResponse updateSubject(Long id, SubjectRequest request) {
        Optional<Subject> subjectOpt = subjectRepository.findById(id);
        if (subjectOpt.isEmpty()) {
            return new ApiResponse(404, "Subject not found");
        }

        Subject subject = subjectOpt.get();

        if (request.getSubjectName() != null && !request.getSubjectName().trim().isEmpty()) {
            subject.setSubjectName(request.getSubjectName().trim());
        }

        if (request.getIsActive() != null) {
            subject.setIsActive(request.getIsActive());
        }

        subjectRepository.save(subject);

        return new ApiResponse(200, "Subject updated successfully");
    }

    public ApiResponse getSubjectById(Long id) {
        Optional<Subject> subjectOpt = subjectRepository.findById(id);
        if (subjectOpt.isEmpty()) {
            return new ApiResponse(404, "Subject not found");
        }

        Subject subject = subjectOpt.get();
        SubjectResponseDto dto = new SubjectResponseDto(subject.getId(), subject.getSubjectName(), subject.getIsActive());
        return new ApiResponse(200, dto);
    }

    public ApiResponse getAllSubjects() {
        List<Subject> subjects = subjectRepository.findByIsActiveTrue();
        List<SubjectResponseDto> dtos = subjects.stream()
                .map(s -> new SubjectResponseDto(s.getId(), s.getSubjectName(), s.getIsActive()))
                .collect(Collectors.toList());

        return new ApiResponse(200, dtos);
    }

    @Transactional
    public ApiResponse deleteSubject(Long id) {
        Optional<Subject> subjectOpt = subjectRepository.findById(id);
        if (subjectOpt.isEmpty()) {
            return new ApiResponse(404, "Subject not found");
        }

        subjectRepository.deleteById(id);
        return new ApiResponse(200, "Subject deleted successfully");
    }

    public ApiResponse getSubjectsByClassId(Long classId) {
        return schoolClassService.getSubjectsByClassId(classId);
    }
}
