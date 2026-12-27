package com.ansaritech.parcelx_spring_boot_backend.security.jwt;

import com.ansaritech.parcelx_spring_boot_backend.dto.response.AuthResponse;
import com.ansaritech.parcelx_spring_boot_backend.entity.UserAccount;
import com.nimbusds.jose.jwk.RSAKey;
import java.time.Instant;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.oauth2.jose.jws.SignatureAlgorithm;
import org.springframework.security.oauth2.jwt.JwtClaimsSet;
import org.springframework.security.oauth2.jwt.JwtEncoder;
import org.springframework.security.oauth2.jwt.JwtEncoderParameters;
import org.springframework.security.oauth2.jwt.JwsHeader;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class JwtTokenService {
    private final JwtEncoder jwtEncoder;
    private final RSAKey jwtRsaJwk;
    @Value("${app.security.jwt.issuer}")
    private String issuer;
    @Value("${app.security.jwt.access-token-minutes}")
    private long tokenLifetimeMinutes;

    public AuthResponse createToken(UserAccount user) {
        if (tokenLifetimeMinutes < 1) {
            throw new IllegalStateException("JWT access token lifetime must be at least one minute.");
        }
        long tokenLifetimeSeconds = Math.multiplyExact(tokenLifetimeMinutes, 60L);
        Instant issuedAt = Instant.now();
        Instant expiresAt = issuedAt.plusSeconds(tokenLifetimeSeconds);

        JwtClaimsSet claims = JwtClaimsSet.builder()
                .issuer(issuer)
                .issuedAt(issuedAt)
                .expiresAt(expiresAt)
                .subject(user.getEmail())
                .claim("roles", List.of("ROLE_" + user.getRole().name()))
                .build();

        JwsHeader header = JwsHeader.with(SignatureAlgorithm.RS256).keyId(jwtRsaJwk.getKeyID()).build();
        String token = jwtEncoder.encode(JwtEncoderParameters.from(header, claims)).getTokenValue();

        return new AuthResponse(token, "Bearer", tokenLifetimeSeconds, user.getRole());
    }
}
