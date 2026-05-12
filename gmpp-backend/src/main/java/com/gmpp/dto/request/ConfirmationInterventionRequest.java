package com.gmpp.dto.request;

import com.gmpp.enums.EtatConstate;
import jakarta.validation.constraints.NotNull;
import lombok.Data;
import java.time.LocalDateTime;

@Data
public class ConfirmationInterventionRequest {
    @NotNull private LocalDateTime dateReelle;
    @NotNull private Integer dureeEffectiveMinutes;
    @NotNull private EtatConstate etatConstate;
    private String observations;
    private String signatureTechnicien;
}
