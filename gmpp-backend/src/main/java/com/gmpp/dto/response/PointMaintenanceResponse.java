package com.gmpp.dto.response;

import com.gmpp.enums.FrequenceIntervention;
import com.gmpp.enums.TypeOperation;
import lombok.Data;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
public class PointMaintenanceResponse {
    private Long id;
    private Long machineId;
    private String machineNom;
    private TypeOperation typeOperation;
    private String description;
    private String localisationSurMachine;
    private String typeConsommable;
    private String referenceConsommable;
    private Double quantiteNecessaire;
    private String uniteQuantite;
    private FrequenceIntervention frequence;
    private Integer intervalleHeures;
    private LocalDate prochaineDateIntervention;
    private Boolean actif;
    private LocalDateTime createdAt;
}
