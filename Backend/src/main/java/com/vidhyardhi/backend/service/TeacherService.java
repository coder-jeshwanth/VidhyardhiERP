package com.vidhyardhi.backend.service;

import com.vidhyardhi.backend.dto.ApiResponse;
import com.vidhyardhi.backend.dto.TeacherRequest;
import com.vidhyardhi.backend.dto.TeacherResponseDto;
import com.vidhyardhi.backend.entity.AcademicYear;
import com.vidhyardhi.backend.entity.ClassSectionSubject;
import com.vidhyardhi.backend.entity.Teacher;
import com.vidhyardhi.backend.entity.User;
import com.vidhyardhi.backend.enums.Role;
import com.vidhyardhi.backend.entity.TeacherSubjectMapping;
import com.vidhyardhi.backend.repository.AcademicYearRepository;
import com.vidhyardhi.backend.repository.ClassSectionSubjectRepository;
import com.vidhyardhi.backend.repository.TeacherRepository;
import com.vidhyardhi.backend.repository.TeacherSubjectMappingRepository;
import com.vidhyardhi.backend.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.vidhyardhi.backend.dto.TeacherSubjectMappingDto;
import com.vidhyardhi.backend.dto.TeacherSummaryDto;
import com.vidhyardhi.backend.dto.PromoteTeacherRequest;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
public class TeacherService {

    @Autowired
    private TeacherRepository teacherRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private AcademicYearRepository academicYearRepository;

    @Autowired
    private ClassSectionSubjectRepository classSectionSubjectRepository;

    @Autowired
    private TeacherSubjectMappingRepository teacherSubjectMappingRepository;

    @Transactional
    public ApiResponse createTeacher(TeacherRequest request) {
        Optional<AcademicYear> academicYearOpt = academicYearRepository.findById(request.getAcademicYearId());
        if (academicYearOpt.isEmpty()) {
            return new ApiResponse(404, "Academic year not found");
        }

        List<ClassSectionSubject> subjectsToMap = new ArrayList<>();
        if (request.getClassSectionSubjectId() != null && !request.getClassSectionSubjectId().isEmpty()) {
            subjectsToMap = classSectionSubjectRepository.findAllById(request.getClassSectionSubjectId());
            if (subjectsToMap.isEmpty()) {
                subjectsToMap = classSectionSubjectRepository.findBySubjectIdIn(request.getClassSectionSubjectId());
            }
        }

        Boolean isActive = request.getIsActive() != null ? request.getIsActive() : true;

        User user = new User(
                request.getFirstName(),
                request.getLastName(),
                request.getEmail(),
                request.getPhoneNumber(),
                Role.Teacher,
                isActive,
                request.getGender(),
                request.getDateOfBirth()
        );
        user = userRepository.save(user);

        Teacher teacher = new Teacher(user, request.getIdNo(), academicYearOpt.get());
        teacher = teacherRepository.save(teacher);

        for (ClassSectionSubject sub : subjectsToMap) {
            TeacherSubjectMapping mapping = new TeacherSubjectMapping(teacher, sub);
            teacherSubjectMappingRepository.save(mapping);
        }

        return new ApiResponse(200, "teacher created successfully");
    }

