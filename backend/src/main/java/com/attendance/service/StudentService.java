package com.attendance.service;

import com.attendance.dto.StudentDTO;

import java.util.List;

/**
 * ABSTRACTION: Student-specific service contract.
 * Extends BaseService with student-domain operations.
 */
public interface StudentService extends BaseService<StudentDTO, Long> {

    StudentDTO getByStudentId(String studentId);

    List<StudentDTO> getByDepartment(String department);

    List<StudentDTO> getActiveStudents();

    List<StudentDTO> searchStudents(String keyword);

    List<String> getAllDepartments();

    StudentDTO toggleActiveStatus(Long id);
}
