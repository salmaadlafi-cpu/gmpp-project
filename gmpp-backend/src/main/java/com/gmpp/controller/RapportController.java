package com.gmpp.controller;

import com.gmpp.dto.response.DashboardResponse;
import com.gmpp.service.RapportService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/rapports")
@RequiredArgsConstructor
@Tag(name = "Rapports & Statistiques", description = "Tableau de bord et indicateurs KPI")
public class RapportController {

    private final RapportService rapportService;

    @GetMapping("/dashboard")
    @Operation(summary = "Obtenir le tableau de bord (KPI globaux)")
    public ResponseEntity<DashboardResponse> getDashboard() {
        return ResponseEntity.ok(rapportService.getDashboard());
    }

    @GetMapping("/interventions-par-mois")
    @Operation(summary = "Interventions terminées par mois (6 derniers mois)")
    public ResponseEntity<Map<String, Long>> getInterventionsParMois() {
        return ResponseEntity.ok(rapportService.getInterventionsParMois());
    }

    @GetMapping("/machine/{machineId}/stats")
    @Operation(summary = "Statistiques d'une machine spécifique")
    public ResponseEntity<Map<String, Object>> getStatsMachine(@PathVariable Long machineId) {
        return ResponseEntity.ok(rapportService.getStatsMachine(machineId));
    }
}