    @Transactional
    public ApiResponse updateTeacher(Long id, TeacherRequest request) {
        Optional<Teacher> teacherOpt = teacherRepository.findById(id);
        if (teacherOpt.isEmpty()) {
            return new ApiResponse(404, "Teacher not found");
        }

        Teacher teacher = teacherOpt.get();
        User user = teacher.getUser();

        Long targetAyId = request.getAcademicYearId() != null ? request.getAcademicYearId() : (teacher.getAcademicYear() != null ? teacher.getAcademicYear().getId() : null);

        List<ClassSectionSubject> incomingSubjects = new ArrayList<>();
        if (request.getClassSectionSubjectId() != null && !request.getClassSectionSubjectId().isEmpty()) {
            incomingSubjects = classSectionSubjectRepository.findAllById(request.getClassSectionSubjectId());
            for (ClassSectionSubject sub : incomingSubjects) {
                if (sub.getAcademicYear() != null && targetAyId != null && !sub.getAcademicYear().getId().equals(targetAyId)) {
                    return new ApiResponse(400, "Subject/class assignment (ID: " + sub.getId() + ") belongs to academic year " + sub.getAcademicYear().getId() + ", but teacher belongs to academic year " + targetAyId);
                }
            }
        }

        if (request.getFirstName() != null) user.setFirstName(request.getFirstName());
        if (request.getLastName() != null) user.setLastName(request.getLastName());
        if (request.getEmail() != null) user.setEmail(request.getEmail());
        if (request.getPhoneNumber() != null) user.setPhoneNumber(request.getPhoneNumber());
        if (request.getIsActive() != null) user.setIsActive(request.getIsActive());
        if (request.getGender() != null) user.setGender(request.getGender());
        if (request.getDateOfBirth() != null) user.setDateOfBirth(request.getDateOfBirth());
        userRepository.save(user);

        if (request.getIdNo() != null) teacher.setIdNo(request.getIdNo());

        if (request.getAcademicYearId() != null && !request.getAcademicYearId().equals(teacher.getAcademicYear().getId())) {
            Optional<AcademicYear> academicYearOpt = academicYearRepository.findById(request.getAcademicYearId());
            if (academicYearOpt.isEmpty()) {
                return new ApiResponse(404, "Target academic year not found");
            }
            teacher.setAcademicYear(academicYearOpt.get());
        }

        teacherRepository.save(teacher);

        if (request.getClassSectionSubjectId() != null) {
            // Delete existing mappings from teacher_subject_mapping table
            teacherSubjectMappingRepository.deleteByTeacherId(teacher.getId());

            // Save new mappings in teacher_subject_mapping table ONLY
            for (ClassSectionSubject sub : incomingSubjects) {
                TeacherSubjectMapping mapping = new TeacherSubjectMapping(teacher, sub);
                teacherSubjectMappingRepository.save(mapping);
            }
        }

        return new ApiResponse(200, "teacher updated successfully");
    }

    public ApiResponse getAllTeachers() {
        List<Teacher> teachers = teacherRepository.findAllNonDeletedTeachers();
        List<TeacherResponseDto> dtos = new ArrayList<>();

        for (Teacher teacher : teachers) {
            User user = teacher.getUser();
            AcademicYear ay = teacher.getAcademicYear();
            LocalDateTime from = ay != null ? ay.getFromTimestamp() : null;
            LocalDateTime to = ay != null ? ay.getToTimestamp() : null;

            List<TeacherSubjectMapping> mappings = teacherSubjectMappingRepository.findByTeacherId(teacher.getId());
            List<TeacherSubjectMappingDto> mappingDtos = new ArrayList<>();

            for (TeacherSubjectMapping m : mappings) {
                ClassSectionSubject css = m.getClassSectionSubject();
                if (css != null) {
                    Long schoolClassId = css.getSchoolClass() != null ? css.getSchoolClass().getId() : (css.getClassSection() != null && css.getClassSection().getSchoolClass() != null ? css.getClassSection().getSchoolClass().getId() : null);
                    String className = css.getSchoolClass() != null ? css.getSchoolClass().getName() : (css.getClassSection() != null && css.getClassSection().getSchoolClass() != null ? css.getClassSection().getSchoolClass().getName() : null);
                    String sectionName = css.getClassSection() != null ? css.getClassSection().getSectionName() : null;
                    String subjectName = css.getSubject() != null ? css.getSubject().getSubjectName() : null;

                    mappingDtos.add(new TeacherSubjectMappingDto(schoolClassId, className, sectionName, subjectName, css.getId()));
                }
            }

            if (mappingDtos.isEmpty()) {
                List<ClassSectionSubject> fallbackList = classSectionSubjectRepository.findByTeacherId(teacher.getId());
                for (ClassSectionSubject css : fallbackList) {
                    Long schoolClassId = css.getSchoolClass() != null ? css.getSchoolClass().getId() : (css.getClassSection() != null && css.getClassSection().getSchoolClass() != null ? css.getClassSection().getSchoolClass().getId() : null);
                    String className = css.getSchoolClass() != null ? css.getSchoolClass().getName() : (css.getClassSection() != null && css.getClassSection().getSchoolClass() != null ? css.getClassSection().getSchoolClass().getName() : null);
                    String sectionName = css.getClassSection() != null ? css.getClassSection().getSectionName() : null;
                    String subjectName = css.getSubject() != null ? css.getSubject().getSubjectName() : null;

                    mappingDtos.add(new TeacherSubjectMappingDto(schoolClassId, className, sectionName, subjectName, css.getId()));
                }
            }

            Long academicYearId = ay != null ? ay.getId() : null;

            dtos.add(new TeacherResponseDto(
                    user != null ? user.getId() : null,
                    teacher.getId(),
                    user != null ? user.getFirstName() : null,
                    user != null ? user.getLastName() : null,
                    user != null ? user.getGender() : null,
                    user != null ? user.getDateOfBirth() : null,
                    user != null ? user.getPhoneNumber() : null,
                    user != null ? user.getEmail() : null,
                    teacher.getIdNo(),
                    academicYearId,
                    from,
                    to,
                    mappingDtos,
                    user != null ? user.getIsActive() : true
            ));
        }

        return new ApiResponse(200, dtos);
    }

