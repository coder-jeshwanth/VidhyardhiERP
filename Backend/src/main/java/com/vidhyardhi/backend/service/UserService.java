package com.vidhyardhi.backend.service;

import com.vidhyardhi.backend.dto.ApiResponse;
import com.vidhyardhi.backend.dto.ClassTeacherInfoDto;
import com.vidhyardhi.backend.dto.TeacherSubjectMappingDto;
import com.vidhyardhi.backend.dto.UserResponseDto;
import com.vidhyardhi.backend.entity.*;
import com.vidhyardhi.backend.enums.Role;
import com.vidhyardhi.backend.repository.*;
import com.vidhyardhi.backend.util.JwtUtil;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

@Service
public class UserService {

    @Autowired
    private JwtUtil jwtUtil;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private AdminRepository adminRepository;

    @Autowired
    private TeacherRepository teacherRepository;

    @Autowired
    private SchoolClassRepository schoolClassRepository;

    @Autowired
    private ClassSectionSubjectRepository classSectionSubjectRepository;

    @Autowired
    private TeacherSubjectMappingRepository teacherSubjectMappingRepository;

    public ApiResponse getUserDetails(String authHeader) {
        String identifier = null;
        if (authHeader != null && authHeader.startsWith("Bearer ")) {
            String token = authHeader.substring(7).trim();
            identifier = jwtUtil.extractUsername(token);
        } else {
            org.springframework.security.core.Authentication auth = org.springframework.security.core.context.SecurityContextHolder.getContext().getAuthentication();
            if (auth != null && auth.isAuthenticated()) {
                identifier = auth.getName();
            }
        }

        if (identifier == null || identifier.equals("anonymousUser")) {
            return new ApiResponse(401, "Missing or invalid Authorization header");
        }

        Optional<User> userOpt = userRepository.findByEmailOrPhoneNumber(identifier, identifier);
        if (userOpt.isEmpty()) {
            return new ApiResponse(404, "User not found");
        }

        User user = userOpt.get();
        if (Boolean.TRUE.equals(user.getIsDeleted())) {
            return new ApiResponse(403, "User account has been deleted.");
        }
        if (Boolean.FALSE.equals(user.getIsActive())) {
            return new ApiResponse(403, "User account is inactive or blocked.");
        }
        UserResponseDto dto = new UserResponseDto();
        dto.setUserId(user.getId());
        dto.setFirstName(user.getFirstName());
        dto.setLastName(user.getLastName());
        dto.setGender(user.getGender());
        dto.setDateOfBirth(user.getDateOfBirth());
        dto.setEmail(user.getEmail());
        dto.setPhoneNumber(user.getPhoneNumber());
        dto.setIsActive(user.getIsActive());
        dto.setRole(user.getRole() != null ? user.getRole().name() : null);

        if (user.getRole() == Role.Admin) {
            Optional<Admin> adminOpt = adminRepository.findByUserIdOrId(user.getId());
            if (adminOpt.isPresent()) {
                dto.setIdNo(adminOpt.get().getIdNo());
            }
        } else if (user.getRole() == Role.Teacher) {
            Optional<Teacher> teacherOpt = teacherRepository.findByUserIdOrId(user.getId());
            if (teacherOpt.isPresent()) {
                Teacher teacher = teacherOpt.get();
                dto.setTeacherId(teacher.getId());
                dto.setIdNo(teacher.getIdNo());

                AcademicYear ay = teacher.getAcademicYear();
                if (ay != null) {
                    dto.setAcademicYearFrom(ay.getFromTimestamp());
                    dto.setAcademicYearTo(ay.getToTimestamp());
                }

                // 1. Fetch class teacher assignments
                List<SchoolClass> classTeacherList = schoolClassRepository.findByClassTeacherId(teacher.getId());
                List<ClassTeacherInfoDto> ctClasses = new ArrayList<>();
                for (SchoolClass sc : classTeacherList) {
                    ctClasses.add(new ClassTeacherInfoDto(sc.getId(), sc.getName()));
                }
                dto.setClassTeacherClasses(ctClasses);

                // 2. Fetch mapped subjects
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

                dto.setSchoolClass(mappingDtos);
            }
        }

        return new ApiResponse(200, dto);
    }
}
