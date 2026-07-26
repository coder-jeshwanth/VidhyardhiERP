package com.vidhyardhi.backend.service;

import com.vidhyardhi.backend.dto.ApiResponse;
import com.vidhyardhi.backend.dto.AssessmentRequest;
import com.vidhyardhi.backend.dto.AssessmentResponseDto;
import com.vidhyardhi.backend.entity.*;
import com.vidhyardhi.backend.exceptions.AssessmentException;
import com.vidhyardhi.backend.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
public class AssessmentService {

    @Autowired
    private AssessmentRepository assessmentRepository;

    @Autowired
    private AcademicYearRepository academicYearRepository;

    @Autowired
    private SchoolClassRepository schoolClassRepository;

    @Autowired
    private MappedAssessmentClassRepository mappedAssessmentClassRepository;

    @Autowired
    private GradeRepository gradeRepository;

    @Autowired
    private ClassSectionSubjectRepository classSectionSubjectRepository;

    @Autowired
    private TeacherSubjectMappingRepository teacherSubjectMappingRepository;

    @Autowired
    private MapTimetableAssessmentRepository mapTimetableAssessmentRepository;

    @Transactional
    public ApiResponse createAssessment(AssessmentRequest request) {
        AcademicYear academicYear = academicYearRepository.findById(request.getAcademicYearId())
                .orElseThrow(() -> new AssessmentException(404, "Academic year not found"));

        Assessment assessment = new Assessment(
                request.getAssessmentName(),
                academicYear,
                request.getMaxMarks(),
                request.getStartDate(),
                request.getEndDate()
        );
        assessment = assessmentRepository.save(assessment);

        if (request.getSchoolClassId() != null) {
            for (Long classId : request.getSchoolClassId()) {
                SchoolClass schoolClass = schoolClassRepository.findById(classId)
                        .orElseThrow(() -> new AssessmentException(404, "School class not found for ID: " + classId));
                MappedAssessmentClass mappedClass = new MappedAssessmentClass(assessment, schoolClass);
                mappedAssessmentClassRepository.save(mappedClass);
            }
        }

        if (request.getGrades() != null) {
            for (AssessmentRequest.GradeRequest gr : request.getGrades()) {
                Grade grade = new Grade(
                        assessment,
                        gr.getGradeName(),
                        gr.getFromNum(),
                        gr.getToNum(),
                        gr.getGradeDescription()
                );
                gradeRepository.save(grade);
            }
        }

        return new ApiResponse(200, "assessment created successfully");
    }

