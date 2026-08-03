package com.vidhyardhi.backend.exceptions;

import com.vidhyardhi.backend.dto.ApiResponse;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

@RestControllerAdvice
public class GlobalExceptionHandler {

    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<ApiResponse> handleValidationException(MethodArgumentNotValidException ex) {
        String errorMessage = ex.getBindingResult().getAllErrors().size() > 0 
                ? ex.getBindingResult().getAllErrors().get(0).getDefaultMessage() 
                : "Invalid request payload";
        ApiResponse response = new ApiResponse(400, errorMessage);
        return new ResponseEntity<>(response, HttpStatus.BAD_REQUEST);
    }

    @ExceptionHandler(AssessmentException.class)
    public ResponseEntity<ApiResponse> handleAssessmentException(AssessmentException ex) {
        ApiResponse response = new ApiResponse(ex.getStatusCode(), ex.getMessage());
        return new ResponseEntity<>(response, HttpStatus.valueOf(ex.getStatusCode()));
    }

    @ExceptionHandler(AttendanceException.class)
    public ResponseEntity<ApiResponse> handleAttendanceException(AttendanceException ex) {
        ApiResponse response = new ApiResponse(ex.getStatusCode(), ex.getMessage());
        return new ResponseEntity<>(response, HttpStatus.valueOf(ex.getStatusCode()));
    }

    @ExceptionHandler(TeacherConsoleException.class)
    public ResponseEntity<ApiResponse> handleTeacherConsoleException(TeacherConsoleException ex) {
        ApiResponse response = new ApiResponse(ex.getStatusCode(), ex.getMessage());
        return new ResponseEntity<>(response, HttpStatus.valueOf(ex.getStatusCode()));
    }

    @ExceptionHandler(org.springframework.web.bind.MissingServletRequestParameterException.class)
    public ResponseEntity<ApiResponse> handleMissingParams(org.springframework.web.bind.MissingServletRequestParameterException ex) {
        String errorMessage = "pls add" + ex.getParameterName();
        ApiResponse response = new ApiResponse(400, errorMessage);
        return new ResponseEntity<>(response, HttpStatus.BAD_REQUEST);
    }

    @ExceptionHandler(org.springframework.web.method.annotation.MethodArgumentTypeMismatchException.class)
    public ResponseEntity<ApiResponse> handleTypeMismatch(org.springframework.web.method.annotation.MethodArgumentTypeMismatchException ex) {
        String errorMessage = "Parameter '" + ex.getName() + "' should be of type " + ex.getRequiredType().getSimpleName();
        ApiResponse response = new ApiResponse(400, errorMessage);
        return new ResponseEntity<>(response, HttpStatus.BAD_REQUEST);
    }

    @ExceptionHandler(MarksInvalidException.class)
    public ResponseEntity<ApiResponse> handleMarksInvalidException(MarksInvalidException ex) {
        ApiResponse response = new ApiResponse(ex.getStatusCode(), ex.getMessage());
        return new ResponseEntity<>(response, HttpStatus.valueOf(ex.getStatusCode()));
    }

    @ExceptionHandler(MonthInvalidException.class)
    public ResponseEntity<ApiResponse> handleMonthInvalidException(MonthInvalidException ex) {
        ApiResponse response = new ApiResponse(ex.getStatusCode(), ex.getMessage());
        return new ResponseEntity<>(response, HttpStatus.valueOf(ex.getStatusCode()));
    }

    @ExceptionHandler(YearInvalidException.class)
    public ResponseEntity<ApiResponse> handleYearInvalidException(YearInvalidException ex) {
        ApiResponse response = new ApiResponse(ex.getStatusCode(), ex.getMessage());
        return new ResponseEntity<>(response, HttpStatus.valueOf(ex.getStatusCode()));
    }

    @ExceptionHandler(StudentParentMismatchException.class)
    public ResponseEntity<ApiResponse> handleStudentParentMismatchException(StudentParentMismatchException ex) {
        ApiResponse response = new ApiResponse(ex.getStatusCode(), ex.getMessage());
        return new ResponseEntity<>(response, HttpStatus.valueOf(ex.getStatusCode()));
    }

    @ExceptionHandler(Exception.class)
    public ResponseEntity<ApiResponse> handleGeneralException(Exception ex) {
        ApiResponse response = new ApiResponse(500, ex.getMessage());
        return new ResponseEntity<>(response, HttpStatus.INTERNAL_SERVER_ERROR);
    }
}
