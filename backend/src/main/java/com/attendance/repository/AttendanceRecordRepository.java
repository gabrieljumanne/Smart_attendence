package com.attendance.repository;

import com.attendance.model.AttendanceRecord;
import com.attendance.model.AttendanceStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Repository
public interface AttendanceRecordRepository extends JpaRepository<AttendanceRecord, Long> {

    List<AttendanceRecord> findByStudentId(Long studentId);

    List<AttendanceRecord> findBySessionId(Long sessionId);

    Optional<AttendanceRecord> findByStudentIdAndSessionId(Long studentId, Long sessionId);

    boolean existsByStudentIdAndSessionId(Long studentId, Long sessionId);

    @Query("SELECT ar FROM AttendanceRecord ar WHERE ar.student.id = :studentId " +
           "AND ar.session.sessionDate BETWEEN :start AND :end")
    List<AttendanceRecord> findByStudentIdAndDateRange(Long studentId, LocalDate start, LocalDate end);

    @Query("SELECT COUNT(ar) FROM AttendanceRecord ar WHERE ar.student.id = :studentId " +
           "AND ar.status IN :statuses")
    long countByStudentIdAndStatusIn(Long studentId, List<AttendanceStatus> statuses);

    @Query("SELECT COUNT(ar) FROM AttendanceRecord ar WHERE ar.student.id = :studentId")
    long countByStudentId(Long studentId);

    @Query("SELECT ar.status, COUNT(ar) FROM AttendanceRecord ar WHERE ar.student.id = :studentId " +
           "GROUP BY ar.status")
    List<Object[]> getStatusCountsByStudentId(Long studentId);

    @Query("SELECT ar.status, COUNT(ar) FROM AttendanceRecord ar WHERE ar.session.id = :sessionId " +
           "GROUP BY ar.status")
    List<Object[]> getStatusCountsBySessionId(Long sessionId);
}