    @Transactional
    public ApiResponse updateAssessment(Long id, AssessmentRequest request) {
        Assessment assessment = assessmentRepository.findById(id)
                .orElseThrow(() -> new AssessmentException(404, "Assessment not found"));

        if (Boolean.TRUE.equals(assessment.getIsDeleted())) {
            throw new AssessmentException(404, "Assessment has been deleted");
        }

        if (request.getAssessmentName() != null) {
            assessment.setAssessmentName(request.getAssessmentName());
        }
        if (request.getMaxMarks() != null) {
            assessment.setMaxMarks(request.getMaxMarks());
        }
        if (request.getStartDate() != null) {
            assessment.setStartDate(request.getStartDate());
        }
        if (request.getEndDate() != null) {
            assessment.setEndDate(request.getEndDate());
        }
        if (request.getAcademicYearId() != null) {
            AcademicYear academicYear = academicYearRepository.findById(request.getAcademicYearId())
                    .orElseThrow(() -> new AssessmentException(404, "Academic year not found"));
            assessment.setAcademicYear(academicYear);
        }
        assessment = assessmentRepository.save(assessment);

        // Update timetable mapping
        if (request.getClasses() != null) {
            for (AssessmentRequest.ClassMappingRequest cmr : request.getClasses()) {
                SchoolClass schoolClass = schoolClassRepository.findById(cmr.getClassId())
                        .orElseThrow(() -> new AssessmentException(404, "School class not found for ID: " + cmr.getClassId()));

                // Ensure class is mapped to the assessment
                List<MappedAssessmentClass> existingMappings = mappedAssessmentClassRepository.findByAssessmentId(id);
                boolean isClassMapped = existingMappings.stream()
                        .anyMatch(m -> m.getSchoolClass().getId().equals(schoolClass.getId()));
                if (!isClassMapped) {
                    MappedAssessmentClass mac = new MappedAssessmentClass(assessment, schoolClass);
                    mappedAssessmentClassRepository.save(mac);
                }

                if (cmr.getSubjects() != null) {
                    for (AssessmentRequest.TimetableSubjectRequest tsr : cmr.getSubjects()) {
                        ClassSectionSubject classSectionSubject = classSectionSubjectRepository.findById(tsr.getClassSectionSubjectId())
                                .orElseThrow(() -> new AssessmentException(404, "ClassSectionSubject not found for ID: " + tsr.getClassSectionSubjectId()));

                        // Resolve dates: from_date / to_date take priority over from_timestamp / to_timestamp
                        Long resolvedFrom = tsr.resolvedFromTimestamp();
                        Long resolvedTo   = tsr.resolvedToTimestamp();

                        // Find existing mapping or create a new one
                        List<MapTimetableAssessment> existing = mapTimetableAssessmentRepository.findByAssessmentId(id);
                        Optional<MapTimetableAssessment> matched = existing.stream()
                                .filter(m -> m.getSchoolClass().getId().equals(schoolClass.getId()) &&
                                             m.getClassSectionSubject().getId().equals(classSectionSubject.getId()))
                                .findFirst();

                        if (matched.isPresent()) {
                            MapTimetableAssessment mta = matched.get();
                            // Update from/to dates if provided
                            if (resolvedFrom != null) mta.setFromTimestamp(resolvedFrom);
                            if (resolvedTo   != null) mta.setToTimestamp(resolvedTo);
                            // Apply is_deleted if explicitly provided; default to false if not
                            mta.setIsDeleted(tsr.getIsDeleted() != null ? tsr.getIsDeleted() : false);
                            mapTimetableAssessmentRepository.save(mta);
                        } else {
                            MapTimetableAssessment mta = new MapTimetableAssessment(
                                    assessment,
                                    schoolClass,
                                    classSectionSubject,
                                    resolvedFrom,
                                    resolvedTo
                            );
                            // Honor is_deleted for new entries too (optional, defaults to false in entity)
                            if (tsr.getIsDeleted() != null) mta.setIsDeleted(tsr.getIsDeleted());
                            mapTimetableAssessmentRepository.save(mta);
                        }
                    }
                }
            }
        }

        // Update grades
        if (request.getGrades() != null) {
            gradeRepository.deleteByAssessmentId(id);
            for (AssessmentRequest.GradeRequest gr : request.getGrades()) {
                Grade grade = new Grade(
                        assessment,
                        gr.getGradeName(),
                        gr.getFromNum(),
                        gr.getToNum(),
                        gr.getGradeDescription()
                );
                gradeRepository.save(grade);
            }
        }

        return new ApiResponse(200, "assessment updated successfully");
    }

