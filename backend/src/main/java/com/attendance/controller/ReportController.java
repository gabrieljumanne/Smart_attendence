package com.attendance.controller;

import com.attendance.dto.ReportDTO;
import com.attendance.service.ReportService;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/reports")
@RequiredArgsConstructor
public class ReportController {

    private final ReportService reportService;

    @GetMapping("/dashboard")
    public ResponseEntity<ReportDTO> getDashboard() {
        return ResponseEntity.ok(reportService.getDashboardSummary());
    }

    @GetMapping("/students")
    public ResponseEntity<List<ReportDTO>> getAllStudentReports() {
        return ResponseEntity.ok(reportService.getAllStudentReports());
    }

    @GetMapping("/students/{studentId}")
    public ResponseEntity<ReportDTO> getStudentReport(@PathVariable Long studentId) {
        return ResponseEntity.ok(reportService.getStudentReport(studentId));
    }

    @GetMapping("/students/{studentId}/range")
    public ResponseEntity<ReportDTO> getStudentReportByRange(
            @PathVariable Long studentId,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate start,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate end) {
        return ResponseEntity.ok(reportService.getStudentReportByDateRange(studentId, start, end));
    }

    @GetMapping("/low-attendance")
    public ResponseEntity<List<ReportDTO>> getLowAttendance(
            @RequestParam(defaultValue = "75.0") double threshold) {
        return ResponseEntity.ok(reportService.getLowAttendanceStudents(threshold));
    }
}
