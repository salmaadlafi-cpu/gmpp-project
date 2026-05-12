package com.gmpp.dto.response;

import com.gmpp.enums.RoleUtilisateur;
import com.gmpp.enums.Specialite;
import lombok.Data;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Set;

@Data
public class UtilisateurResponse {
    private Long id;
    private String nomComplet;
    private String matricule;
    private String email;
    private RoleUtilisateur role;
    private Set<Specialite> specialites;
    private List<String> certifications;
    private Boolean actif;
    private int nbInterventions;
    private LocalDateTime createdAt;
}