    @Transactional(readOnly = true)
    public ApiResponse getAllAssessments() {
        List<Assessment> assessments = assessmentRepository.findByIsDeletedFalse();
        List<AssessmentResponseDto> responseList = new ArrayList<>();

        for (Assessment assessment : assessments) {
            AssessmentResponseDto dto = new AssessmentResponseDto();
            dto.setAssessmentId(assessment.getId());
            dto.setAssessmentName(assessment.getAssessmentName());
            dto.setMaxMarks(assessment.getMaxMarks());
            dto.setStartDate(assessment.getStartDate());
            dto.setEndDate(assessment.getEndDate());
            if (assessment.getAcademicYear() != null) {
                dto.setAcademicYearId(assessment.getAcademicYear().getId());
            }

            // Get mapped classes for this assessment
            List<MappedAssessmentClass> mappedClasses = mappedAssessmentClassRepository.findByAssessmentId(assessment.getId());
            List<AssessmentResponseDto.ClassResponse> classResponses = new ArrayList<>();

            for (MappedAssessmentClass mc : mappedClasses) {
                AssessmentResponseDto.ClassResponse cr = new AssessmentResponseDto.ClassResponse();
                Long classId = mc.getSchoolClass().getId();
                cr.setClassId(classId);

                // Step 1: Fetch all active ClassSectionSubject records for this class_id
                List<ClassSectionSubject> cssList = classSectionSubjectRepository.findBySchoolClassIdAndIsActiveTrue(classId);

                List<AssessmentResponseDto.SubjectResponse> subjectResponses = new ArrayList<>();

                for (ClassSectionSubject css : cssList) {
                    AssessmentResponseDto.SubjectResponse sr = new AssessmentResponseDto.SubjectResponse();

                    // Set class_section_subject_id
                    sr.setClassSectionSubjectId(css.getId());

                    // Step 2: Get subject details from class_section_subject -> subject
                    Subject subject = css.getSubject();
                    if (subject != null) {
                        sr.setSubjectId(subject.getId());
                        sr.setSubjectName(subject.getSubjectName());
                    }

                    // Step 3: Look up TeacherSubjectMapping by class_section_subject_id
                    //         Then go teacher -> user to get the name
                    List<TeacherSubjectMapping> tsmList = teacherSubjectMappingRepository.findByClassSectionSubjectId(css.getId());

                    if (tsmList != null && !tsmList.isEmpty()) {
                        // Prefer the active mapping
                        TeacherSubjectMapping tsm = tsmList.stream()
                                .filter(m -> Boolean.TRUE.equals(m.getIsActive()))
                                .findFirst()
                                .orElse(tsmList.get(0));

                        Teacher teacher = tsm.getTeacher();
                        if (teacher != null) {
                            // Set teacher_id (primary key of teacher table)
                            sr.setTeacherId(teacher.getId());

                            // Get name from teacher -> user table
                            User teacherUser = teacher.getUser();
                            if (teacherUser != null) {
                                String firstName = teacherUser.getFirstName() != null ? teacherUser.getFirstName() : "";
                                String lastName = teacherUser.getLastName() != null ? teacherUser.getLastName() : "";
                                sr.setTeacherName((firstName + " " + lastName).trim());
                            }
                        }
                    }

                    // Step 4: Look up MapTimetableAssessment for this assessment + CSS
                    //         Only include from_date/to_date if the entry is NOT deleted
                    List<MapTimetableAssessment> timetableList = mapTimetableAssessmentRepository.findByAssessmentId(assessment.getId());
                    timetableList.stream()
                            .filter(t -> t.getClassSectionSubject() != null
                                    && t.getClassSectionSubject().getId().equals(css.getId())
                                    && Boolean.FALSE.equals(t.getIsDeleted()))  // skip if is_deleted = true
                            .findFirst()
                            .ifPresent(t -> {
                                sr.setFromDateFromEpochMs(t.getFromTimestamp());
                                sr.setToDateFromEpochMs(t.getToTimestamp());
                            });
                    // If no active timetable entry found, from_date/to_date stay null
                    // -> @JsonInclude(NON_NULL) on SubjectResponse will omit them from the JSON

                    subjectResponses.add(sr);
                }

                cr.setSubjects(subjectResponses);
                classResponses.add(cr);
            }
            dto.setClasses(classResponses);

            // Get grades
            List<Grade> grades = gradeRepository.findByAssessmentId(assessment.getId());
            List<AssessmentResponseDto.GradeResponse> gradeResponses = grades.stream().map(g -> {
                AssessmentResponseDto.GradeResponse gr = new AssessmentResponseDto.GradeResponse();
                gr.setGradeName(g.getGradeName());
                gr.setFromNum(g.getFromNum());
                gr.setToNum(g.getToNum());
                gr.setGradeDescription(g.getGradeDescription());
                return gr;
            }).collect(Collectors.toList());
            dto.setGrades(gradeResponses);

            responseList.add(dto);
        }

        return new ApiResponse(200, responseList);
    }
}
