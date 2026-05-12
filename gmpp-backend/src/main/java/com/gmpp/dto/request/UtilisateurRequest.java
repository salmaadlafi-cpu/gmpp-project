package com.gmpp.dto.request;

import com.gmpp.enums.RoleUtilisateur;
import com.gmpp.enums.Specialite;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;
import java.util.List;
import java.util.Set;

@Data
public class UtilisateurRequest {
    @NotBlank private String nomComplet;
    @NotBlank private String matricule;
    @NotBlank @Email private String email;
    private String motDePasse;
    @NotNull private RoleUtilisateur role;
    private Set<Specialite> specialites;
    private List<String> certifications;
    private Boolean actif;
}
