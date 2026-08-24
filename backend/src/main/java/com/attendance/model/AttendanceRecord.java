package com.attendance.model;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.Setter;

/**
 * INHERITANCE: AttendanceRecord extends BaseEntity.
 * Links a Student to a Session with a status.
 *
 * ENCAPSULATION: All fields private, status access controlled.
 */
@Entity
@Table(name = "attendance_records",
        uniqueConstraints = @UniqueConstraint(columnNames = {"student_id", "session_id"}))
@Getter
@Setter
public class AttendanceRecord extends BaseEntity {

    @NotNull
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "student_id", nullable = false)
    private Student student;

    @NotNull
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "session_id", nullable = false)
    private AttendanceSession session;

    @NotNull
    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private AttendanceStatus status;

    @Column
    private String remarks;

    // POLYMORPHISM: Delegates summary generation to the enum constant
    public String getStatusSummary() {
        return status.getSummary(student.getFullName());
    }

    @Override
    public String getDisplayLabel() {
        return student.getDisplayLabel() + " | " + session.getDisplayLabel() + " | " + status.getDisplayName();
    }
}
