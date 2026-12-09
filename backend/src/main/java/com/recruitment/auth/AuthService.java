package com.recruitment.auth;

import com.recruitment.common.BadRequestException;
import com.recruitment.security.JwtService;
import com.recruitment.security.UserPrincipal;
import com.recruitment.user.Role;
import com.recruitment.user.User;
import com.recruitment.user.UserResponse;
import com.recruitment.user.UserService;
import java.util.Locale;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Service;

@Service
public class AuthService {

    private final UserService userService;
    private final AuthenticationManager authenticationManager;
    private final JwtService jwtService;

    public AuthService(UserService userService, AuthenticationManager authenticationManager, JwtService jwtService) {
        this.userService = userService;
        this.authenticationManager = authenticationManager;
        this.jwtService = jwtService;
    }

    public AuthResponse register(RegisterRequest request) {
        if (request.role() == Role.ADMIN) {
            throw new BadRequestException("Administrator accounts cannot be self-registered");
        }
        User user = userService.createUser(request);
        return new AuthResponse(jwtService.generateToken(UserPrincipal.from(user)), UserResponse.from(user));
    }

    public AuthResponse login(LoginRequest request) {
        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(
                        request.email().trim().toLowerCase(Locale.ROOT), request.password()));
        UserPrincipal principal = (UserPrincipal) authentication.getPrincipal();
        return new AuthResponse(jwtService.generateToken(principal), userService.getProfile(principal.getId()));
    }
}
