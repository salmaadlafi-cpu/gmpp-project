package com.gmpp.controller;

import com.gmpp.dto.request.ConfirmationInterventionRequest;
import com.gmpp.dto.request.InterventionRequest;
import com.gmpp.dto.response.InterventionResponse;
import com.gmpp.dto.response.PageResponse;
import com.gmpp.enums.StatutIntervention;
import com.gmpp.service.InterventionService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/interventions")
@RequiredArgsConstructor
@Tag(name = "Interventions", description = "Gestion des interventions de maintenance")
public class InterventionController {

    private final InterventionService interventionService;

    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN','RESPONSABLE_MAINTENANCE','CHEF_EQUIPE')")
    @Operation(summary = "Créer une intervention")
    public ResponseEntity<InterventionResponse> creer(@Valid @RequestBody InterventionRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(interventionService.creer(request));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Obtenir une intervention par ID")
    public ResponseEntity<InterventionResponse> getById(@PathVariable Long id) {
        return ResponseEntity.ok(interventionService.getById(id));
    }

    @GetMapping
    @Operation(summary = "Lister toutes les interventions")
    public ResponseEntity<List<InterventionResponse>> getAll() {
        return ResponseEntity.ok(interventionService.getAll());
    }

    @GetMapping("/page")
    @Operation(summary = "Lister les interventions avec pagination")
    public ResponseEntity<PageResponse<InterventionResponse>> getPage(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        return ResponseEntity.ok(interventionService.getPage(page, size));
    }

    @GetMapping("/machine/{machineId}")
    @Operation(summary = "Interventions d'une machine")
    public ResponseEntity<List<InterventionResponse>> getByMachine(@PathVariable Long machineId) {
        return ResponseEntity.ok(interventionService.getByMachine(machineId));
    }

    @GetMapping("/technicien/{techId}")
    @Operation(summary = "Interventions d'un technicien")
    public ResponseEntity<List<InterventionResponse>> getByTechnicien(@PathVariable Long techId) {
        return ResponseEntity.ok(interventionService.getByTechnicien(techId));
    }

    @GetMapping("/statut/{statut}")
    @Operation(summary = "Filtrer par statut")
    public ResponseEntity<List<InterventionResponse>> getByStatut(@PathVariable StatutIntervention statut) {
        return ResponseEntity.ok(interventionService.getByStatut(statut));
    }

    @GetMapping("/periode")
    @Operation(summary = "Interventions sur une période")
    public ResponseEntity<List<InterventionResponse>> getByPeriode(
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime debut,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime fin) {
        return ResponseEntity.ok(interventionService.getByPeriode(debut, fin));
    }

    @GetMapping("/en-retard")
    @Operation(summary = "Interventions en retard")
    public ResponseEntity<List<InterventionResponse>> getEnRetard() {
        return ResponseEntity.ok(interventionService.getEnRetard());
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN','RESPONSABLE_MAINTENANCE','CHEF_EQUIPE')")
    @Operation(summary = "Modifier une intervention")
    public ResponseEntity<InterventionResponse> modifier(
            @PathVariable Long id, @Valid @RequestBody InterventionRequest request) {
        return ResponseEntity.ok(interventionService.modifier(id, request));
    }

    @PostMapping("/{id}/demarrer")
    @PreAuthorize("hasAnyRole('ADMIN','RESPONSABLE_MAINTENANCE','CHEF_EQUIPE','TECHNICIEN')")
    @Operation(summary = "Démarrer une intervention")
    public ResponseEntity<InterventionResponse> demarrer(@PathVariable Long id) {
        return ResponseEntity.ok(interventionService.demarrer(id));
    }

    @PostMapping("/{id}/confirmer")
    @PreAuthorize("hasAnyRole('ADMIN','RESPONSABLE_MAINTENANCE','CHEF_EQUIPE','TECHNICIEN')")
    @Operation(summary = "Confirmer/terminer une intervention")
    public ResponseEntity<InterventionResponse> confirmer(
            @PathVariable Long id,
            @Valid @RequestBody ConfirmationInterventionRequest request) {
        return ResponseEntity.ok(interventionService.confirmer(id, request));
    }

    @PostMapping("/{id}/annuler")
    @PreAuthorize("hasAnyRole('ADMIN','RESPONSABLE_MAINTENANCE','CHEF_EQUIPE')")
    @Operation(summary = "Annuler une intervention")
    public ResponseEntity<InterventionResponse> annuler(
            @PathVariable Long id,
            @RequestBody Map<String, String> body) {
        return ResponseEntity.ok(interventionService.annuler(id, body.get("justification")));
    }

    @PostMapping("/{id}/valider")
    @PreAuthorize("hasAnyRole('ADMIN','RESPONSABLE_MAINTENANCE')")
    @Operation(summary = "Valider une intervention (responsable)")
    public ResponseEntity<InterventionResponse> valider(
            @PathVariable Long id,
            @RequestBody Map<String, String> body) {
        return ResponseEntity.ok(interventionService.validerResponsable(id, body.get("responsable")));
    }

    /**
     * Upload d'images/photos pour une intervention.
     * Accepte multipart/form-data avec champ "images" (1 à 5 fichiers JPG/PNG/WEBP).
     * Les fichiers sont stockés dans uploads/interventions/{id}/ et les chemins
     * sont sauvegardés en base dans le champ cheminDocument (CSV des chemins).
     */
    @PostMapping(value = "/{id}/images", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @PreAuthorize("hasAnyRole('ADMIN','RESPONSABLE_MAINTENANCE','CHEF_EQUIPE','TECHNICIEN')")
    @Operation(summary = "Uploader des images pour une intervention")
    public ResponseEntity<InterventionResponse> uploadImages(
            @PathVariable Long id,
            @RequestParam("images") List<MultipartFile> images) {
        return ResponseEntity.ok(interventionService.uploadImages(id, images));
    }

    /**
     * Récupère la liste des URLs des images associées à l'intervention.
     */
    @GetMapping("/{id}/images")
    @Operation(summary = "Lister les images d'une intervention")
    public ResponseEntity<List<String>> getImages(@PathVariable Long id) {
        return ResponseEntity.ok(interventionService.getImageUrls(id));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN','RESPONSABLE_MAINTENANCE')")
    @Operation(summary = "Supprimer une intervention")
    public ResponseEntity<Void> supprimer(@PathVariable Long id) {
        interventionService.supprimer(id);
        return ResponseEntity.noContent().build();
    }
}
