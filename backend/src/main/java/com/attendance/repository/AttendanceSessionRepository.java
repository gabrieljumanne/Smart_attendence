package com.attendance.repository;

import com.attendance.model.AttendanceSession;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;

@Repository
public interface AttendanceSessionRepository extends JpaRepository<AttendanceSession, Long> {

    List<AttendanceSession> findBySubject(String subject);

    List<AttendanceSession> findBySessionDateBetween(LocalDate start, LocalDate end);

    List<AttendanceSession> findAllByOrderBySessionDateDesc();

    boolean existsBySubjectAndSessionDate(String subject, LocalDate sessionDate);
}
