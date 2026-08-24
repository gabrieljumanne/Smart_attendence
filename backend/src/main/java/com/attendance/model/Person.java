package com.attendance.model;

import jakarta.persistence.Column;
import jakarta.persistence.MappedSuperclass;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import lombok.Getter;
import lombok.Setter;

/**
 * INHERITANCE: Abstract Person class extends BaseEntity.
 * Holds common person attributes shared by Student and any future
 * user types (e.g., Teacher, Admin).
 *
 * ENCAPSULATION: All fields are private, exposed via Lombok getters/setters.
 */
@MappedSuperclass
@Getter
@Setter
public abstract class Person extends BaseEntity {

    @NotBlank(message = "First name is required")
    @Column(name = "first_name", nullable = false)
    private String firstName;

    @NotBlank(message = "Last name is required")
    @Column(name = "last_name", nullable = false)
    private String lastName;

    @Email(message = "Invalid email format")
    @Column(unique = true)
    private String email;

    @Column(name = "phone_number")
    private String phoneNumber;

    // POLYMORPHISM: Subclasses override this to return full name with additional context
    public String getFullName() {
        return firstName + " " + lastName;
    }

    @Override
    public String getDisplayLabel() {
        return getFullName();
    }
}
