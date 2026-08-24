package com.attendance.dto;

import lombok.Data;

import java.util.List;
import java.util.Map;

/**
 * ENCAPSULATION: Aggregated report data — callers see summary stats,
 * not raw query results.
 */
@Data
public class ReportDTO {

    // Per-student report
    private Long studentId;
    private String studentName;
    private String studentNumber;
    private String department;
    private Integer yearLevel;

    private long totalSessions;
    private long presentCount;
    private long absentCount;
    private long lateCount;
    private long excusedCount;
    private double attendancePercentage;
    private String performanceGrade;

    // Overall summary (used for dashboard)
    private long totalStudents;
    private long activeSessions;
    private double averageAttendanceRate;
    private long perfectAttendanceCount;

    // Per-session breakdown
    private List<SessionSummaryDTO> sessionBreakdown;

    // Department stats
    private Map<String, Double> departmentAverages;

    @Data
    public static class SessionSummaryDTO {
        private Long sessionId;
        private String subject;
        private String sessionDate;
        private String status;
        private String statusColor;
        private String remarks;
    }
}
