package com.ansaritech.parcelx_spring_boot_backend.security.jwt;

import com.nimbusds.jose.jwk.RSAKey;
import java.util.List;
import java.util.Map;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequiredArgsConstructor
public class JwksController {
    private final RSAKey jwtRsaJwk;

    @GetMapping("/.well-known/jwks.json")
    public Map<String, Object> publicKeys() {
        return Map.of("keys", List.of(jwtRsaJwk.toPublicJWK().toJSONObject()));
    }
}
