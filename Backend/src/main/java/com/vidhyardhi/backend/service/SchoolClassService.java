package com.vidhyardhi.backend.service;

import com.vidhyardhi.backend.dto.ApiResponse;
import com.vidhyardhi.backend.dto.SchoolClassRequest;
import com.vidhyardhi.backend.dto.SchoolClassResponseDto;
import com.vidhyardhi.backend.dto.SectionDetailDto;
import com.vidhyardhi.backend.dto.SubjectDetailDto;
import com.vidhyardhi.backend.entity.AcademicYear;
import com.vidhyardhi.backend.entity.SchoolClass;
import com.vidhyardhi.backend.entity.ClassSection;
import com.vidhyardhi.backend.entity.ClassSectionSubject;
import com.vidhyardhi.backend.entity.Subject;
import com.vidhyardhi.backend.entity.Teacher;
import com.vidhyardhi.backend.entity.TeacherSubjectMapping;
import com.vidhyardhi.backend.entity.User;
import com.vidhyardhi.backend.repository.AcademicYearRepository;
import com.vidhyardhi.backend.repository.SchoolClassRepository;
import com.vidhyardhi.backend.repository.ClassSectionRepository;
import com.vidhyardhi.backend.repository.ClassSectionSubjectRepository;
import com.vidhyardhi.backend.repository.SubjectRepository;
import com.vidhyardhi.backend.repository.TeacherRepository;
import com.vidhyardhi.backend.repository.TeacherSubjectMappingRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.*;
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

    @Autowired
    private TeacherRepository teacherRepository;

    @Autowired
    private SubjectRepository subjectRepository;

    @Autowired
    private TeacherSubjectMappingRepository teacherSubjectMappingRepository;

    private Teacher resolveTeacher(Long teacherId, AcademicYear academicYear) {
        if (teacherId == null) return null;

        Teacher resolved = null;

        // 1. Try finding by Teacher PK first
        Optional<Teacher> byPk = teacherRepository.findById(teacherId);
        if (byPk.isPresent()) {
            Teacher existing = byPk.get();
            if (academicYear != null) {
                // If it belongs to a different academic year, try to find the corresponding teacher record for the same User in the target year
                if (existing.getAcademicYear() != null && !existing.getAcademicYear().getId().equals(academicYear.getId())) {
                    User user = existing.getUser();
                    if (user != null) {
                        Optional<Teacher> byUserAy = teacherRepository.findByUserIdAndAcademicYearId(user.getId(), academicYear.getId());
                        if (byUserAy.isPresent()) {
                            resolved = byUserAy.get();
                        }
                    }
                }
            }
            if (resolved == null) {
                resolved = existing;
            }
        }

        // 2. If not resolved yet, and we have academicYear, try treating teacherId as User ID
        if (resolved == null && academicYear != null) {
            Optional<Teacher> byUserAy = teacherRepository.findByUserIdAndAcademicYearId(teacherId, academicYear.getId());
            if (byUserAy.isPresent()) {
                resolved = byUserAy.get();
            }
        }

        // 3. Last fallback: findByUserIdOrId
        if (resolved == null) {
            resolved = teacherRepository.findByUserIdOrId(teacherId).orElse(null);
        }

        return resolved;
    }

    private Teacher resolveTeacher(Long teacherId) {
        return resolveTeacher(teacherId, null);
    }

    private Subject resolveSubject(Object input) {
        if (input == null) return null;
        if (input instanceof Subject) return (Subject) input;
        if (input instanceof Number) {
            return subjectRepository.findById(((Number) input).longValue()).orElse(null);
        }
        if (input instanceof String) {
            String str = ((String) input).trim();
            try {
                Long id = Long.parseLong(str);
                Optional<Subject> byId = subjectRepository.findById(id);
                if (byId.isPresent()) return byId.get();
            } catch (NumberFormatException ignored) {}
            return subjectRepository.findBySubjectName(str).orElse(null);
        }
        return null;
    }

    private List<Subject> extractSubjects(List<Long> subjectIds, List<Object> subjects) {
        List<Subject> result = new ArrayList<>();
        if (subjectIds != null) {
            for (Long id : subjectIds) {
                Subject s = resolveSubject(id);
                if (s != null && !result.contains(s)) result.add(s);
            }
        }
        if (subjects != null) {
            for (Object item : subjects) {
                Subject s = resolveSubject(item);
                if (s != null && !result.contains(s)) result.add(s);
            }
        }
        return result;
    }

    @Transactional
    public ApiResponse createSchoolClass(SchoolClassRequest request) {
        Long ayId = request.getAcademicYearId();
        Optional<AcademicYear> academicYearOpt = (ayId != null) ? academicYearRepository.findById(ayId) : Optional.empty();
        if (academicYearOpt.isEmpty()) {
            List<AcademicYear> ayList = academicYearRepository.findAll();
            if (!ayList.isEmpty()) {
                academicYearOpt = Optional.of(ayList.get(ayList.size() - 1)); // Fallback to latest active AY
            } else {
                return new ApiResponse(404, "Academic year not found");
            }
        }

        AcademicYear academicYear = academicYearOpt.get();

        if (schoolClassRepository.existsByNameAndAcademicYear(request.getName(), academicYear)) {
            return new ApiResponse(400, "School class already exists for this academic year");
        }

        Boolean hasSections = request.getHasSections();
        if (hasSections == null) {
            hasSections = (request.getSectionNames() != null && !request.getSectionNames().isEmpty()) ||
                          (request.getSections() != null && !request.getSections().isEmpty());
        }

        Teacher classTeacher = resolveTeacher(request.getTeacherId(), academicYear);
        SchoolClass schoolClass = new SchoolClass(academicYear, request.getName(), request.getIsSame(), hasSections, classTeacher);
        schoolClass = schoolClassRepository.save(schoolClass);

        if (Boolean.FALSE.equals(hasSections)) {
            // No sections: attach subjects directly to schoolClass
            List<Subject> targetSubjects = extractSubjects(request.getSubjectIds(), request.getSubjects());
            if (request.getSubjectDetails() != null && !request.getSubjectDetails().isEmpty()) {
                for (SubjectDetailDto subDto : request.getSubjectDetails()) {
                    Subject subject = subDto.getSubjectId() != null ? resolveSubject(subDto.getSubjectId()) : resolveSubject(subDto.getSubjectName());
                    Teacher teacher = resolveTeacher(subDto.getTeacherId(), academicYear);
                    if (subject != null) {
                        ClassSectionSubject css = new ClassSectionSubject(null, schoolClass, academicYear, subject, teacher, true);
                        classSectionSubjectRepository.save(css);
                    }
                }
            } else {
                for (Subject subject : targetSubjects) {
                    ClassSectionSubject css = new ClassSectionSubject(null, schoolClass, academicYear, subject, null, true);
                    classSectionSubjectRepository.save(css);
                }
            }
        } else if (Boolean.TRUE.equals(request.getIsSame())) {
            // is_same = true
            if (request.getSectionNames() != null) {
                List<Subject> targetSubjects = extractSubjects(request.getSubjectIds(), request.getSubjects());
                for (String sectionName : request.getSectionNames()) {
                    ClassSection classSection = new ClassSection(academicYear, schoolClass, sectionName, true);
                    classSection = classSectionRepository.save(classSection);

                    SectionDetailDto matchedSec = (request.getSections() != null)
                            ? request.getSections().stream().filter(s -> s.getSectionName().equals(sectionName)).findFirst().orElse(null)
                            : null;

                    if (request.getSubjectDetails() != null && !request.getSubjectDetails().isEmpty()) {
                        for (SubjectDetailDto subDto : request.getSubjectDetails()) {
                            Subject subject = subDto.getSubjectId() != null ? resolveSubject(subDto.getSubjectId()) : resolveSubject(subDto.getSubjectName());
                            Teacher teacher = resolveTeacher(subDto.getTeacherId(), academicYear);
                            if (subject != null) {
                                ClassSectionSubject css = new ClassSectionSubject(classSection, schoolClass, academicYear, subject, teacher, true);
                                classSectionSubjectRepository.save(css);
                            }
                        }
                    } else {
                        for (Subject subject : targetSubjects) {
                            Long teacherId = matchedSec != null ? matchedSec.getTeacherId() : null;
                            Teacher teacher = resolveTeacher(teacherId, academicYear);
                            ClassSectionSubject css = new ClassSectionSubject(classSection, schoolClass, academicYear, subject, teacher, true);
                            classSectionSubjectRepository.save(css);
                        }
                    }
                }
            }
        } else {
            // is_same = false
            if (request.getSections() != null) {
                for (SectionDetailDto secDto : request.getSections()) {
                    ClassSection classSection = new ClassSection(academicYear, schoolClass, secDto.getSectionName(), true);
                    classSection = classSectionRepository.save(classSection);

                    Teacher secTeacher = resolveTeacher(secDto.getTeacherId(), academicYear);
                    List<Subject> secSubjects = extractSubjects(secDto.getSubjectIds(), secDto.getSubjects());

                    if (secDto.getSubjectDetails() != null && !secDto.getSubjectDetails().isEmpty()) {
                        for (SubjectDetailDto subDto : secDto.getSubjectDetails()) {
                            Subject subject = subDto.getSubjectId() != null ? resolveSubject(subDto.getSubjectId()) : resolveSubject(subDto.getSubjectName());
                            Long tId = subDto.getTeacherId() != null ? subDto.getTeacherId() : secDto.getTeacherId();
                            Teacher teacher = resolveTeacher(tId, academicYear);
                            if (subject != null) {
                                ClassSectionSubject css = new ClassSectionSubject(classSection, schoolClass, academicYear, subject, teacher, true);
                                classSectionSubjectRepository.save(css);
                            }
                        }
                    } else {
                        for (Subject subject : secSubjects) {
                            ClassSectionSubject css = new ClassSectionSubject(classSection, schoolClass, academicYear, subject, secTeacher, true);
                            classSectionSubjectRepository.save(css);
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
        if (request.getIsSame() != null) schoolClass.setIsSame(request.getIsSame());
        if (request.getHasSections() != null) schoolClass.setHasSections(request.getHasSections());
        if (request.getTeacherId() != null) schoolClass.setClassTeacher(resolveTeacher(request.getTeacherId(), schoolClass.getAcademicYear()));

        if (request.getAcademicYearId() != null && !request.getAcademicYearId().equals(schoolClass.getAcademicYear().getId())) {
            Long ayId = request.getAcademicYearId();
            Optional<AcademicYear> academicYearOpt = (ayId != null) ? academicYearRepository.findById(ayId) : Optional.empty();
            if (academicYearOpt.isEmpty()) {
                List<AcademicYear> ayList = academicYearRepository.findAll();
                if (!ayList.isEmpty()) {
                    academicYearOpt = Optional.of(ayList.get(ayList.size() - 1)); // Fallback to latest active AY
                } else {
                    return new ApiResponse(404, "Target academic year not found");
                }
            }
            schoolClass.setAcademicYear(academicYearOpt.get());
        }

        schoolClassRepository.save(schoolClass);

        List<ClassSection> existingSections = classSectionRepository.findBySchoolClassId(schoolClass.getId());

        if (Boolean.FALSE.equals(schoolClass.getHasSections())) {
            for (ClassSection existing : existingSections) {
                existing.setIsActive(false);
                classSectionRepository.save(existing);
            }

            List<Subject> incomingSubjects = extractSubjects(request.getSubjectIds(), request.getSubjects());
            List<ClassSectionSubject> existingSubjects = classSectionSubjectRepository.findBySchoolClassId(schoolClass.getId());

            for (ClassSectionSubject sub : existingSubjects) {
                if (sub.getSubject() != null && !incomingSubjects.contains(sub.getSubject())) {
                    sub.setIsActive(false);
                    classSectionSubjectRepository.save(sub);
                }
            }

            for (Subject newSubEntity : incomingSubjects) {
                ClassSectionSubject sub = existingSubjects.stream()
                        .filter(s -> s.getSubject() != null && s.getSubject().getId().equals(newSubEntity.getId())).findFirst().orElse(null);
                if (sub != null) {
                    if (!sub.getIsActive()) {
                        sub.setIsActive(true);
                        classSectionSubjectRepository.save(sub);
                    }
                } else {
                    ClassSectionSubject newCss = new ClassSectionSubject(null, schoolClass, schoolClass.getAcademicYear(), newSubEntity, null, true);
                    classSectionSubjectRepository.save(newCss);
                }
            }
        } else if (Boolean.TRUE.equals(request.getIsSame())) {
            if (request.getSectionNames() != null) {
                for (ClassSection existing : existingSections) {
                    if (!request.getSectionNames().contains(existing.getSectionName())) {
                        existing.setIsActive(false);
                        classSectionRepository.save(existing);
                    }
                }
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

                List<Subject> incomingSubjects = extractSubjects(request.getSubjectIds(), request.getSubjects());
                List<ClassSection> activeSections = classSectionRepository.findBySchoolClassIdAndIsActiveTrue(schoolClass.getId());
                List<ClassSectionSubject> existingSubjects = classSectionSubjectRepository.findByClassSectionIn(activeSections);

                for (ClassSection activeSec : activeSections) {
                    List<ClassSectionSubject> subjectsForSec = existingSubjects.stream()
                            .filter(s -> s.getClassSection() != null && s.getClassSection().getId().equals(activeSec.getId())).collect(Collectors.toList());

                    for (ClassSectionSubject existingSub : subjectsForSec) {
                        if (existingSub.getSubject() != null && !incomingSubjects.contains(existingSub.getSubject())) {
                            existingSub.setIsActive(false);
                            classSectionSubjectRepository.save(existingSub);
                        }
                    }

                    SectionDetailDto matchedSec = (request.getSections() != null)
                            ? request.getSections().stream().filter(s -> s.getSectionName().equals(activeSec.getSectionName())).findFirst().orElse(null)
                            : null;

                    for (Subject newSubEntity : incomingSubjects) {
                        Teacher teacher = matchedSec != null ? resolveTeacher(matchedSec.getTeacherId(), schoolClass.getAcademicYear()) : null;
                        ClassSectionSubject sub = subjectsForSec.stream()
                                .filter(s -> s.getSubject() != null && s.getSubject().getId().equals(newSubEntity.getId())).findFirst().orElse(null);
                        if (sub != null) {
                            if (!sub.getIsActive() || teacher != null) {
                                sub.setIsActive(true);
                                if (teacher != null) sub.setTeacher(teacher);
                                classSectionSubjectRepository.save(sub);
                            }
                        } else {
                            ClassSectionSubject newCss = new ClassSectionSubject(activeSec, schoolClass, schoolClass.getAcademicYear(), newSubEntity, teacher, true);
                            classSectionSubjectRepository.save(newCss);
                        }
                    }
                }
            }
        } else {
            if (request.getSections() != null) {
                List<String> incomingSectionNames = request.getSections().stream()
                        .map(SectionDetailDto::getSectionName).collect(Collectors.toList());

                for (ClassSection existing : existingSections) {
                    if (!incomingSectionNames.contains(existing.getSectionName())) {
                        existing.setIsActive(false);
                        classSectionRepository.save(existing);
                    }
                }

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

                    Teacher secTeacher = resolveTeacher(secDto.getTeacherId(), schoolClass.getAcademicYear());
                    List<Subject> incomingSecSubjects = extractSubjects(secDto.getSubjectIds(), secDto.getSubjects());

                    final Long currentSecId = sec.getId();
                    List<ClassSectionSubject> subjectsForSec = existingSubjects.stream()
                            .filter(s -> s.getClassSection() != null && s.getClassSection().getId().equals(currentSecId)).collect(Collectors.toList());

                    for (ClassSectionSubject existingSub : subjectsForSec) {
                        if (existingSub.getSubject() != null && !incomingSecSubjects.contains(existingSub.getSubject())) {
                            existingSub.setIsActive(false);
                            classSectionSubjectRepository.save(existingSub);
                        }
                    }

                    for (Subject newSubEntity : incomingSecSubjects) {
                        ClassSectionSubject sub = subjectsForSec.stream()
                                .filter(s -> s.getSubject() != null && s.getSubject().getId().equals(newSubEntity.getId())).findFirst().orElse(null);
                        if (sub != null) {
                            if (!sub.getIsActive() || secTeacher != null) {
                                sub.setIsActive(true);
                                if (secTeacher != null) sub.setTeacher(secTeacher);
                                classSectionSubjectRepository.save(sub);
                            }
                        } else {
                            ClassSectionSubject newCss = new ClassSectionSubject(sec, schoolClass, schoolClass.getAcademicYear(), newSubEntity, secTeacher, true);
                            classSectionSubjectRepository.save(newCss);
                        }
                    }
                }
            }
        }

        return new ApiResponse(200, "class updated successfully");
    }

    public ApiResponse getAllSchoolClasses() {
        List<SchoolClass> classes = schoolClassRepository.findAll();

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
            List<SubjectDetailDto> flatSubjectDetails = null;
            List<SectionDetailDto> nestedSections = null;

            if (Boolean.FALSE.equals(sc.getHasSections())) {
                flatSubjects = activeSubjects.stream()
                        .filter(sub -> sub.getSubject() != null)
                        .map(sub -> sub.getSubject().getSubjectName())
                        .distinct().collect(Collectors.toList());

                flatSubjectDetails = activeSubjects.stream()
                        .filter(sub -> sub.getSubject() != null)
                        .map(sub -> new SubjectDetailDto(
                                sub.getSubject().getId(),
                                sub.getSubject().getSubjectName(),
                                sub.getTeacher() != null ? sub.getTeacher().getId() : null,
                                sub.getTeacher() != null && sub.getTeacher().getUser() != null ? sub.getTeacher().getUser().getFirstName() + " " + sub.getTeacher().getUser().getLastName() : null
                        )).collect(Collectors.toList());
            } else if (Boolean.TRUE.equals(sc.getIsSame())) {
                flatSectionNames = activeSections.stream().map(ClassSection::getSectionName).collect(Collectors.toList());
                flatSubjects = activeSubjects.stream()
                        .filter(sub -> sub.getSubject() != null)
                        .map(sub -> sub.getSubject().getSubjectName())
                        .distinct().collect(Collectors.toList());

                flatSubjectDetails = activeSubjects.stream()
                        .filter(sub -> sub.getSubject() != null)
                        .map(sub -> new SubjectDetailDto(
                                sub.getSubject().getId(),
                                sub.getSubject().getSubjectName(),
                                sub.getTeacher() != null ? sub.getTeacher().getId() : null,
                                sub.getTeacher() != null && sub.getTeacher().getUser() != null ? sub.getTeacher().getUser().getFirstName() + " " + sub.getTeacher().getUser().getLastName() : null
                        )).distinct().collect(Collectors.toList());
            } else {
                nestedSections = new ArrayList<>();
                for (ClassSection sec : activeSections) {
                    List<ClassSectionSubject> secSubjectEntities = activeSubjects.stream()
                            .filter(sub -> sub.getClassSection() != null && sub.getClassSection().getId().equals(sec.getId()))
                            .collect(Collectors.toList());

                    List<Object> secSubs = secSubjectEntities.stream()
                            .filter(sub -> sub.getSubject() != null)
                            .map(sub -> (Object) sub.getSubject().getId())
                            .collect(Collectors.toList());

                    List<SubjectDetailDto> secSubDetails = secSubjectEntities.stream()
                            .filter(sub -> sub.getSubject() != null)
                            .map(sub -> new SubjectDetailDto(
                                    sub.getSubject().getId(),
                                    sub.getSubject().getSubjectName(),
                                    sub.getTeacher() != null ? sub.getTeacher().getId() : null,
                                    sub.getTeacher() != null && sub.getTeacher().getUser() != null ? sub.getTeacher().getUser().getFirstName() + " " + sub.getTeacher().getUser().getLastName() : null
                            )).collect(Collectors.toList());

                    Teacher secTeacher = secSubjectEntities.stream().map(ClassSectionSubject::getTeacher).filter(t -> t != null).findFirst().orElse(null);
                    Long secTeacherId = secTeacher != null ? secTeacher.getId() : null;

                    nestedSections.add(new SectionDetailDto(sec.getSectionName(), secTeacherId, secSubs, secSubDetails));
                }
            }

            Long teacherId = sc.getClassTeacher() != null ? sc.getClassTeacher().getId() : null;
            String teacherName = sc.getClassTeacher() != null && sc.getClassTeacher().getUser() != null ? sc.getClassTeacher().getUser().getFirstName() + " " + sc.getClassTeacher().getUser().getLastName() : null;

            AcademicYear ay = sc.getAcademicYear();
            LocalDateTime from = ay != null ? ay.getFromTimestamp() : null;
            LocalDateTime to = ay != null ? ay.getToTimestamp() : null;

            return new SchoolClassResponseDto(
                    sc.getId(),
                    sc.getName(),
                    ay != null ? ay.getId() : null,
                    from,
                    to,
                    sc.getIsSame(),
                    sc.getHasSections() != null ? sc.getHasSections() : true,
                    teacherId,
                    teacherName,
                    flatSectionNames,
                    flatSubjects,
                    flatSubjectDetails,
                    nestedSections
            );
        }).collect(Collectors.toList());

        return new ApiResponse(200, dtos);
    }

    public ApiResponse getSchoolClassSummary(Long academicYearId) {
        List<SchoolClass> classes;
        if (academicYearId != null) {
            classes = schoolClassRepository.findByAcademicYearId(academicYearId);
        } else {
            classes = schoolClassRepository.findAll();
        }

        List<com.vidhyardhi.backend.dto.SchoolClassSummaryDto> dtos = classes.stream()
                .map(sc -> new com.vidhyardhi.backend.dto.SchoolClassSummaryDto(
                        sc.getId(),
                        sc.getName()
                ))
                .collect(Collectors.toList());

        return new ApiResponse(200, dtos);
    }

    public ApiResponse getSubjectsByClassId(Long classId) {
        Optional<SchoolClass> schoolClassOpt = schoolClassRepository.findById(classId);
        if (schoolClassOpt.isEmpty()) {
            return new ApiResponse(404, "School class not found");
        }

        SchoolClass schoolClass = schoolClassOpt.get();

        List<ClassSection> activeSections = classSectionRepository.findBySchoolClassIdAndIsActiveTrue(classId);
        List<ClassSectionSubject> cssList = new ArrayList<>();

        // Always fetch subjects mapped directly to the class (no section)
        List<ClassSectionSubject> classGeneralCss = classSectionSubjectRepository.findBySchoolClassIdAndIsActiveTrue(classId);
        if (classGeneralCss != null) {
            for (ClassSectionSubject css : classGeneralCss) {
                if (css.getClassSection() == null) {
                    cssList.add(css);
                }
            }
        }

        // Also fetch subjects mapped to active sections
        if (!activeSections.isEmpty()) {
            List<ClassSectionSubject> sectionSpecificCss = classSectionSubjectRepository.findByClassSectionInAndIsActiveTrue(activeSections);
            if (sectionSpecificCss != null) {
                cssList.addAll(sectionSpecificCss);
            }
        }

        if (cssList.isEmpty()) {
            cssList = classSectionSubjectRepository.findBySchoolClassId(classId);
        }

        Map<Long, List<Teacher>> cssToTeachersMap = new HashMap<>();
        if (!cssList.isEmpty()) {
            List<TeacherSubjectMapping> mappings = teacherSubjectMappingRepository.findByClassSectionSubjectIn(cssList);
            for (TeacherSubjectMapping m : mappings) {
                if (m.getClassSectionSubject() != null && m.getTeacher() != null && (m.getIsActive() == null || m.getIsActive())) {
                    cssToTeachersMap.computeIfAbsent(m.getClassSectionSubject().getId(), k -> new ArrayList<>()).add(m.getTeacher());
                }
            }
        }

        List<com.vidhyardhi.backend.dto.SubjectResponseDto> dtos = new ArrayList<>();
        for (ClassSectionSubject css : cssList) {
            if (css.getSubject() == null) continue;
            Subject subject = css.getSubject();

            List<Teacher> mappedTeachers = cssToTeachersMap.get(css.getId());
            List<Teacher> allTeachers = new ArrayList<>();
            if (mappedTeachers != null) {
                allTeachers.addAll(mappedTeachers);
            }
            if (css.getTeacher() != null && !allTeachers.contains(css.getTeacher())) {
                allTeachers.add(css.getTeacher());
            }
            if (allTeachers.isEmpty()) {
                allTeachers.add(null);
            }

            for (Teacher teacher : allTeachers) {
                Long teacherId = null;
                Long userId = null;
                String teacherName = null;

                if (teacher != null) {
                    Teacher fullTeacher = teacherRepository.findById(teacher.getId()).orElse(teacher);
                    teacherId = fullTeacher.getId();
                    if (fullTeacher.getUser() != null) {
                        userId = fullTeacher.getUser().getId();
                        String first = fullTeacher.getUser().getFirstName() != null ? fullTeacher.getUser().getFirstName() : "";
                        String last = fullTeacher.getUser().getLastName() != null ? fullTeacher.getUser().getLastName() : "";
                        teacherName = (first + " " + last).trim();
                    }
                }

                dtos.add(new com.vidhyardhi.backend.dto.SubjectResponseDto(
                        subject.getId(),
                        subject.getId(),
                        subject.getSubjectName(),
                        css.getIsActive() != null ? css.getIsActive() : subject.getIsActive(),
                        css.getId(),
                        teacherId,
                        userId,
                        teacherName,
                        schoolClass.getId(),
                        schoolClass.getName(),
                        css.getClassSection() != null ? css.getClassSection().getId() : null,
                        css.getClassSection() != null ? css.getClassSection().getSectionName() : null
                ));
            }
        }
        return new ApiResponse(200, dtos);
    }
}
