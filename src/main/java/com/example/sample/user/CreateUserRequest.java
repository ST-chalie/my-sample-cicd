package com.example.sample.user;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PositiveOrZero;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record CreateUserRequest(
        @NotBlank @Size(max = 100) String name,
        @NotNull @PositiveOrZero @Max(150) Integer age,
        @NotBlank @Size(max = 30) String phoneNumber,
        @NotBlank @Pattern(regexp = "\\d{8}") String birthDate) {
}
