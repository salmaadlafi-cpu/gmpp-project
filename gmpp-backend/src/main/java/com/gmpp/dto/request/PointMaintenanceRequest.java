package com.gmpp.dto.request;

import com.gmpp.enums.FrequenceIntervention;
import com.gmpp.enums.TypeOperation;
import jakarta.validation.constraints.NotNull;
import lombok.Data;
import java.time.LocalDate;

@Data
public class PointMaintenanceRequest {
    @NotNull private Long machineId;
    @NotNull private TypeOperation typeOperation;
    private String description;
    private String localisationSurMachine;
    private String typeConsommable;
    private String referenceConsommable;
    private Double quantiteNecessaire;
    private String uniteQuantite;
    @NotNull private FrequenceIntervention frequence;
    private Integer intervalleHeures;
    private LocalDate prochaineDateIntervention;
}
