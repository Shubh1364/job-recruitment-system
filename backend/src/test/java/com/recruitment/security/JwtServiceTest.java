package com.recruitment.security;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

import com.recruitment.user.Role;
import org.junit.jupiter.api.Test;

class JwtServiceTest {

    private static final String SECRET = "unit-test-secret-unit-test-secret-1234";

    private final UserPrincipal principal = new UserPrincipal(1L, "jane@example.com", "hash", Role.CANDIDATE, true);

    @Test
    void generatedTokenIsValidAndContainsTheEmail() {
        JwtService jwtService = new JwtService(SECRET, 60_000);

        String token = jwtService.generateToken(principal);

        assertTrue(jwtService.isValid(token));
        assertEquals("jane@example.com", jwtService.extractUsername(token));
    }

    @Test
    void tamperedTokenIsRejected() {
        JwtService jwtService = new JwtService(SECRET, 60_000);

        String token = jwtService.generateToken(principal);

        assertFalse(jwtService.isValid(token + "x"));
        assertFalse(jwtService.isValid("not-a-token"));
    }

    @Test
    void tokenSignedWithAnotherSecretIsRejected() {
        String token = new JwtService(SECRET, 60_000).generateToken(principal);
        JwtService other = new JwtService("a-completely-different-secret-value-9876", 60_000);

        assertFalse(other.isValid(token));
    }

    @Test
    void expiredTokenIsRejected() {
        JwtService jwtService = new JwtService(SECRET, -1_000);

        assertFalse(jwtService.isValid(jwtService.generateToken(principal)));
    }

    @Test
    void shortSecretIsRejectedAtStartup() {
        assertThrows(IllegalStateException.class, () -> new JwtService("too-short", 60_000));
    }
}
