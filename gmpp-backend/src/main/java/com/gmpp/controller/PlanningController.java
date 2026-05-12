package com.gmpp.controller;

import com.gmpp.service.PlanningService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/planning")
@RequiredArgsConstructor
@Tag(name = "Planning", description = "Gestion et génération automatique des plannings de maintenance")
public class PlanningController {

    private final PlanningService planningService;

    @PostMapping("/generer")
    @PreAuthorize("hasAnyRole('ADMIN','RESPONSABLE_MAINTENANCE')")
    @Operation(summary = "Générer les interventions planifiées pour les N prochains jours")
    public ResponseEntity<Map<String, Object>> generer(
            @RequestParam(defaultValue = "30") int jours) {
        int count = planningService.genererPourPeriode(jours);
        return ResponseEntity.ok(Map.of(
                "message", count + " interventions générées pour les " + jours + " prochains jours",
                "count", count
        ));
    }

    @PostMapping("/detecter-retards")
    @PreAuthorize("hasAnyRole('ADMIN','RESPONSABLE_MAINTENANCE','CHEF_EQUIPE')")
    @Operation(summary = "Détecter et marquer les interventions en retard")
    public ResponseEntity<Map<String, String>> detecterRetards() {
        planningService.detecterInterventionsEnRetard();
        return ResponseEntity.ok(Map.of("message", "Détection des retards effectuée"));
    }
}
