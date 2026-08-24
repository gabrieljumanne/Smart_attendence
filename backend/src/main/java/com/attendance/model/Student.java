package com.attendance.model;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.Setter;

import java.util.ArrayList;
import java.util.List;

/**
 * INHERITANCE: Student extends Person, which extends BaseEntity.
 * Demonstrates a 3-level inheritance chain.
 *
 * ENCAPSULATION: Student-specific fields are private.
 */
@Entity
@Table(name = "students")
@Getter
@Setter
public class Student extends Person {

    @NotBlank(message = "Student ID is required")
    @Column(name = "student_id", unique = true, nullable = false)
    private String studentId;

    @NotBlank(message = "Department is required")
    @Column(nullable = false)
    private String department;

    @NotNull(message = "Year level is required")
    @Column(name = "year_level", nullable = false)
    private Integer yearLevel;

    @Column
    private String section;

    @Column(name = "is_active")
    private boolean active = true;

    @OneToMany(mappedBy = "student", cascade = CascadeType.ALL, fetch = FetchType.LAZY)
    private List<AttendanceRecord> attendanceRecords = new ArrayList<>();

    // POLYMORPHISM: Overrides Person.getFullName() to include student ID
    @Override
    public String getFullName() {
        return super.getFullName() + " (" + studentId + ")";
    }

    @Override
    public String getDisplayLabel() {
        return studentId + " - " + super.getFullName();
    }

    // ENCAPSULATION: Computed field — attendance percentage derived from records
    public double getAttendancePercentage() {
        if (attendanceRecords == null || attendanceRecords.isEmpty()) return 0.0;
        long presentCount = attendanceRecords.stream()
                .filter(r -> r.getStatus().isCountsAsPresent())
                .count();
        return (double) presentCount / attendanceRecords.size() * 100;
    }
}
