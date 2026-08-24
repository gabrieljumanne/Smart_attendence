package com.attendance.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.time.LocalDateTime;

/**
 * ENCAPSULATION: DTO shields the internal Student model from the API layer.
 * Clients never directly manipulate the JPA entity.
 */
@Data
public class StudentDTO {

    private Long id;

    @NotBlank(message = "Student ID is required")
    private String studentId;

    @NotBlank(message = "First name is required")
    private String firstName;

    @NotBlank(message = "Last name is required")
    private String lastName;

    @Email(message = "Invalid email format")
    private String email;

    private String phoneNumber;

    @NotBlank(message = "Department is required")
    private String department;

    @NotNull(message = "Year level is required")
    private Integer yearLevel;

    private String section;

    private boolean active;

    private double attendancePercentage;

    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
