package com.vidhyardhi.backend.service;

import com.vidhyardhi.backend.dto.ApiResponse;
import com.vidhyardhi.backend.dto.ClassSectionRequest;
import com.vidhyardhi.backend.dto.ClassSectionResponseDto;
import com.vidhyardhi.backend.entity.AcademicYear;
import com.vidhyardhi.backend.entity.ClassSection;
import com.vidhyardhi.backend.entity.SchoolClass;
import com.vidhyardhi.backend.repository.AcademicYearRepository;
import com.vidhyardhi.backend.repository.ClassSectionRepository;
import com.vidhyardhi.backend.repository.SchoolClassRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
public class ClassSectionService {

    @Autowired
    private ClassSectionRepository classSectionRepository;

    @Autowired
    private SchoolClassRepository schoolClassRepository;

    @Autowired
    private AcademicYearRepository academicYearRepository;

    @Transactional
    public ApiResponse createClassSection(ClassSectionRequest request) {
        Optional<SchoolClass> schoolClassOpt = schoolClassRepository.findById(request.getClassId());
        if (schoolClassOpt.isEmpty()) {
            return new ApiResponse(404, "School class not found");
        }

        Optional<AcademicYear> academicYearOpt = academicYearRepository.findById(request.getAcademicYearId());
        if (academicYearOpt.isEmpty()) {
            return new ApiResponse(404, "Academic year not found");
        }

        SchoolClass schoolClass = schoolClassOpt.get();
        AcademicYear academicYear = academicYearOpt.get();

        if (classSectionRepository.existsBySectionNameAndSchoolClassAndIsActiveTrue(request.getSection(), schoolClass)) {
            return new ApiResponse(400, "Class section already exists for this class");
        }

        ClassSection classSection = new ClassSection(academicYear, schoolClass, request.getSection(), request.getIsActive());
        classSectionRepository.save(classSection);

        return new ApiResponse(200, "class created successfully");
    }

    @Transactional
    public ApiResponse updateClassSection(Long id, ClassSectionRequest request) {
        Optional<ClassSection> classSectionOpt = classSectionRepository.findById(id);
        if (classSectionOpt.isEmpty()) {
            return new ApiResponse(404, "Class section not found");
        }

        ClassSection classSection = classSectionOpt.get();

        if (request.getSection() != null) {
            classSection.setSectionName(request.getSection());
        }

        if (request.getIsActive() != null) {
            classSection.setIsActive(request.getIsActive());
        }

        if (request.getClassId() != null && !request.getClassId().equals(classSection.getSchoolClass().getId())) {
            Optional<SchoolClass> schoolClassOpt = schoolClassRepository.findById(request.getClassId());
            if (schoolClassOpt.isEmpty()) {
                return new ApiResponse(404, "Target school class not found");
            }
            classSection.setSchoolClass(schoolClassOpt.get());
        }

        if (request.getAcademicYearId() != null && !request.getAcademicYearId().equals(classSection.getAcademicYear().getId())) {
            Optional<AcademicYear> academicYearOpt = academicYearRepository.findById(request.getAcademicYearId());
            if (academicYearOpt.isEmpty()) {
                return new ApiResponse(404, "Target academic year not found");
            }
            classSection.setAcademicYear(academicYearOpt.get());
        }

        classSectionRepository.save(classSection);

        return new ApiResponse(200, "class updated successfully");
    }

    public ApiResponse getAllClassSections() {
        List<ClassSection> sections = classSectionRepository.findByIsActiveTrue();

        List<ClassSectionResponseDto> dtos = sections.stream().map(cs ->
                new ClassSectionResponseDto(
                        cs.getId(),
                        cs.getSectionName(),
                        cs.getAcademicYear() != null ? cs.getAcademicYear().getId() : null,
                        cs.getSchoolClass() != null ? cs.getSchoolClass().getId() : null,
                        cs.getIsActive()
                )
        ).collect(Collectors.toList());

        return new ApiResponse(200, dtos);
    }
}
