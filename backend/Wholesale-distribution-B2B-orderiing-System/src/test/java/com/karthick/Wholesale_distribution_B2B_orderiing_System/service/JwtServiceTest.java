package com.karthick.Wholesale_distribution_B2B_orderiing_System.security;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.test.util.ReflectionTestUtils;

import static org.junit.jupiter.api.Assertions.*;

class JwtServiceTest {

    private JwtService jwtService;

    @BeforeEach
    void setUp() {
        jwtService = new JwtService();

        ReflectionTestUtils.setField(
                jwtService,
                "secret",
                "V2hvbGVzYWxlRGlzdHJpYnV0aW9uSld0U2VjcmV0S2V5Rm9yRGV2ZWxvcG1lbnQyMDI2"
        );

        ReflectionTestUtils.setField(
                jwtService,
                "expiration",
                3600000L
        );
    }

    @Test
    void generateToken_shouldCreateValidToken() {

        String token = jwtService.generateToken(
                "admin",
                "ADMIN"
        );

        assertNotNull(token);
        assertTrue(token.split("\\.").length == 3);
    }

    @Test
    void extractUsername_shouldReturnCorrectUsername() {

        String token = jwtService.generateToken(
                "admin",
                "ADMIN"
        );

        String username = jwtService.extractUsername(token);

        assertEquals("admin", username);
    }

    @Test
    void extractRole_shouldReturnCorrectRole() {

        String token = jwtService.generateToken(
                "dealer1",
                "DEALER"
        );

        String role = jwtService.extractRole(token);

        assertEquals("DEALER", role);
    }

    @Test
    void isTokenValid_shouldReturnTrueForValidToken() {

        String token = jwtService.generateToken(
                "sales1",
                "SALESPERSON"
        );

        assertTrue(jwtService.isTokenValid(token));
    }
}