    public ApiResponse getTeacherSummary() {
        List<Teacher> teachers = teacherRepository.findAllNonDeletedTeachers();
        List<TeacherSummaryDto> dtos = new ArrayList<>();

        for (Teacher teacher : teachers) {
            User user = teacher.getUser();
            AcademicYear ay = teacher.getAcademicYear();
            LocalDateTime from = ay != null ? ay.getFromTimestamp() : null;
            LocalDateTime to = ay != null ? ay.getToTimestamp() : null;

            String teacherName = user != null ? ((user.getFirstName() != null ? user.getFirstName() : "") + " " + (user.getLastName() != null ? user.getLastName() : "")).trim() : null;
            String email = user != null ? user.getEmail() : null;
            String phoneNumber = user != null ? user.getPhoneNumber() : null;
            Long userId = user != null ? user.getId() : null;

            Long academicYearId = ay != null ? ay.getId() : null;

            dtos.add(new TeacherSummaryDto(
                    teacher.getId(),
                    userId,
                    teacherName,
                    academicYearId,
                    from,
                    to,
                    email,
                    phoneNumber
            ));
        }

        return new ApiResponse(200, dtos);
    }

    public ApiResponse getTeacherSummaryById(Long id) {
        Optional<Teacher> teacherOpt = teacherRepository.findById(id);
        if (teacherOpt.isEmpty()) {
            return new ApiResponse(404, "Teacher not found");
        }

        Teacher teacher = teacherOpt.get();
        User user = teacher.getUser();
        AcademicYear ay = teacher.getAcademicYear();
        LocalDateTime from = ay != null ? ay.getFromTimestamp() : null;
        LocalDateTime to = ay != null ? ay.getToTimestamp() : null;

        String teacherName = user != null ? ((user.getFirstName() != null ? user.getFirstName() : "") + " " + (user.getLastName() != null ? user.getLastName() : "")).trim() : null;
        String email = user != null ? user.getEmail() : null;
        String phoneNumber = user != null ? user.getPhoneNumber() : null;
        Long userId = user != null ? user.getId() : null;
        Long academicYearId = ay != null ? ay.getId() : null;

        TeacherSummaryDto dto = new TeacherSummaryDto(
                teacher.getId(),
                userId,
                teacherName,
                academicYearId,
                from,
                to,
                email,
                phoneNumber
        );

        return new ApiResponse(200, dto);
    }

