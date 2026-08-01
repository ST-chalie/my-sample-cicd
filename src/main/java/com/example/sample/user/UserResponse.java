package com.example.sample.user;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;

public record UserResponse(
        Long id,
        String name,
        Integer age,
        String phoneNumber,
        String birthDate,
        LocalDateTime registeredAt,
        LocalDateTime updatedAt) {

    public static UserResponse from(User user) {
        return new UserResponse(
                user.getId(),
                user.getName(),
                user.getAge(),
                user.getPhoneNumber(),
                user.getBirthDate().format(DateTimeFormatter.BASIC_ISO_DATE),
                user.getRegisteredAt(),
                user.getUpdatedAt());
    }
}
