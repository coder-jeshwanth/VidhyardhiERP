package com.vidhyardhi.backend.service;

import com.vidhyardhi.backend.dto.ApiResponse;
import com.vidhyardhi.backend.dto.SchoolClassRequest;
import com.vidhyardhi.backend.dto.SchoolClassResponseDto;
import com.vidhyardhi.backend.dto.SectionDetailDto;
import com.vidhyardhi.backend.entity.AcademicYear;
import com.vidhyardhi.backend.entity.SchoolClass;
import com.vidhyardhi.backend.entity.ClassSection;
import com.vidhyardhi.backend.entity.ClassSectionSubject;
import com.vidhyardhi.backend.repository.AcademicYearRepository;
import com.vidhyardhi.backend.repository.SchoolClassRepository;
import com.vidhyardhi.backend.repository.ClassSectionRepository;
import com.vidhyardhi.backend.repository.ClassSectionSubjectRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
public class SchoolClassService {

    @Autowired
    private SchoolClassRepository schoolClassRepository;

    @Autowired
    private AcademicYearRepository academicYearRepository;

    @Autowired
    private ClassSectionRepository classSectionRepository;

    @Autowired
    private ClassSectionSubjectRepository classSectionSubjectRepository;

    @Transactional
    public ApiResponse createSchoolClass(SchoolClassRequest request) {
        Optional<AcademicYear> academicYearOpt = academicYearRepository.findById(request.getAcademicYearId());
        if (academicYearOpt.isEmpty()) {
            return new ApiResponse(404, "Academic year not found");
        }

        AcademicYear academicYear = academicYearOpt.get();

        if (schoolClassRepository.existsByNameAndAcademicYearAndIsActiveTrue(request.getName(), academicYear)) {
            return new ApiResponse(400, "School class already exists for this academic year");
        }

        Boolean hasSections = request.getHasSections();
        if (hasSections == null) {
            hasSections = (request.getSectionNames() != null && !request.getSectionNames().isEmpty()) ||
                          (request.getSections() != null && !request.getSections().isEmpty());
        }

        SchoolClass schoolClass = new SchoolClass(academicYear, request.getName(), request.getIsActive(), request.getIsSame(), hasSections);
        schoolClass = schoolClassRepository.save(schoolClass);

        if (Boolean.FALSE.equals(hasSections)) {
            // No sections: attach subjects directly to schoolClass with null classSection
            if (request.getSubjects() != null) {
                for (String subjectName : request.getSubjects()) {
                    ClassSectionSubject classSectionSubject = new ClassSectionSubject(null, schoolClass, academicYear, subjectName, null, true);
                    classSectionSubjectRepository.save(classSectionSubject);
                }
            }
        } else if (Boolean.TRUE.equals(request.getIsSame())) {
            // is_same = true logic
            if (request.getSectionNames() != null) {
                for (String sectionName : request.getSectionNames()) {
                    ClassSection classSection = new ClassSection(academicYear, schoolClass, sectionName, true);
                    classSection = classSectionRepository.save(classSection);

                    if (request.getSubjects() != null) {
                        for (String subjectName : request.getSubjects()) {
                            ClassSectionSubject classSectionSubject = new ClassSectionSubject(classSection, schoolClass, academicYear, subjectName, null, true);
                            classSectionSubjectRepository.save(classSectionSubject);
                        }
                    }
                }
            }
        } else {
            // is_same = false logic
            if (request.getSections() != null) {
                for (SectionDetailDto secDto : request.getSections()) {
                    ClassSection classSection = new ClassSection(academicYear, schoolClass, secDto.getSectionName(), true);
                    classSection = classSectionRepository.save(classSection);

                    if (secDto.getSubjects() != null) {
                        for (String subjectName : secDto.getSubjects()) {
                            ClassSectionSubject classSectionSubject = new ClassSectionSubject(classSection, schoolClass, academicYear, subjectName, null, true);
                            classSectionSubjectRepository.save(classSectionSubject);
                        }
                    }
                }
            }
        }

        return new ApiResponse(200, "class created successfully");
    }

