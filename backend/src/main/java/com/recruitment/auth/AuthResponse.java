package com.recruitment.auth;

import com.recruitment.user.UserResponse;

public record AuthResponse(String token, UserResponse user) {
}
