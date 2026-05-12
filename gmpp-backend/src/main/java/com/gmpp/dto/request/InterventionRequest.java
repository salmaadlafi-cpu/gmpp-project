package com.gmpp.dto.request;

import com.gmpp.enums.EtatConstate;
import com.gmpp.enums.StatutIntervention;
import jakarta.validation.constraints.NotNull;
import lombok.Data;
import java.time.LocalDateTime;

@Data
public class InterventionRequest {
    @NotNull private Long machineId;
    private Long pointMaintenanceId;
    private Long technicienId;
    @NotNull private LocalDateTime datePlanifiee;
    private LocalDateTime dateReelle;
    private Integer dureeEffectiveMinutes;
    private StatutIntervention statut;
    private String observations;
    private EtatConstate etatConstate;
    private String justificationAnnulation;
}