    @Transactional
    public ApiResponse promoteTeacher(PromoteTeacherRequest request) {
        if (request.getFromAcademicYearId() == null || request.getToAcademicYearId() == null) {
            return new ApiResponse(400, "Both from_academic_year_id and to_academic_year_id are required");
        }

        Optional<AcademicYear> fromAyOpt = academicYearRepository.findById(request.getFromAcademicYearId());
        if (fromAyOpt.isEmpty()) {
            return new ApiResponse(404, "From Academic year not found");
        }

        Optional<AcademicYear> toAyOpt = academicYearRepository.findById(request.getToAcademicYearId());
        if (toAyOpt.isEmpty()) {
            return new ApiResponse(404, "To Academic year not found");
        }

        AcademicYear toAcademicYear = toAyOpt.get();

        List<Long> targetTeacherIds = new ArrayList<>();
        if (request.getTeacherId() != null) {
            targetTeacherIds.add(request.getTeacherId());
        }
        if (request.getTeacherIds() != null) {
            for (Long tId : request.getTeacherIds()) {
                if (!targetTeacherIds.contains(tId)) {
                    targetTeacherIds.add(tId);
                }
            }
        }

        if (targetTeacherIds.isEmpty()) {
            return new ApiResponse(400, "At least one teacher_id or teacher_ids must be provided");
        }

        AcademicYear fromAcademicYear = fromAyOpt.get();

        int promotedCount = 0;
        for (Long tId : targetTeacherIds) {
            Optional<Teacher> existingTeacherOpt = teacherRepository.findById(tId);
            
            // Fallback: If not found, or if the teacher record belongs to a different academic year than the source year,
            // treat tId as a User ID and look up their teacher record in the source academic year.
            if (existingTeacherOpt.isEmpty() || 
                    (existingTeacherOpt.get().getAcademicYear() != null && 
                     !existingTeacherOpt.get().getAcademicYear().getId().equals(fromAcademicYear.getId()))) {
                Optional<Teacher> fallbackOpt = teacherRepository.findByUserIdAndAcademicYearId(tId, fromAcademicYear.getId());
                if (fallbackOpt.isPresent()) {
                    existingTeacherOpt = fallbackOpt;
                }
            }

            if (existingTeacherOpt.isPresent()) {
                Teacher existingTeacher = existingTeacherOpt.get();
                User user = existingTeacher.getUser();

                Optional<Teacher> alreadyInToAy = teacherRepository.findByUserIdAndAcademicYearId(user.getId(), toAcademicYear.getId());
                if (alreadyInToAy.isEmpty()) {
                    Teacher newTeacher = new Teacher(user, existingTeacher.getIdNo(), toAcademicYear);
                    teacherRepository.save(newTeacher);
                    promotedCount++;
                }
            }
        }

        return new ApiResponse(200, promotedCount + " teacher(s) promoted successfully");
    }

    @Transactional
    public ApiResponse deleteTeacher(Long id) {
        Optional<Teacher> teacherOpt = teacherRepository.findById(id);
        if (teacherOpt.isPresent()) {
            Teacher teacher = teacherOpt.get();
            User user = teacher.getUser();
            if (user != null) {
                user.setIsDeleted(true);
                user.setIsActive(false);
                userRepository.save(user);
            }
            return new ApiResponse(200, "Teacher deleted successfully");
        }
        return new ApiResponse(404, "Teacher not found");
    }

    public ApiResponse getTeachersByAcademicYear(Long academicYearId) {
        if (academicYearId == null) {
            return new ApiResponse(400, "Academic year ID is required");
        }
        List<Teacher> teachers = teacherRepository.findByAcademicYearIdAndUserNotDeleted(academicYearId);
        List<TeacherSummaryDto> dtos = new ArrayList<>();

        for (Teacher teacher : teachers) {
            User user = teacher.getUser();
            AcademicYear ay = teacher.getAcademicYear();
            LocalDateTime from = ay != null ? ay.getFromTimestamp() : null;
            LocalDateTime to = ay != null ? ay.getToTimestamp() : null;

            String teacherName = user != null ? ((user.getFirstName() != null ? user.getFirstName() : "") + " " + (user.getLastName() != null ? user.getLastName() : "")).trim() : null;
            String email = user != null ? user.getEmail() : null;
            String phoneNumber = user != null ? user.getPhoneNumber() : null;
            Long userId = user != null ? user.getId() : null;

            dtos.add(new TeacherSummaryDto(
                    teacher.getId(),
                    userId,
                    teacherName,
                    academicYearId,
                    from,
                    to,
                    email,
                    phoneNumber
            ));
        }

        return new ApiResponse(200, dtos);
    }
}
