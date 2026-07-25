package com.vidhyardhi.backend.service;

import com.vidhyardhi.backend.dto.*;
import com.vidhyardhi.backend.entity.*;
import com.vidhyardhi.backend.enums.ParentType;
import com.vidhyardhi.backend.enums.Role;
import com.vidhyardhi.backend.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.*;

@Service
public class StudentService {

    @Autowired
    private StudentRepository studentRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private AcademicYearRepository academicYearRepository;

    @Autowired
    private SchoolClassRepository schoolClassRepository;

    @Autowired
    private ClassSectionRepository classSectionRepository;

    @Transactional
    public ApiResponse createStudent(StudentRequest request) {
        if (request.getRollNo() != null && !request.getRollNo().trim().isEmpty()) {
            if (studentRepository.existsByRollNoAndNotDeleted(request.getRollNo().trim())) {
                return new ApiResponse(400, "Roll number already exists");
            }
        }

        if (request.getParentDetails() != null) {
            ParentDetailsDto parentDetails = request.getParentDetails();
            boolean hasFather = parentDetails.getFather() != null && parentDetails.getFather().getName() != null && !parentDetails.getFather().getName().trim().isEmpty();
            boolean hasMother = parentDetails.getMother() != null && parentDetails.getMother().getName() != null && !parentDetails.getMother().getName().trim().isEmpty();
            boolean hasGuardian = parentDetails.getGuardian() != null && parentDetails.getGuardian().getName() != null && !parentDetails.getGuardian().getName().trim().isEmpty();
            Boolean isBoth = parentDetails.getIsBoth();

            if (hasGuardian) {
                if (hasFather || hasMother) {
                    return new ApiResponse(400, "Guardian details cannot be provided when father or mother details are present");
                }
                if (isBoth != null && isBoth) {
                    return new ApiResponse(400, "is_both cannot be true when guardian details are provided");
                }
            } else {
                if (!hasFather || !hasMother) {
                    return new ApiResponse(400, "Both father and mother details must be provided, or guardian details must be provided");
                }
                if (isBoth == null || !isBoth) {
                    return new ApiResponse(400, "is_both must be set to true when father and mother details are provided");
                }
            }
        }

        AcademicYear academicYear = null;
        if (request.getAcademicYearId() != null) {
            Optional<AcademicYear> ayOpt = academicYearRepository.findById(request.getAcademicYearId());
            if (ayOpt.isPresent()) {
                academicYear = ayOpt.get();
            }
        }

        SchoolClass schoolClass = null;
        if (request.getSchoolClassId() != null) {
            Optional<SchoolClass> scOpt = schoolClassRepository.findById(request.getSchoolClassId());
            if (scOpt.isPresent()) {
                schoolClass = scOpt.get();
            }
        }

        ClassSection classSection = null;
        if (request.getClassSectionId() != null) {
            Optional<ClassSection> csOpt = classSectionRepository.findById(request.getClassSectionId());
            if (csOpt.isPresent()) {
                classSection = csOpt.get();
            }
        }

        User user = new User(
                request.getFirstName(),
                request.getLastName(),
                null,
                null,
                Role.Student,
                request.getIsActive(),
                request.getGender(),
                request.getDateOfBirth()
        );
        user = userRepository.save(user);

        Student student = new Student(user, academicYear, schoolClass, classSection, request.getRollNo());
        student = studentRepository.save(student);

        if (request.getParentDetails() != null) {
            ParentDetailsDto parentDetails = request.getParentDetails();
            boolean hasFather = parentDetails.getFather() != null && parentDetails.getFather().getName() != null && !parentDetails.getFather().getName().trim().isEmpty();
            boolean hasMother = parentDetails.getMother() != null && parentDetails.getMother().getName() != null && !parentDetails.getMother().getName().trim().isEmpty();
            boolean hasGuardian = parentDetails.getGuardian() != null && parentDetails.getGuardian().getName() != null && !parentDetails.getGuardian().getName().trim().isEmpty();

            if (hasFather) {
                ParentInfo fatherInfo = parentDetails.getFather();
                Parent father = new Parent(student, ParentType.father, fatherInfo.getName(), fatherInfo.getEmail(), fatherInfo.getPhoneNumber());
                student.addParent(father);
            }
            if (hasMother) {
                ParentInfo motherInfo = parentDetails.getMother();
                Parent mother = new Parent(student, ParentType.mother, motherInfo.getName(), motherInfo.getEmail(), motherInfo.getPhoneNumber());
                student.addParent(mother);
            }
            if (hasGuardian) {
                ParentInfo guardianInfo = parentDetails.getGuardian();
                Parent guardian = new Parent(student, ParentType.guardian, guardianInfo.getName(), guardianInfo.getEmail(), guardianInfo.getPhoneNumber());
                student.addParent(guardian);
            }
            studentRepository.save(student);
        }

        return new ApiResponse(200, "Student has been created succesfullly");
    }

