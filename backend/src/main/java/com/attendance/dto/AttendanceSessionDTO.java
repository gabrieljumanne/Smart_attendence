package com.attendance.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
public class AttendanceSessionDTO {

    private Long id;

    @NotBlank(message = "Subject is required")
    private String subject;

    @NotNull(message = "Session date is required")
    private LocalDate sessionDate;

    private String description;

    private String room;

    private int totalStudents;
    private int presentCount;
    private int absentCount;
    private int lateCount;
    private int excusedCount;

    private LocalDateTime createdAt;
}
