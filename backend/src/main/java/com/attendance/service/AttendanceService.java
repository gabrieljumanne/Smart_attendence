package com.attendance.service;

import com.attendance.dto.AttendanceRecordDTO;
import com.attendance.dto.AttendanceSessionDTO;

import java.util.List;

/**
 * ABSTRACTION: Attendance management contract.
 * Separates session management from record management.
 */
public interface AttendanceService {

    // Session CRUD
    AttendanceSessionDTO createSession(AttendanceSessionDTO dto);
    AttendanceSessionDTO getSessionById(Long id);
    List<AttendanceSessionDTO> getAllSessions();
    AttendanceSessionDTO updateSession(Long id, AttendanceSessionDTO dto);
    void deleteSession(Long id);

    // Record CRUD
    AttendanceRecordDTO markAttendance(AttendanceRecordDTO dto);
    AttendanceRecordDTO getRecordById(Long id);
    List<AttendanceRecordDTO> getRecordsBySession(Long sessionId);
    List<AttendanceRecordDTO> getRecordsByStudent(Long studentId);
    AttendanceRecordDTO updateRecord(Long id, AttendanceRecordDTO dto);
    void deleteRecord(Long id);

    // Bulk operations
    List<AttendanceRecordDTO> bulkMarkAttendance(List<AttendanceRecordDTO> records);
}
