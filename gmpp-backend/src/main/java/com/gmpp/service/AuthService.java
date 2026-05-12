package com.gmpp.service;

import com.gmpp.dto.request.LoginRequest;
import com.gmpp.dto.request.UtilisateurRequest;
import com.gmpp.dto.response.AuthResponse;
import com.gmpp.entity.RefreshToken;
import com.gmpp.entity.Utilisateur;
import com.gmpp.exception.BusinessException;
import com.gmpp.repository.RefreshTokenRepository;
import com.gmpp.repository.UtilisateurRepository;
import com.gmpp.security.JwtService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.HashSet;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@Slf4j
public class AuthService {

    private final UtilisateurRepository utilisateurRepo;
    private final RefreshTokenRepository refreshTokenRepo;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final AuthenticationManager authManager;

    @Value("${jwt.refresh-expiration}")
    private long refreshExpiration;

    @Transactional
    public AuthResponse register(UtilisateurRequest request) {
        if (utilisateurRepo.existsByEmail(request.getEmail())) {
            throw new BusinessException("Email deja utilise : " + request.getEmail());
        }
        if (utilisateurRepo.existsByMatricule(request.getMatricule())) {
            throw new BusinessException("Matricule deja utilise : " + request.getMatricule());
        }
        if (request.getMotDePasse() == null || request.getMotDePasse().isBlank()) {
            throw new BusinessException("Mot de passe obligatoire");
        }

        Utilisateur utilisateur = Utilisateur.builder()
                .nomComplet(request.getNomComplet())
                .matricule(request.getMatricule())
                .email(request.getEmail())
                .motDePasse(passwordEncoder.encode(request.getMotDePasse()))
                .role(request.getRole())
                .specialites(request.getSpecialites() != null ? request.getSpecialites() : new HashSet<>())
                .certifications(request.getCertifications() != null ? request.getCertifications() : new java.util.ArrayList<>())
                .actif(true)
                .build();

        utilisateurRepo.save(utilisateur);
        log.info("Nouvel utilisateur enregistre : {} ({})", utilisateur.getEmail(), utilisateur.getRole());
        return buildAuthResponse(utilisateur);
    }

    @Transactional
    public AuthResponse login(LoginRequest request) {
        authManager.authenticate(
                new UsernamePasswordAuthenticationToken(request.getEmail(), request.getMotDePasse())
        );
        Utilisateur utilisateur = utilisateurRepo.findByEmail(request.getEmail())
                .orElseThrow(() -> new BusinessException("Utilisateur introuvable"));
        if (!Boolean.TRUE.equals(utilisateur.getActif())) {
            throw new BusinessException("Compte utilisateur desactive");
        }
        log.info("Connexion reussie : {} ({})", utilisateur.getEmail(), utilisateur.getRole());
        return buildAuthResponse(utilisateur);
    }

    @Transactional
    public AuthResponse refreshToken(String refreshTokenStr) {
        if (refreshTokenStr == null || refreshTokenStr.isBlank()) {
            throw new BusinessException("Refresh token manquant");
        }

        RefreshToken refreshToken = refreshTokenRepo.findByToken(refreshTokenStr)
                .orElseThrow(() -> new BusinessException("Refresh token invalide"));

        if (refreshToken.getExpiryDate().isBefore(Instant.now())) {
            refreshTokenRepo.delete(refreshToken);
            throw new BusinessException("Refresh token expire. Veuillez vous reconnecter.");
        }

        Utilisateur utilisateur = refreshToken.getUtilisateur();
        String newAccessToken = jwtService.generateToken(utilisateur);
        log.debug("Access token renouvelle pour {}", utilisateur.getEmail());

        return AuthResponse.builder()
                .accessToken(newAccessToken)
                .refreshToken(refreshTokenStr)
                .userId(utilisateur.getId())
                .nomComplet(utilisateur.getNomComplet())
                .email(utilisateur.getEmail())
                .role(utilisateur.getRole())
                .build();
    }

    @Transactional
    public void logout(String email) {
        utilisateurRepo.findByEmail(email).ifPresent(refreshTokenRepo::deleteByUtilisateur);
        log.info("Deconnexion : {}", email);
    }

    private AuthResponse buildAuthResponse(Utilisateur utilisateur) {
        String accessToken = jwtService.generateToken(utilisateur);
        String refreshTokenStr = createRefreshToken(utilisateur);
        return AuthResponse.builder()
                .accessToken(accessToken)
                .refreshToken(refreshTokenStr)
                .userId(utilisateur.getId())
                .nomComplet(utilisateur.getNomComplet())
                .email(utilisateur.getEmail())
                .role(utilisateur.getRole())
                .build();
    }

    private String createRefreshToken(Utilisateur utilisateur) {
        RefreshToken token = refreshTokenRepo.findByUtilisateur(utilisateur)
                .orElseGet(() -> RefreshToken.builder()
                        .utilisateur(utilisateur)
                        .build());

        token.setToken(UUID.randomUUID().toString());
        token.setExpiryDate(Instant.now().plusMillis(refreshExpiration));

        return refreshTokenRepo.saveAndFlush(token).getToken();
    }
}
