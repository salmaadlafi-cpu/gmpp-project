package com.gmpp.service;

import com.gmpp.dto.request.UtilisateurRequest;
import com.gmpp.dto.response.UtilisateurResponse;
import com.gmpp.entity.Utilisateur;
import com.gmpp.enums.RoleUtilisateur;
import com.gmpp.exception.BusinessException;
import com.gmpp.exception.ResourceNotFoundException;
import com.gmpp.repository.UtilisateurRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class UtilisateurService {

    private final UtilisateurRepository utilisateurRepo;
    private final PasswordEncoder passwordEncoder;

    public UtilisateurResponse getById(Long id) {
        return toResponse(findById(id));
    }

    public List<UtilisateurResponse> getAll() {
        return utilisateurRepo.findAll().stream()
                .map(this::toResponse).collect(Collectors.toList());
    }

    public List<UtilisateurResponse> getByRole(RoleUtilisateur role) {
        return utilisateurRepo.findByRole(role).stream()
                .map(this::toResponse).collect(Collectors.toList());
    }

    public List<UtilisateurResponse> getTechniciens() {
        return utilisateurRepo.findByRole(RoleUtilisateur.TECHNICIEN).stream()
                .filter(u -> u.getActif())
                .map(this::toResponse).collect(Collectors.toList());
    }

    @Transactional
    public UtilisateurResponse modifier(Long id, UtilisateurRequest request) {
        Utilisateur utilisateur = findById(id);

        if (!utilisateur.getEmail().equals(request.getEmail()) && utilisateurRepo.existsByEmail(request.getEmail()))
            throw new BusinessException("Email déjà utilisé");
        if (!utilisateur.getMatricule().equals(request.getMatricule()) && utilisateurRepo.existsByMatricule(request.getMatricule()))
            throw new BusinessException("Matricule déjà utilisé");

        utilisateur.setNomComplet(request.getNomComplet());
        utilisateur.setMatricule(request.getMatricule());
        utilisateur.setEmail(request.getEmail());
        if (request.getMotDePasse() != null && !request.getMotDePasse().isBlank())
            utilisateur.setMotDePasse(passwordEncoder.encode(request.getMotDePasse()));
        if (request.getRole() != null) utilisateur.setRole(request.getRole());
        if (request.getSpecialites() != null) utilisateur.setSpecialites(request.getSpecialites());
        if (request.getCertifications() != null) utilisateur.setCertifications(request.getCertifications());
        if (request.getActif() != null) utilisateur.setActif(request.getActif());

        return toResponse(utilisateurRepo.save(utilisateur));
    }

    @Transactional
    public UtilisateurResponse toggleActif(Long id) {
        Utilisateur utilisateur = findById(id);
        utilisateur.setActif(!utilisateur.getActif());
        return toResponse(utilisateurRepo.save(utilisateur));
    }

    @Transactional
    public void supprimer(Long id) {
        Utilisateur utilisateur = findById(id);
        if (!utilisateur.getInterventions().isEmpty())
            throw new BusinessException("Impossible de supprimer : l'utilisateur a des interventions associées");
        utilisateurRepo.delete(utilisateur);
    }

    public Utilisateur findById(Long id) {
        return utilisateurRepo.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Utilisateur", id));
    }

    private UtilisateurResponse toResponse(Utilisateur u) {
        UtilisateurResponse r = new UtilisateurResponse();
        r.setId(u.getId());
        r.setNomComplet(u.getNomComplet());
        r.setMatricule(u.getMatricule());
        r.setEmail(u.getEmail());
        r.setRole(u.getRole());
        r.setSpecialites(u.getSpecialites());
        r.setCertifications(u.getCertifications());
        r.setActif(u.getActif());
        r.setNbInterventions(u.getInterventions() != null ? u.getInterventions().size() : 0);
        r.setCreatedAt(u.getCreatedAt());
        return r;
    }
}
