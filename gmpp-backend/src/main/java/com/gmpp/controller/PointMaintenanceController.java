package com.gmpp.controller;

import com.gmpp.dto.request.PointMaintenanceRequest;
import com.gmpp.dto.response.PointMaintenanceResponse;
import com.gmpp.service.PointMaintenanceService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/points-maintenance")
@RequiredArgsConstructor
@Tag(name = "Points de Maintenance", description = "Gestion des points de maintenance des machines")
public class PointMaintenanceController {

    private final PointMaintenanceService pointService;

    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN','RESPONSABLE_MAINTENANCE')")
    @Operation(summary = "Créer un point de maintenance")
    public ResponseEntity<PointMaintenanceResponse> creer(@Valid @RequestBody PointMaintenanceRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(pointService.creer(request));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Obtenir un point de maintenance par ID")
    public ResponseEntity<PointMaintenanceResponse> getById(@PathVariable Long id) {
        return ResponseEntity.ok(pointService.getById(id));
    }

    @GetMapping
    @Operation(summary = "Lister tous les points de maintenance")
    public ResponseEntity<List<PointMaintenanceResponse>> getAll() {
        return ResponseEntity.ok(pointService.getAll());
    }

    @GetMapping("/machine/{machineId}")
    @Operation(summary = "Lister les points de maintenance d'une machine")
    public ResponseEntity<List<PointMaintenanceResponse>> getByMachine(@PathVariable Long machineId) {
        return ResponseEntity.ok(pointService.getByMachine(machineId));
    }

    @GetMapping("/en-retard")
    @Operation(summary = "Lister les points de maintenance en retard")
    public ResponseEntity<List<PointMaintenanceResponse>> getEnRetard() {
        return ResponseEntity.ok(pointService.getPointsEnRetard());
    }

    @GetMapping("/a-venir")
    @Operation(summary = "Lister les points à intervenir dans les N prochains jours")
    public ResponseEntity<List<PointMaintenanceResponse>> getAVenir(
            @RequestParam(defaultValue = "7") int jours) {
        return ResponseEntity.ok(pointService.getPointsAVenir(jours));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN','RESPONSABLE_MAINTENANCE')")
    @Operation(summary = "Modifier un point de maintenance")
    public ResponseEntity<PointMaintenanceResponse> modifier(
            @PathVariable Long id, @Valid @RequestBody PointMaintenanceRequest request) {
        return ResponseEntity.ok(pointService.modifier(id, request));
    }

    @PatchMapping("/{id}/toggle")
    @PreAuthorize("hasAnyRole('ADMIN','RESPONSABLE_MAINTENANCE')")
    @Operation(summary = "Activer/désactiver un point de maintenance")
    public ResponseEntity<PointMaintenanceResponse> toggleActif(@PathVariable Long id) {
        return ResponseEntity.ok(pointService.toggleActif(id));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN','RESPONSABLE_MAINTENANCE')")
    @Operation(summary = "Supprimer un point de maintenance")
    public ResponseEntity<Void> supprimer(@PathVariable Long id) {
        pointService.supprimer(id);
        return ResponseEntity.noContent().build();
    }
}
