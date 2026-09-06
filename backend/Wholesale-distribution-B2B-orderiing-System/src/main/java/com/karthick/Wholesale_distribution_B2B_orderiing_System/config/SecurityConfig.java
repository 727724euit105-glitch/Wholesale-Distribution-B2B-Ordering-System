package com.karthick.Wholesale_distribution_B2B_orderiing_System.config;

import com.karthick.Wholesale_distribution_B2B_orderiing_System.security.JwtAuthenticationFilter;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;

import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;

@Configuration
public class SecurityConfig {

    private final JwtAuthenticationFilter jwtAuthenticationFilter;

    public SecurityConfig(
            JwtAuthenticationFilter jwtAuthenticationFilter) {

        this.jwtAuthenticationFilter =
                jwtAuthenticationFilter;
    }

    @Bean
    public SecurityFilterChain securityFilterChain(
            HttpSecurity http) throws Exception {

        http
                .csrf(csrf -> csrf.disable())

                .sessionManagement(session ->
                        session.sessionCreationPolicy(
                                SessionCreationPolicy.STATELESS
                        )
                )

                .authorizeHttpRequests(auth -> auth

                        // Login
                        .requestMatchers("/auth/login")
                        .permitAll()

                        // Admin only
                        .requestMatchers("/inventory/**")
                        .hasRole("ADMIN")

                        .requestMatchers("/e-invoices/**")
                        .hasRole("ADMIN")

                        .requestMatchers("/e-way-bills/**")
                        .hasRole("ADMIN")

                        // Admin + Salesperson
                        .requestMatchers("/dealers/**")
                        .hasAnyRole(
                                "ADMIN",
                                "SALESPERSON"
                        )

                        .requestMatchers("/salespersons/**")
                        .hasAnyRole(
                                "ADMIN",
                                "SALESPERSON"
                        )

                        .requestMatchers("/van-trips/**")
                        .hasAnyRole(
                                "ADMIN",
                                "SALESPERSON"
                        )

                        .requestMatchers("/beats/**")
                        .hasAnyRole(
                                "ADMIN",
                                "SALESPERSON"
                        )

                        // Admin + Salesperson + Dealer
                        .requestMatchers("/products/**")
                        .hasAnyRole(
                                "ADMIN",
                                "SALESPERSON",
                                "DEALER"
                        )

                        .requestMatchers("/schemes/**")
                        .hasAnyRole(
                                "ADMIN",
                                "SALESPERSON",
                                "DEALER"
                        )

                        .requestMatchers("/orders/**")
                        .hasAnyRole(
                                "ADMIN",
                                "SALESPERSON",
                                "DEALER"
                        )

                        .requestMatchers("/orderItems/**")
                        .hasAnyRole(
                                "ADMIN",
                                "SALESPERSON",
                                "DEALER"
                        )

                        .requestMatchers("/invoices/**")
                        .hasAnyRole(
                                "ADMIN",
                                "SALESPERSON",
                                "DEALER"
                        )

                        .requestMatchers("/returns/**")
                        .hasAnyRole(
                                "ADMIN",
                                "SALESPERSON",
                                "DEALER"
                        )

                        // All other endpoints require authentication
                        .anyRequest()
                        .authenticated()
                )

                .addFilterBefore(
                        jwtAuthenticationFilter,
                        UsernamePasswordAuthenticationFilter.class
                );

        return http.build();
    }
}