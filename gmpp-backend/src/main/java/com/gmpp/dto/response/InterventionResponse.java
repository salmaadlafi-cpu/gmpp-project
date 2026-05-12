package com.gmpp.dto.response;

import com.gmpp.enums.EtatConstate;
import com.gmpp.enums.StatutIntervention;
import lombok.Data;
import java.time.LocalDateTime;

@Data
public class InterventionResponse {
    private Long id;
    private Long machineId;
    private String machineNom;
    private Long pointMaintenanceId;
    private String typeOperation;
    private Long technicienId;
    private String technicienNom;
    private LocalDateTime datePlanifiee;
    private LocalDateTime dateReelle;
    private Integer dureeEffectiveMinutes;
    private StatutIntervention statut;
    private String observations;
    private EtatConstate etatConstate;
    private String cheminDocument;
    private String signatureTechnicien;
    private String validationResponsable;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