    @Transactional
    public ApiResponse updateStudent(Long id, StudentRequest request) {
        Optional<Student> studentOpt = studentRepository.findByUserIdOrId(id);
        if (studentOpt.isEmpty()) {
            return new ApiResponse(404, "Student not found");
        }

        Student student = studentOpt.get();

        // Roll number uniqueness validation
        if (request.getRollNo() != null) {
            String newRollNo = request.getRollNo().trim();
            if (!newRollNo.isEmpty() && !newRollNo.equals(student.getRollNo())) {
                if (studentRepository.existsByRollNoAndNotDeletedExceptStudentId(newRollNo, student.getId())) {
                    return new ApiResponse(400, "Roll number already exists");
                }
            }
        }

        // Parent validation
        if (request.getParentDetails() != null) {
            ParentDetailsDto parentDetails = request.getParentDetails();
            boolean hasFather = parentDetails.getFather() != null && parentDetails.getFather().getName() != null && !parentDetails.getFather().getName().trim().isEmpty();
            boolean hasMother = parentDetails.getMother() != null && parentDetails.getMother().getName() != null && !parentDetails.getMother().getName().trim().isEmpty();
            boolean hasGuardian = parentDetails.getGuardian() != null && parentDetails.getGuardian().getName() != null && !parentDetails.getGuardian().getName().trim().isEmpty();
            Boolean isBoth = parentDetails.getIsBoth();

            if (hasGuardian) {
                if (hasFather || hasMother) {
                    return new ApiResponse(400, "Guardian details cannot be provided when father or mother details are present");
                }
                if (isBoth != null && isBoth) {
                    return new ApiResponse(400, "is_both cannot be true when guardian details are provided");
                }
            } else {
                if (!hasFather || !hasMother) {
                    return new ApiResponse(400, "Both father and mother details must be provided, or guardian details must be provided");
                }
                if (isBoth == null || !isBoth) {
                    return new ApiResponse(400, "is_both must be set to true when father and mother details are provided");
                }
            }
        }

        User user = student.getUser();
        if (user != null) {
            if (request.getFirstName() != null) user.setFirstName(request.getFirstName());
            if (request.getLastName() != null) user.setLastName(request.getLastName());
            if (request.getGender() != null) user.setGender(request.getGender());
            if (request.getDateOfBirth() != null) user.setDateOfBirth(request.getDateOfBirth());
            if (request.getIsActive() != null) user.setIsActive(request.getIsActive());
            userRepository.save(user);
        }

        if (request.getRollNo() != null) {
            student.setRollNo(request.getRollNo());
        }

        if (request.getAcademicYearId() != null) {
            academicYearRepository.findById(request.getAcademicYearId()).ifPresent(student::setAcademicYear);
        }

        if (request.getSchoolClassId() != null) {
            schoolClassRepository.findById(request.getSchoolClassId()).ifPresent(student::setSchoolClass);
        }

        if (request.getClassSectionId() != null) {
            classSectionRepository.findById(request.getClassSectionId()).ifPresent(student::setClassSection);
        }

        if (request.getParentDetails() != null) {
            ParentDetailsDto parentDetails = request.getParentDetails();
            boolean hasFather = parentDetails.getFather() != null && parentDetails.getFather().getName() != null && !parentDetails.getFather().getName().trim().isEmpty();
            boolean hasMother = parentDetails.getMother() != null && parentDetails.getMother().getName() != null && !parentDetails.getMother().getName().trim().isEmpty();
            boolean hasGuardian = parentDetails.getGuardian() != null && parentDetails.getGuardian().getName() != null && !parentDetails.getGuardian().getName().trim().isEmpty();

            student.getParents().clear();
            if (hasFather) {
                ParentInfo fatherInfo = parentDetails.getFather();
                Parent father = new Parent(student, ParentType.father, fatherInfo.getName(), fatherInfo.getEmail(), fatherInfo.getPhoneNumber());
                student.addParent(father);
            }
            if (hasMother) {
                ParentInfo motherInfo = parentDetails.getMother();
                Parent mother = new Parent(student, ParentType.mother, motherInfo.getName(), motherInfo.getEmail(), motherInfo.getPhoneNumber());
                student.addParent(mother);
            }
            if (hasGuardian) {
                ParentInfo guardianInfo = parentDetails.getGuardian();
                Parent guardian = new Parent(student, ParentType.guardian, guardianInfo.getName(), guardianInfo.getEmail(), guardianInfo.getPhoneNumber());
                student.addParent(guardian);
            }
        }

        studentRepository.save(student);

        return new ApiResponse(200, "Student has been updated succesfullly");
    }

