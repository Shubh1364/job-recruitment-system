package com.recruitment.user;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record AdminUpdateUserRequest(
        @NotBlank @Size(max = 100) String fullName,
        @NotNull Role role,
        @NotNull Boolean enabled) {
}
