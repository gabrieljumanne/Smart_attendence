package com.attendance.controller;

import com.attendance.dto.AttendanceRecordDTO;
import com.attendance.dto.AttendanceSessionDTO;
import com.attendance.service.AttendanceService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/attendance")
@RequiredArgsConstructor
public class AttendanceController {

    private final AttendanceService attendanceService;

    // ── Sessions ──────────────────────────────────────────────────────────────

    @PostMapping("/sessions")
    public ResponseEntity<AttendanceSessionDTO> createSession(@Valid @RequestBody AttendanceSessionDTO dto) {
        return ResponseEntity.status(HttpStatus.CREATED).body(attendanceService.createSession(dto));
    }

    @GetMapping("/sessions")
    public ResponseEntity<List<AttendanceSessionDTO>> getAllSessions() {
        return ResponseEntity.ok(attendanceService.getAllSessions());
    }

    @GetMapping("/sessions/{id}")
    public ResponseEntity<AttendanceSessionDTO> getSession(@PathVariable Long id) {
        return ResponseEntity.ok(attendanceService.getSessionById(id));
    }

    @PutMapping("/sessions/{id}")
    public ResponseEntity<AttendanceSessionDTO> updateSession(
            @PathVariable Long id, @Valid @RequestBody AttendanceSessionDTO dto) {
        return ResponseEntity.ok(attendanceService.updateSession(id, dto));
    }

    @DeleteMapping("/sessions/{id}")
    public ResponseEntity<Void> deleteSession(@PathVariable Long id) {
        attendanceService.deleteSession(id);
        return ResponseEntity.noContent().build();
    }

    // ── Records ───────────────────────────────────────────────────────────────

    @PostMapping("/records")
    public ResponseEntity<AttendanceRecordDTO> markAttendance(@Valid @RequestBody AttendanceRecordDTO dto) {
        return ResponseEntity.status(HttpStatus.CREATED).body(attendanceService.markAttendance(dto));
    }

    @PostMapping("/records/bulk")
    public ResponseEntity<List<AttendanceRecordDTO>> bulkMark(@RequestBody List<AttendanceRecordDTO> records) {
        return ResponseEntity.status(HttpStatus.CREATED).body(attendanceService.bulkMarkAttendance(records));
    }

    @GetMapping("/records")
    public ResponseEntity<List<AttendanceRecordDTO>> getRecords(
            @RequestParam(required = false) Long sessionId,
            @RequestParam(required = false) Long studentId) {
        if (sessionId != null) {
            return ResponseEntity.ok(attendanceService.getRecordsBySession(sessionId));
        }
        if (studentId != null) {
            return ResponseEntity.ok(attendanceService.getRecordsByStudent(studentId));
        }
        return ResponseEntity.badRequest().build();
    }

    @GetMapping("/records/{id}")
    public ResponseEntity<AttendanceRecordDTO> getRecord(@PathVariable Long id) {
        return ResponseEntity.ok(attendanceService.getRecordById(id));
    }

    @PutMapping("/records/{id}")
    public ResponseEntity<AttendanceRecordDTO> updateRecord(
            @PathVariable Long id, @RequestBody AttendanceRecordDTO dto) {
        return ResponseEntity.ok(attendanceService.updateRecord(id, dto));
    }

    @DeleteMapping("/records/{id}")
    public ResponseEntity<Void> deleteRecord(@PathVariable Long id) {
        attendanceService.deleteRecord(id);
        return ResponseEntity.noContent().build();
    }
}
