package com.attendance.service;

import com.attendance.dto.AttendanceRecordDTO;
import com.attendance.dto.AttendanceSessionDTO;
import com.attendance.model.AttendanceRecord;
import com.attendance.model.AttendanceSession;
import com.attendance.model.Student;
import com.attendance.repository.AttendanceRecordRepository;
import com.attendance.repository.AttendanceSessionRepository;
import com.attendance.repository.StudentRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional
public class AttendanceServiceImpl implements AttendanceService {

    private final AttendanceSessionRepository sessionRepository;
    private final AttendanceRecordRepository recordRepository;
    private final StudentRepository studentRepository;

    // ── Session CRUD ──────────────────────────────────────────────────────────

    @Override
    public AttendanceSessionDTO createSession(AttendanceSessionDTO dto) {
        AttendanceSession session = new AttendanceSession();
        session.setSubject(dto.getSubject());
        session.setSessionDate(dto.getSessionDate());
        session.setDescription(dto.getDescription());
        session.setRoom(dto.getRoom());
        return toSessionDTO(sessionRepository.save(session));
    }

    @Override
    @Transactional(readOnly = true)
    public AttendanceSessionDTO getSessionById(Long id) {
        return toSessionDTO(findSessionById(id));
    }

    @Override
    @Transactional(readOnly = true)
    public List<AttendanceSessionDTO> getAllSessions() {
        return sessionRepository.findAllByOrderBySessionDateDesc().stream()
                .map(this::toSessionDTO)
                .collect(Collectors.toList());
    }

    @Override
    public AttendanceSessionDTO updateSession(Long id, AttendanceSessionDTO dto) {
        AttendanceSession session = findSessionById(id);
        session.setSubject(dto.getSubject());
        session.setSessionDate(dto.getSessionDate());
        session.setDescription(dto.getDescription());
        session.setRoom(dto.getRoom());
        return toSessionDTO(sessionRepository.save(session));
    }

    @Override
    public void deleteSession(Long id) {
        sessionRepository.delete(findSessionById(id));
    }

    // ── Record CRUD ───────────────────────────────────────────────────────────

    @Override
    public AttendanceRecordDTO markAttendance(AttendanceRecordDTO dto) {
        if (recordRepository.existsByStudentIdAndSessionId(dto.getStudentId(), dto.getSessionId())) {
            throw new IllegalArgumentException("Attendance already marked for this student in this session.");
        }
        AttendanceRecord record = buildRecord(dto);
        return toRecordDTO(recordRepository.save(record));
    }

    @Override
    @Transactional(readOnly = true)
    public AttendanceRecordDTO getRecordById(Long id) {
        return toRecordDTO(findRecordById(id));
    }

    @Override
    @Transactional(readOnly = true)
    public List<AttendanceRecordDTO> getRecordsBySession(Long sessionId) {
        return recordRepository.findBySessionId(sessionId).stream()
                .map(this::toRecordDTO)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public List<AttendanceRecordDTO> getRecordsByStudent(Long studentId) {
        return recordRepository.findByStudentId(studentId).stream()
                .map(this::toRecordDTO)
                .collect(Collectors.toList());
    }

    @Override
    public AttendanceRecordDTO updateRecord(Long id, AttendanceRecordDTO dto) {
        AttendanceRecord record = findRecordById(id);
        record.setStatus(dto.getStatus());
        record.setRemarks(dto.getRemarks());
        return toRecordDTO(recordRepository.save(record));
    }

    @Override
    public void deleteRecord(Long id) {
        recordRepository.delete(findRecordById(id));
    }

    @Override
    public List<AttendanceRecordDTO> bulkMarkAttendance(List<AttendanceRecordDTO> records) {
        return records.stream()
                .map(dto -> {
                    if (recordRepository.existsByStudentIdAndSessionId(dto.getStudentId(), dto.getSessionId())) {
                        AttendanceRecord existing = recordRepository
                                .findByStudentIdAndSessionId(dto.getStudentId(), dto.getSessionId())
                                .orElseThrow();
                        existing.setStatus(dto.getStatus());
                        existing.setRemarks(dto.getRemarks());
                        return toRecordDTO(recordRepository.save(existing));
                    }
                    return toRecordDTO(recordRepository.save(buildRecord(dto)));
                })
                .collect(Collectors.toList());
    }

    // ── Private helpers ───────────────────────────────────────────────────────

    private AttendanceRecord buildRecord(AttendanceRecordDTO dto) {
        Student student = studentRepository.findById(dto.getStudentId())
                .orElseThrow(() -> new IllegalArgumentException("Student not found: " + dto.getStudentId()));
        AttendanceSession session = findSessionById(dto.getSessionId());
        AttendanceRecord record = new AttendanceRecord();
        record.setStudent(student);
        record.setSession(session);
        record.setStatus(dto.getStatus());
        record.setRemarks(dto.getRemarks());
        return record;
    }

    private AttendanceSession findSessionById(Long id) {
        return sessionRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Session not found: " + id));
    }

    private AttendanceRecord findRecordById(Long id) {
        return recordRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Record not found: " + id));
    }

    private AttendanceSessionDTO toSessionDTO(AttendanceSession session) {
        AttendanceSessionDTO dto = new AttendanceSessionDTO();
        dto.setId(session.getId());
        dto.setSubject(session.getSubject());
        dto.setSessionDate(session.getSessionDate());
        dto.setDescription(session.getDescription());
        dto.setRoom(session.getRoom());
        dto.setCreatedAt(session.getCreatedAt());

        List<AttendanceRecord> records = session.getAttendanceRecords();
        dto.setTotalStudents(records.size());
        dto.setPresentCount((int) records.stream().filter(r -> r.getStatus().name().equals("PRESENT")).count());
        dto.setAbsentCount((int) records.stream().filter(r -> r.getStatus().name().equals("ABSENT")).count());
        dto.setLateCount((int) records.stream().filter(r -> r.getStatus().name().equals("LATE")).count());
        dto.setExcusedCount((int) records.stream().filter(r -> r.getStatus().name().equals("EXCUSED")).count());
        return dto;
    }

    private AttendanceRecordDTO toRecordDTO(AttendanceRecord record) {
        AttendanceRecordDTO dto = new AttendanceRecordDTO();
        dto.setId(record.getId());
        dto.setStudentId(record.getStudent().getId());
        dto.setStudentName(record.getStudent().getFirstName() + " " + record.getStudent().getLastName());
        dto.setStudentNumber(record.getStudent().getStudentId());
        dto.setSessionId(record.getSession().getId());
        dto.setSessionSubject(record.getSession().getSubject());
        dto.setSessionDate(record.getSession().getSessionDate());
        dto.setStatus(record.getStatus());
        dto.setStatusDisplayName(record.getStatus().getDisplayName());
        dto.setStatusColor(record.getStatus().getColorCode());
        dto.setRemarks(record.getRemarks());
        dto.setCreatedAt(record.getCreatedAt());
        dto.setUpdatedAt(record.getUpdatedAt());
        return dto;
    }
}
