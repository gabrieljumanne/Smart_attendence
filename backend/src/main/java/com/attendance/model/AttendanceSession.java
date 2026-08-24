package com.attendance.model;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.Setter;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

/**
 * INHERITANCE: AttendanceSession extends BaseEntity.
 * Represents a class/lecture session for which attendance is taken.
 */
@Entity
@Table(name = "attendance_sessions")
@Getter
@Setter
public class AttendanceSession extends BaseEntity {

    @NotBlank(message = "Subject is required")
    @Column(nullable = false)
    private String subject;

    @NotNull(message = "Session date is required")
    @Column(name = "session_date", nullable = false)
    private LocalDate sessionDate;

    @Column
    private String description;

    @Column
    private String room;

    @OneToMany(mappedBy = "session", cascade = CascadeType.ALL, fetch = FetchType.LAZY)
    private List<AttendanceRecord> attendanceRecords = new ArrayList<>();

    @Override
    public String getDisplayLabel() {
        return subject + " - " + sessionDate;
    }
}
