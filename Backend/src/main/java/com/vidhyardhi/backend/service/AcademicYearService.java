package com.vidhyardhi.backend.service;

import com.vidhyardhi.backend.dto.AcademicYearRequest;
import com.vidhyardhi.backend.dto.AcademicYearResponseDto;
import com.vidhyardhi.backend.dto.ApiResponse;
import com.vidhyardhi.backend.entity.AcademicYear;
import com.vidhyardhi.backend.repository.AcademicYearRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
public class AcademicYearService {

    @Autowired
    private AcademicYearRepository academicYearRepository;

    @Transactional
    public ApiResponse createAcademicYear(AcademicYearRequest request) {
        if (academicYearRepository.existsByFromTimestampAndToTimestamp(request.getFromTimestamp(), request.getToTimestamp())) {
            return new ApiResponse(400, "the academic year is already exist");
        }

        AcademicYear academicYear = new AcademicYear();
        academicYear.setFromTimestamp(request.getFromTimestamp());
        academicYear.setToTimestamp(request.getToTimestamp());
        academicYear.setIsActive(request.getIsActive());

        academicYearRepository.save(academicYear);

        return new ApiResponse(200, "academic year created successfully");
    }

    @Transactional
    public ApiResponse updateAcademicYear(Long id, AcademicYearRequest request) {
        Optional<AcademicYear> academicYearOptional = academicYearRepository.findById(id);
        
        if (academicYearOptional.isEmpty()) {
            return new ApiResponse(404, "Academic year not found");
        }

        AcademicYear academicYear = academicYearOptional.get();
        if (request.getFromTimestamp() != null) academicYear.setFromTimestamp(request.getFromTimestamp());
        if (request.getToTimestamp() != null) academicYear.setToTimestamp(request.getToTimestamp());
        if (request.getIsActive() != null) academicYear.setIsActive(request.getIsActive());

        academicYearRepository.save(academicYear);

        return new ApiResponse(200, "academic year updated successfully");
    }

    public ApiResponse getAllAcademicYears() {
        List<AcademicYear> academicYears = academicYearRepository.findByIsActiveTrue();
        
        List<AcademicYearResponseDto> dtos = academicYears.stream().map(ay -> 
            new AcademicYearResponseDto(
                ay.getId(),
                ay.getFromTimestamp(),
                ay.getToTimestamp(),
                ay.getIsActive()
            )
        ).collect(Collectors.toList());

        return new ApiResponse(200, dtos);
    }
}
