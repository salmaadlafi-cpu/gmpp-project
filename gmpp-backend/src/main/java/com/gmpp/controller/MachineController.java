package com.gmpp.controller;

import com.gmpp.dto.request.MachineRequest;
import com.gmpp.dto.response.MachineResponse;
import com.gmpp.dto.response.PageResponse;
import com.gmpp.enums.StatutMachine;
import com.gmpp.service.MachineService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/machines")
@RequiredArgsConstructor
@Tag(name = "Machines", description = "Gestion du parc machines")
public class MachineController {

    private final MachineService machineService;

    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN','RESPONSABLE_MAINTENANCE')")
    @Operation(summary = "Ajouter une machine")
    public ResponseEntity<MachineResponse> creer(@Valid @RequestBody MachineRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(machineService.creer(request));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Obtenir une machine par ID")
    public ResponseEntity<MachineResponse> getById(@PathVariable Long id) {
        return ResponseEntity.ok(machineService.getById(id));
    }

    @GetMapping
    @Operation(summary = "Lister toutes les machines")
    public ResponseEntity<List<MachineResponse>> getAll() {
        return ResponseEntity.ok(machineService.getAll());
    }

    @GetMapping("/page")
    @Operation(summary = "Lister les machines avec pagination")
    public ResponseEntity<PageResponse<MachineResponse>> getPage(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(required = false) String search) {
        return ResponseEntity.ok(machineService.getPage(page, size, search));
    }

    @GetMapping("/statut/{statut}")
    @Operation(summary = "Filtrer les machines par statut")
    public ResponseEntity<List<MachineResponse>> getByStatut(@PathVariable StatutMachine statut) {
        return ResponseEntity.ok(machineService.getByStatut(statut));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN','RESPONSABLE_MAINTENANCE')")
    @Operation(summary = "Modifier une machine")
    public ResponseEntity<MachineResponse> modifier(@PathVariable Long id, @Valid @RequestBody MachineRequest request) {
        return ResponseEntity.ok(machineService.modifier(id, request));
    }

    @PatchMapping("/{id}/statut")
    @PreAuthorize("hasAnyRole('ADMIN','RESPONSABLE_MAINTENANCE','CHEF_EQUIPE')")
    @Operation(summary = "Changer le statut d'une machine")
    public ResponseEntity<MachineResponse> changerStatut(
            @PathVariable Long id, @RequestParam StatutMachine statut) {
        return ResponseEntity.ok(machineService.changerStatut(id, statut));
    }

    @PatchMapping("/{id}/compteur")
    @PreAuthorize("hasAnyRole('ADMIN','RESPONSABLE_MAINTENANCE','CHEF_EQUIPE','TECHNICIEN')")
    @Operation(summary = "Mettre à jour le compteur horaire")
    public ResponseEntity<MachineResponse> mettreAJourCompteur(
            @PathVariable Long id, @RequestBody Map<String, Double> body) {
        return ResponseEntity.ok(machineService.mettreAJourCompteur(id, body.get("heures")));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Supprimer une machine")
    public ResponseEntity<Void> supprimer(@PathVariable Long id) {
        machineService.supprimer(id);
        return ResponseEntity.noContent().build();
    }
}