    public Map<String, Object> getAllStudents() {
        List<Student> students = studentRepository.findAllNonDeletedStudents();
        return convertToResponseMap(students);
    }

    public Map<String, Object> getStudentsBySchoolClass(Long classId) {
        List<Student> students = studentRepository.findAllBySchoolClassId(classId);
        return convertToResponseMap(students);
    }

    private Map<String, Object> convertToResponseMap(List<Student> students) {
        List<StudentResponseDto> dtos = new ArrayList<>();

        for (Student student : students) {
            User user = student.getUser();
            List<ParentResponseDto> parentDtos = new ArrayList<>();
            if (student.getParents() != null) {
                for (Parent p : student.getParents()) {
                    parentDtos.add(new ParentResponseDto(
                            p.getParentType() != null ? p.getParentType().name() : null,
                            p.getParentName(),
                            p.getPhoneNumber(),
                            p.getEmail()
                    ));
                }
            }

            Object academicYearVal = null;
            if (student.getAcademicYear() != null) {
                AcademicYear ay = student.getAcademicYear();
                if (ay.getFromTimestamp() != null && ay.getToTimestamp() != null) {
                    academicYearVal = ay.getFromTimestamp().getYear() + "-" + ay.getToTimestamp().getYear();
                } else {
                    academicYearVal = ay.getId();
                }
            }

            StudentResponseDto dto = new StudentResponseDto(
                    user != null ? user.getId() : null,
                    user != null ? user.getFirstName() : null,
                    user != null ? user.getLastName() : null,
                    user != null ? user.getGender() : null,
                    user != null ? user.getDateOfBirth() : null,
                    student.getRollNo(),
                    academicYearVal,
                    student.getSchoolClass() != null ? student.getSchoolClass().getId() : null,
                    student.getClassSection() != null ? student.getClassSection().getId() : null,
                    user != null ? user.getIsActive() : null,
                    parentDtos
            );
            dtos.add(dto);
        }

        Map<String, Object> response = new HashMap<>();
        response.put("students", dtos);
        return response;
    }


    @Transactional
    public ApiResponse deleteStudent(Long id) {
        Optional<Student> studentOpt = studentRepository.findByUserIdOrId(id);
        if (studentOpt.isPresent()) {
            Student student = studentOpt.get();
            User user = student.getUser();
            if (user != null) {
                user.setIsDeleted(true);
                user.setIsActive(false);
                userRepository.save(user);
            }
            return new ApiResponse(200, "Student deleted successfully");
        }
        return new ApiResponse(404, "Student not found");
    }
}
