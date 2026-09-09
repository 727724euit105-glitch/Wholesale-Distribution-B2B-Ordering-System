 package com.karthick.Wholesale_distribution_B2B_orderiing_System.config;

import com.karthick.Wholesale_distribution_B2B_orderiing_System.security.JwtAuthenticationFilter;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;

import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;

@Configuration
@EnableMethodSecurity
public class SecurityConfig {

    private final JwtAuthenticationFilter jwtAuthenticationFilter;

    public SecurityConfig(
            JwtAuthenticationFilter jwtAuthenticationFilter) {

        this.jwtAuthenticationFilter =
                jwtAuthenticationFilter;
    }

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {

        http
                .csrf(csrf -> csrf.disable())

                .cors(cors -> {})

                .sessionManagement(session ->
                        session.sessionCreationPolicy(SessionCreationPolicy.STATELESS)
                )

                .headers(headers -> headers
                        .frameOptions(frame -> frame.deny())
                        .contentTypeOptions(contentType -> {})
                        .httpStrictTransportSecurity(hsts -> hsts
                                .includeSubDomains(true)
                                .maxAgeInSeconds(31536000)
                        )
                )

                .authorizeHttpRequests(auth -> auth

                        // =====================================================
                        // PUBLIC ENDPOINTS
                        // =====================================================

                        .requestMatchers(
                                "/auth/login",
                                "/swagger-ui/**",
                                "/swagger-ui.html",
                                "/v3/api-docs/**"
                        ).permitAll()


                        // =====================================================
                        // ADMIN ONLY
                        // =====================================================

                        .requestMatchers("/inventory/**")
                        .hasRole("ADMIN")

                        .requestMatchers("/e-invoices/**")
                        .hasRole("ADMIN")

                        .requestMatchers("/e-way-bills/**")
                        .hasRole("ADMIN")


                        // =====================================================
                        // ADMIN + SALESPERSON
                        // =====================================================

                        .requestMatchers("/dealers/**")
                        .hasAnyRole("ADMIN", "SALESPERSON","DEALER")

                        .requestMatchers("/salespersons/**")
                        .hasAnyRole("ADMIN", "SALESPERSON")

                        .requestMatchers("/van-trips/**")
                        .hasAnyRole("ADMIN", "SALESPERSON")

                        .requestMatchers("/beats/**")
                        .hasAnyRole("ADMIN", "SALESPERSON")


                        // =====================================================
                        // ADMIN + SALESPERSON + DEALER
                        // =====================================================

                        .requestMatchers("/products/**")
                        .hasAnyRole("ADMIN", "SALESPERSON", "DEALER")

                        .requestMatchers("/schemes/**")
                        .hasAnyRole("ADMIN", "SALESPERSON", "DEALER")

                        .requestMatchers("/orders/**")
                        .hasAnyRole("ADMIN", "SALESPERSON", "DEALER")

                        .requestMatchers("/orderItems/**")
                        .hasAnyRole("ADMIN", "SALESPERSON", "DEALER")

                        .requestMatchers("/invoices/**")
                        .hasAnyRole("ADMIN", "SALESPERSON", "DEALER")


                        // =====================================================
                        // RETURNS
                        // =====================================================

                        // Return approval is an internal operation
                        .requestMatchers("/returns/*/approve")
                        .hasAnyRole("ADMIN", "SALESPERSON")

                        // Return rejection is an internal operation
                        .requestMatchers("/returns/*/reject")
                        .hasAnyRole("ADMIN", "SALESPERSON")

                        // Return completion is an internal operation
                        .requestMatchers("/returns/*/complete")
                        .hasAnyRole("ADMIN", "SALESPERSON")

                        // Dealers may request/view returns.
                        // ADMIN and SALESPERSON also have access.
                        .requestMatchers("/returns/**")
                        .hasAnyRole("ADMIN", "SALESPERSON", "DEALER")


                        // =====================================================
                        // ALL OTHER ENDPOINTS
                        // =====================================================

                        .anyRequest().authenticated()
                )

                .addFilterBefore(
                        jwtAuthenticationFilter,
                        UsernamePasswordAuthenticationFilter.class
                );

        return http.build();
    }
}
