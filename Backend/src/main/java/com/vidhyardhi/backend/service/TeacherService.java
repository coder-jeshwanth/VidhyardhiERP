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

        User user = new User(
                request.getFirstName(),
                request.getLastName(),
                request.getEmail(),
                request.getPhoneNumber(),
                Role.Teacher,
                request.getIsActive(),
                request.getGender(),
                request.getDateOfBirth()
        );
        user = userRepository.save(user);

        Teacher teacher = new Teacher(user, request.getIdNo(), academicYearOpt.get());
        teacher = teacherRepository.save(teacher);

        if (request.getClassSectionSubjectId() != null && !request.getClassSectionSubjectId().isEmpty()) {
            List<ClassSectionSubject> subjects = classSectionSubjectRepository.findAllById(request.getClassSectionSubjectId());
            for (ClassSectionSubject sub : subjects) {
                sub.setTeacher(teacher);
                classSectionSubjectRepository.save(sub);

                TeacherSubjectMapping mapping = new TeacherSubjectMapping(teacher, sub);
                teacherSubjectMappingRepository.save(mapping);
            }
        }

        return new ApiResponse(200, "teacher created successfully");
    }

    @Transactional
    public ApiResponse updateTeacher(Long id, TeacherRequest request) {
        Optional<Teacher> teacherOpt = teacherRepository.findByUserIdOrId(id);
        if (teacherOpt.isEmpty()) {
            return new ApiResponse(404, "Teacher not found");
        }

        Teacher teacher = teacherOpt.get();
        User user = teacher.getUser();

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
            List<ClassSectionSubject> currentlyAssigned = classSectionSubjectRepository.findByTeacherId(teacher.getId());
            
            // Unassign subjects that are omitted
            for (ClassSectionSubject sub : currentlyAssigned) {
                if (!request.getClassSectionSubjectId().contains(sub.getId())) {
                    sub.setTeacher(null);
                    classSectionSubjectRepository.save(sub);
                }
            }

            // Sync teacher_subject_mapping table
            teacherSubjectMappingRepository.deleteByTeacherId(teacher.getId());

            // Assign new subjects
            List<ClassSectionSubject> incomingSubjects = classSectionSubjectRepository.findAllById(request.getClassSectionSubjectId());
            for (ClassSectionSubject sub : incomingSubjects) {
                if (sub.getTeacher() == null || !sub.getTeacher().getId().equals(teacher.getId())) {
                    sub.setTeacher(teacher);
                    classSectionSubjectRepository.save(sub);
                }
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
            List<Long> assignedSubjects = teacherSubjectMappingRepository.findByTeacherId(teacher.getId())
                    .stream()
                    .map(m -> m.getClassSectionSubject().getId())
                    .collect(Collectors.toList());

            if (assignedSubjects.isEmpty()) {
                assignedSubjects = classSectionSubjectRepository.findByTeacherId(teacher.getId())
                        .stream()
                        .map(ClassSectionSubject::getId)
                        .collect(Collectors.toList());
            }

            dtos.add(new TeacherResponseDto(
                    user != null ? user.getId() : null,
                    user != null ? user.getFirstName() : null,
                    user != null ? user.getLastName() : null,
                    user != null ? user.getGender() : null,
                    user != null ? user.getDateOfBirth() : null,
                    user != null ? user.getPhoneNumber() : null,
                    user != null ? user.getEmail() : null,
                    teacher.getIdNo(),
                    teacher.getAcademicYear() != null ? teacher.getAcademicYear().getId() : null,
                    assignedSubjects,
                    user != null ? user.getIsActive() : true
            ));
        }

        return new ApiResponse(200, dtos);
    }

    @Transactional
    public ApiResponse deleteTeacher(Long id) {
        Optional<Teacher> teacherOpt = teacherRepository.findByUserIdOrId(id);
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
}
