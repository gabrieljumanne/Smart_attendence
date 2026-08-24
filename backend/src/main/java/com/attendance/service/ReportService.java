package com.attendance.service;

import com.attendance.dto.ReportDTO;

import java.time.LocalDate;
import java.util.List;

/**
 * ABSTRACTION: Report generation contract.
 * Decouples report logic from data access and controllers.
 */
public interface ReportService {

    ReportDTO getStudentReport(Long studentId);

    ReportDTO getStudentReportByDateRange(Long studentId, LocalDate start, LocalDate end);

    List<ReportDTO> getAllStudentReports();

    ReportDTO getDashboardSummary();

    List<ReportDTO> getLowAttendanceStudents(double threshold);
}
