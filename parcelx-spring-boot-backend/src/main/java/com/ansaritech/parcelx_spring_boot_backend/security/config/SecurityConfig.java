package com.ansaritech.parcelx_spring_boot_backend.security.config;

import com.ansaritech.parcelx_spring_boot_backend.security.jwt.JwtAuthenticationConverterFactory;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.authentication.AuthenticationProvider;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.web.SecurityFilterChain;

@Configuration
public class SecurityConfig {
    @Bean
    SecurityFilterChain apiSecurity(
            HttpSecurity http,
            AuthenticationProvider authenticationProvider,
            JwtAuthenticationConverterFactory jwtAuthenticationConverterFactory) throws Exception {
        return http
                .csrf(AbstractHttpConfigurer::disable)
                .sessionManagement(session -> session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
                .authenticationProvider(authenticationProvider)
                .authorizeHttpRequests(authorize -> authorize
                        .requestMatchers(HttpMethod.POST,
                                "/api/auth/register", "/api/auth/login", "/api/auth/admin/login", "/api/auth/courier/login",
                                "/api/auth/verify-otp", "/api/auth/forgot-password", "/api/auth/reset-password").permitAll()
                        .requestMatchers(HttpMethod.GET, "/.well-known/jwks.json").permitAll()
                        .requestMatchers(HttpMethod.GET, "/actuator/health", "/actuator/health/**",
                                "/swagger-ui.html", "/swagger-ui/**", "/v3/api-docs/**").permitAll()
                        .requestMatchers(HttpMethod.GET, "/api/admin/parcels").hasRole("ADMIN")
                        .requestMatchers(HttpMethod.PUT,
                                "/api/admin/parcels/*/courier", "/api/admin/parcels/*/assignment").hasRole("ADMIN")
                        .requestMatchers(HttpMethod.PATCH, "/api/admin/parcels/*/cancel").hasRole("ADMIN")
                        .requestMatchers(HttpMethod.POST, "/api/admin/users", "/api/auth/staff-users").hasRole("ADMIN")
                        .requestMatchers(HttpMethod.GET,
                                "/api/courier/parcels", "/api/delivery/parcels")
                                .hasAnyRole("COURIER", "DELIVERY_AGENT")
                        .requestMatchers(HttpMethod.PATCH,
                                "/api/courier/parcels/*/status", "/api/delivery/parcels/*/status")
                                .hasAnyRole("COURIER", "DELIVERY_AGENT")
                        .requestMatchers(HttpMethod.GET, "/api/parcels", "/api/parcels/mine", "/api/parcels/*")
                                .hasRole("CUSTOMER")
                        .requestMatchers(HttpMethod.PATCH, "/api/parcels/*/cancel").hasRole("CUSTOMER")
                        .requestMatchers(HttpMethod.POST, "/api/parcels").hasRole("CUSTOMER")
                        .anyRequest().denyAll())
                .oauth2ResourceServer(resourceServer -> resourceServer
                        .jwt(jwt -> jwt.jwtAuthenticationConverter(
                                jwtAuthenticationConverterFactory.jwtAuthenticationConverter())))
                .build();
    }
}