    @Transactional
    public ApiResponse updateSchoolClass(Long id, SchoolClassRequest request) {
        Optional<SchoolClass> schoolClassOpt = schoolClassRepository.findById(id);
        if (schoolClassOpt.isEmpty()) {
            return new ApiResponse(404, "School class not found");
        }

        SchoolClass schoolClass = schoolClassOpt.get();

        if (request.getName() != null) schoolClass.setName(request.getName());
        if (request.getIsActive() != null) schoolClass.setIsActive(request.getIsActive());
        if (request.getIsSame() != null) schoolClass.setIsSame(request.getIsSame());
        if (request.getHasSections() != null) schoolClass.setHasSections(request.getHasSections());

        if (request.getAcademicYearId() != null && !request.getAcademicYearId().equals(schoolClass.getAcademicYear().getId())) {
            Optional<AcademicYear> academicYearOpt = academicYearRepository.findById(request.getAcademicYearId());
            if (academicYearOpt.isEmpty()) return new ApiResponse(404, "Target academic year not found");
            schoolClass.setAcademicYear(academicYearOpt.get());
        }

        schoolClassRepository.save(schoolClass);

        // Smart sync sections & subjects based on hasSections and isSame
        List<ClassSection> existingSections = classSectionRepository.findBySchoolClassId(schoolClass.getId());

        if (Boolean.FALSE.equals(schoolClass.getHasSections())) {
            // Deactivate all sections for this class
            for (ClassSection existing : existingSections) {
                existing.setIsActive(false);
                classSectionRepository.save(existing);
            }

            if (request.getSubjects() != null) {
                List<ClassSectionSubject> existingSubjects = classSectionSubjectRepository.findBySchoolClassId(schoolClass.getId());
                for (ClassSectionSubject sub : existingSubjects) {
                    if (!request.getSubjects().contains(sub.getSectionSubjectName())) {
                        sub.setIsActive(false);
                        classSectionSubjectRepository.save(sub);
                    }
                }
                for (String newSubjectName : request.getSubjects()) {
                    ClassSectionSubject sub = existingSubjects.stream()
                            .filter(s -> s.getSectionSubjectName().equals(newSubjectName)).findFirst().orElse(null);
                    if (sub != null) {
                        if (!sub.getIsActive()) {
                            sub.setIsActive(true);
                            classSectionSubjectRepository.save(sub);
                        }
                    } else {
                        ClassSectionSubject newSub = new ClassSectionSubject(null, schoolClass, schoolClass.getAcademicYear(), newSubjectName, null, true);
                        classSectionSubjectRepository.save(newSub);
                    }
                }
            }
        } else if (Boolean.TRUE.equals(request.getIsSame())) {
            if (request.getSectionNames() != null) {
                // Deactivate omitted sections
                for (ClassSection existing : existingSections) {
                    if (!request.getSectionNames().contains(existing.getSectionName())) {
                        existing.setIsActive(false);
                        classSectionRepository.save(existing);
                    }
                }
                // Add or reactivate sections
                for (String newSectionName : request.getSectionNames()) {
                    ClassSection sec = existingSections.stream()
                            .filter(s -> s.getSectionName().equals(newSectionName)).findFirst().orElse(null);
                    if (sec != null) {
                        if (!sec.getIsActive()) {
                            sec.setIsActive(true);
                            classSectionRepository.save(sec);
                        }
                    } else {
                        sec = new ClassSection(schoolClass.getAcademicYear(), schoolClass, newSectionName, true);
                        classSectionRepository.save(sec);
                    }
                }

                // Sync subjects uniformly
                if (request.getSubjects() != null) {
                    List<ClassSection> activeSections = classSectionRepository.findBySchoolClassIdAndIsActiveTrue(schoolClass.getId());
                    List<ClassSectionSubject> existingSubjects = classSectionSubjectRepository.findByClassSectionIn(activeSections);

                    for (ClassSection activeSec : activeSections) {
                        List<ClassSectionSubject> subjectsForSec = existingSubjects.stream()
                                .filter(s -> s.getClassSection() != null && s.getClassSection().getId().equals(activeSec.getId())).collect(Collectors.toList());
                        
                        for (ClassSectionSubject existingSub : subjectsForSec) {
                            if (!request.getSubjects().contains(existingSub.getSectionSubjectName())) {
                                existingSub.setIsActive(false);
                                classSectionSubjectRepository.save(existingSub);
                            }
                        }

                        for (String newSubjectName : request.getSubjects()) {
                            ClassSectionSubject sub = subjectsForSec.stream()
                                    .filter(s -> s.getSectionSubjectName().equals(newSubjectName)).findFirst().orElse(null);
                            if (sub != null) {
                                if (!sub.getIsActive()) {
                                    sub.setIsActive(true);
                                    classSectionSubjectRepository.save(sub);
                                }
                            } else {
                                ClassSectionSubject newSub = new ClassSectionSubject(activeSec, schoolClass, schoolClass.getAcademicYear(), newSubjectName, null, true);
                                classSectionSubjectRepository.save(newSub);
                            }
                        }
                    }
                }
            }
        } else {
            // is_same = false
            if (request.getSections() != null) {
                List<String> incomingSectionNames = request.getSections().stream()
                        .map(SectionDetailDto::getSectionName).collect(Collectors.toList());

                // Deactivate omitted sections
                for (ClassSection existing : existingSections) {
                    if (!incomingSectionNames.contains(existing.getSectionName())) {
                        existing.setIsActive(false);
                        classSectionRepository.save(existing);
                    }
                }

                // Add or reactivate sections, and sync their specific subjects
                List<ClassSectionSubject> existingSubjects = classSectionSubjectRepository.findByClassSectionIn(existingSections);

                for (SectionDetailDto secDto : request.getSections()) {
                    ClassSection sec = existingSections.stream()
                            .filter(s -> s.getSectionName().equals(secDto.getSectionName())).findFirst().orElse(null);
                    if (sec != null) {
                        if (!sec.getIsActive()) {
                            sec.setIsActive(true);
                            classSectionRepository.save(sec);
                        }
                    } else {
                        sec = new ClassSection(schoolClass.getAcademicYear(), schoolClass, secDto.getSectionName(), true);
                        sec = classSectionRepository.save(sec);
                    }

                    // Sync subjects for this specific section
                    if (secDto.getSubjects() != null) {
                        final Long currentSecId = sec.getId();
                        List<ClassSectionSubject> subjectsForSec = existingSubjects.stream()
                                .filter(s -> s.getClassSection() != null && s.getClassSection().getId().equals(currentSecId)).collect(Collectors.toList());

                        for (ClassSectionSubject existingSub : subjectsForSec) {
                            if (!secDto.getSubjects().contains(existingSub.getSectionSubjectName())) {
                                existingSub.setIsActive(false);
                                classSectionSubjectRepository.save(existingSub);
                            }
                        }

                        for (String newSubjectName : secDto.getSubjects()) {
                            ClassSectionSubject sub = subjectsForSec.stream()
                                    .filter(s -> s.getSectionSubjectName().equals(newSubjectName)).findFirst().orElse(null);
                            if (sub != null) {
                                if (!sub.getIsActive()) {
                                    sub.setIsActive(true);
                                    classSectionSubjectRepository.save(sub);
                                }
                            } else {
                                ClassSectionSubject newSub = new ClassSectionSubject(sec, schoolClass, schoolClass.getAcademicYear(), newSubjectName, null, true);
                                classSectionSubjectRepository.save(newSub);
                            }
                        }
                    }
                }
            }
        }

        return new ApiResponse(200, "class updated successfully");
    }

