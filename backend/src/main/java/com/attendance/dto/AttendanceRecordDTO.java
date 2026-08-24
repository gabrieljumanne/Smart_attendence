package com.attendance.dto;

import com.attendance.model.AttendanceStatus;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
public class AttendanceRecordDTO {

    private Long id;

    @NotNull(message = "Student ID is required")
    private Long studentId;

    private String studentName;
    private String studentNumber;

    @NotNull(message = "Session ID is required")
    private Long sessionId;

    private String sessionSubject;
    private LocalDate sessionDate;

    @NotNull(message = "Status is required")
    private AttendanceStatus status;

    private String statusDisplayName;
    private String statusColor;

    private String remarks;

    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