    public ApiResponse getAllSchoolClasses() {
        List<SchoolClass> classes = schoolClassRepository.findByIsActiveTrue();

        List<SchoolClassResponseDto> dtos = classes.stream().map(sc -> {
            List<ClassSection> activeSections = classSectionRepository.findBySchoolClassIdAndIsActiveTrue(sc.getId());
            List<ClassSectionSubject> activeSubjects;
            if (!activeSections.isEmpty()) {
                activeSubjects = classSectionSubjectRepository.findByClassSectionInAndIsActiveTrue(activeSections);
            } else {
                activeSubjects = classSectionSubjectRepository.findBySchoolClassIdAndIsActiveTrue(sc.getId());
            }

            List<String> flatSectionNames = null;
            List<String> flatSubjects = null;
            List<SectionDetailDto> nestedSections = null;

            if (Boolean.FALSE.equals(sc.getHasSections())) {
                flatSubjects = activeSubjects.stream().map(ClassSectionSubject::getSectionSubjectName).distinct().collect(Collectors.toList());
            } else if (Boolean.TRUE.equals(sc.getIsSame())) {
                flatSectionNames = activeSections.stream().map(ClassSection::getSectionName).collect(Collectors.toList());
                flatSubjects = activeSubjects.stream().map(ClassSectionSubject::getSectionSubjectName).distinct().collect(Collectors.toList());
            } else {
                nestedSections = new ArrayList<>();
                for (ClassSection sec : activeSections) {
                    List<String> secSubs = activeSubjects.stream()
                            .filter(sub -> sub.getClassSection() != null && sub.getClassSection().getId().equals(sec.getId()))
                            .map(ClassSectionSubject::getSectionSubjectName)
                            .collect(Collectors.toList());
                    nestedSections.add(new SectionDetailDto(sec.getSectionName(), secSubs));
                }
            }

            return new SchoolClassResponseDto(
                    sc.getId(),
                    sc.getName(),
                    sc.getAcademicYear() != null ? sc.getAcademicYear().getId() : null,
                    sc.getIsActive(),
                    sc.getIsSame(),
                    sc.getHasSections() != null ? sc.getHasSections() : true,
                    flatSectionNames,
                    flatSubjects,
                    nestedSections
            );
        }).collect(Collectors.toList());

        return new ApiResponse(200, dtos);
    }
}
