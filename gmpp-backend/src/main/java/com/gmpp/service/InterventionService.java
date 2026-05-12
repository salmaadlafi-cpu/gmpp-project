package com.gmpp.service;

import com.gmpp.dto.request.ConfirmationInterventionRequest;
import com.gmpp.dto.request.InterventionRequest;
import com.gmpp.dto.response.InterventionResponse;
import com.gmpp.dto.response.PageResponse;
import com.gmpp.entity.Intervention;
import com.gmpp.entity.Machine;
import com.gmpp.entity.PointMaintenance;
import com.gmpp.entity.Utilisateur;
import com.gmpp.enums.StatutIntervention;
import com.gmpp.exception.BusinessException;
import com.gmpp.exception.ResourceNotFoundException;
import com.gmpp.repository.InterventionRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.StandardCopyOption;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.Collections;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class InterventionService {

    private final InterventionRepository interventionRepo;
    private final MachineService machineService;
    private final PointMaintenanceService pointService;
    private final UtilisateurService utilisateurService;

    @Value("${file.upload-dir:uploads}")
    private String uploadDir;

    @Transactional
    public InterventionResponse creer(InterventionRequest request) {
        Machine machine = machineService.findById(request.getMachineId());
        PointMaintenance point = request.getPointMaintenanceId() != null
                ? pointService.findById(request.getPointMaintenanceId()) : null;
        Utilisateur technicien = request.getTechnicienId() != null
                ? utilisateurService.findById(request.getTechnicienId()) : null;

        Intervention intervention = Intervention.builder()
                .machine(machine)
                .pointMaintenance(point)
                .technicien(technicien)
                .datePlanifiee(request.getDatePlanifiee())
                .statut(StatutIntervention.PLANIFIEE)
                .build();

        return toResponse(interventionRepo.save(intervention));
    }

    public InterventionResponse getById(Long id) {
        return toResponse(findById(id));
    }

    public List<InterventionResponse> getAll() {
        return interventionRepo.findAll(Sort.by(Sort.Direction.DESC, "datePlanifiee")).stream()
                .map(this::toResponse).collect(Collectors.toList());
    }

    public PageResponse<InterventionResponse> getPage(int page, int size) {
        Page<Intervention> result = interventionRepo.findAll(
                PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "datePlanifiee")));
        return new PageResponse<>(
                result.getContent().stream().map(this::toResponse).collect(Collectors.toList()),
                result.getNumber(), result.getSize(), result.getTotalElements(),
                result.getTotalPages(), result.isLast()
        );
    }

    public List<InterventionResponse> getByMachine(Long machineId) {
        return interventionRepo.findByMachineId(machineId).stream()
                .map(this::toResponse).collect(Collectors.toList());
    }

    public List<InterventionResponse> getByTechnicien(Long techId) {
        return interventionRepo.findByTechnicienId(techId).stream()
                .map(this::toResponse).collect(Collectors.toList());
    }

    public List<InterventionResponse> getByStatut(StatutIntervention statut) {
        return interventionRepo.findByStatut(statut).stream()
                .map(this::toResponse).collect(Collectors.toList());
    }

    public List<InterventionResponse> getByPeriode(LocalDateTime debut, LocalDateTime fin) {
        return interventionRepo.findByPeriode(debut, fin).stream()
                .map(this::toResponse).collect(Collectors.toList());
    }

    public List<InterventionResponse> getEnRetard() {
        return interventionRepo.findInterventionsEnRetard(LocalDateTime.now()).stream()
                .map(this::toResponse).collect(Collectors.toList());
    }

    @Transactional
    public InterventionResponse modifier(Long id, InterventionRequest request) {
        Intervention intervention = findById(id);
        if (intervention.getStatut() == StatutIntervention.TERMINEE)
            throw new BusinessException("Impossible de modifier une intervention terminée");

        if (request.getMachineId() != null) intervention.setMachine(machineService.findById(request.getMachineId()));
        if (request.getPointMaintenanceId() != null) intervention.setPointMaintenance(pointService.findById(request.getPointMaintenanceId()));
        if (request.getTechnicienId() != null) intervention.setTechnicien(utilisateurService.findById(request.getTechnicienId()));
        if (request.getDatePlanifiee() != null) intervention.setDatePlanifiee(request.getDatePlanifiee());
        if (request.getStatut() != null) intervention.setStatut(request.getStatut());
        if (request.getObservations() != null) intervention.setObservations(request.getObservations());
        if (request.getEtatConstate() != null) intervention.setEtatConstate(request.getEtatConstate());

        return toResponse(interventionRepo.save(intervention));
    }

    @Transactional
    public InterventionResponse confirmer(Long id, ConfirmationInterventionRequest request) {
        Intervention intervention = findById(id);
        if (intervention.getStatut() == StatutIntervention.ANNULEE)
            throw new BusinessException("Impossible de confirmer une intervention annulée");

        intervention.setDateReelle(request.getDateReelle());
        intervention.setDureeEffectiveMinutes(request.getDureeEffectiveMinutes());
        intervention.setEtatConstate(request.getEtatConstate());
        intervention.setObservations(request.getObservations());
        intervention.setSignatureTechnicien(request.getSignatureTechnicien());
        intervention.setStatut(StatutIntervention.TERMINEE);

        Intervention saved = interventionRepo.save(intervention);

        // Mettre à jour la prochaine date d'intervention sur le point de maintenance
        if (saved.getPointMaintenance() != null) {
            pointService.mettreAJourProchainDate(
                    saved.getPointMaintenance().getId(),
                    saved.getDateReelle().toLocalDate()
            );
        }

        return toResponse(saved);
    }

    @Transactional
    public InterventionResponse demarrer(Long id) {
        Intervention intervention = findById(id);
        if (intervention.getStatut() != StatutIntervention.PLANIFIEE)
            throw new BusinessException("L'intervention n'est pas dans l'état PLANIFIÉE");
        intervention.setStatut(StatutIntervention.EN_COURS);
        return toResponse(interventionRepo.save(intervention));
    }

    @Transactional
    public InterventionResponse annuler(Long id, String justification) {
        Intervention intervention = findById(id);
        if (intervention.getStatut() == StatutIntervention.TERMINEE)
            throw new BusinessException("Impossible d'annuler une intervention terminée");
        intervention.setStatut(StatutIntervention.ANNULEE);
        intervention.setJustificationAnnulation(justification);
        return toResponse(interventionRepo.save(intervention));
    }

    @Transactional
    public InterventionResponse validerResponsable(Long id, String responsableNom) {
        Intervention intervention = findById(id);
        if (intervention.getStatut() != StatutIntervention.TERMINEE)
            throw new BusinessException("L'intervention doit être terminée pour être validée");
        intervention.setValidationResponsable(responsableNom);
        return toResponse(interventionRepo.save(intervention));
    }

    @Transactional
    public void supprimer(Long id) {
        Intervention i = findById(id);
        if (i.getStatut() == StatutIntervention.TERMINEE)
            throw new BusinessException("Impossible de supprimer une intervention terminée");
        interventionRepo.delete(i);
    }

    /**
     * Sauvegarde les images uploadées dans uploads/interventions/{id}/
     * et stocke les chemins dans cheminDocument (séparés par virgules).
     */
    @Transactional
    public InterventionResponse uploadImages(Long id, List<MultipartFile> images) {
        Intervention intervention = findById(id);
        if (images == null || images.isEmpty())
            throw new BusinessException("Aucune image fournie");
        if (images.size() > 5)
            throw new BusinessException("Maximum 5 images par intervention");

        Path interventionDir = Path.of(uploadDir).toAbsolutePath().normalize()
                .resolve("interventions")
                .resolve(String.valueOf(id))
                .normalize();

        try {
            Files.createDirectories(interventionDir);
        } catch (IOException e) {
            log.error("Impossible de creer le dossier d'upload {}", interventionDir, e);
            throw new BusinessException("Dossier d'upload indisponible");
        }

        List<String> paths = new ArrayList<>();
        // Conserver les chemins existants
        if (intervention.getCheminDocument() != null && !intervention.getCheminDocument().isBlank()) {
            for (String p : intervention.getCheminDocument().split(",")) {
                if (!p.isBlank()) paths.add(p.trim());
            }
        }

        for (MultipartFile image : images) {
            if (image == null || image.isEmpty()) {
                throw new BusinessException("Une image selectionnee est vide");
            }
            String contentType = image.getContentType();
            if (contentType == null || !List.of("image/jpeg", "image/png", "image/webp").contains(contentType)) {
                throw new BusinessException("Format image non supporte : JPG, PNG ou WEBP uniquement");
            }

            String orig = StringUtils.cleanPath(image.getOriginalFilename() != null ? image.getOriginalFilename() : "image.jpg");
            String ext = extensionFor(contentType, orig);
            String filename = UUID.randomUUID() + ext;
            Path dest = interventionDir.resolve(filename).normalize();
            try {
                Files.copy(image.getInputStream(), dest, StandardCopyOption.REPLACE_EXISTING);
                paths.add("interventions/" + id + "/" + filename);
                log.info("Image uploadee pour intervention {} : {}", id, dest);
            } catch (IOException e) {
                log.error("Erreur upload image intervention {} fichier {}", id, orig, e);
                throw new BusinessException("Erreur lors de la sauvegarde de l'image : " + orig);
            }
        }

        intervention.setCheminDocument(String.join(",", paths));
        return toResponse(interventionRepo.save(intervention));
    }

    /**
     * Retourne les URLs relatives des images de l'intervention.
     */
    public List<String> getImageUrls(Long id) {
        Intervention intervention = findById(id);
        if (intervention.getCheminDocument() == null || intervention.getCheminDocument().isBlank())
            return Collections.emptyList();
        return Arrays.stream(intervention.getCheminDocument().split(","))
                .filter(p -> !p.isBlank())
                .map(p -> "/uploads/" + p.trim())
                .collect(Collectors.toList());
    }

    private String extensionFor(String contentType, String originalName) {
        if ("image/png".equals(contentType)) return ".png";
        if ("image/webp".equals(contentType)) return ".webp";
        if ("image/jpeg".equals(contentType)) return ".jpg";
        String ext = originalName.contains(".") ? originalName.substring(originalName.lastIndexOf('.')).toLowerCase() : ".jpg";
        return List.of(".jpg", ".jpeg", ".png", ".webp").contains(ext) ? ext : ".jpg";
    }

    public Intervention findById(Long id) {
        return interventionRepo.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Intervention", id));
    }

    private InterventionResponse toResponse(Intervention i) {
        InterventionResponse r = new InterventionResponse();
        r.setId(i.getId());
        r.setMachineId(i.getMachine().getId());
        r.setMachineNom(i.getMachine().getNom());
        if (i.getPointMaintenance() != null) {
            r.setPointMaintenanceId(i.getPointMaintenance().getId());
            r.setTypeOperation(i.getPointMaintenance().getTypeOperation().name());
        }
        if (i.getTechnicien() != null) {
            r.setTechnicienId(i.getTechnicien().getId());
            r.setTechnicienNom(i.getTechnicien().getNomComplet());
        }
        r.setDatePlanifiee(i.getDatePlanifiee());
        r.setDateReelle(i.getDateReelle());
        r.setDureeEffectiveMinutes(i.getDureeEffectiveMinutes());
        r.setStatut(i.getStatut());
        r.setObservations(i.getObservations());
        r.setEtatConstate(i.getEtatConstate());
        r.setCheminDocument(i.getCheminDocument());
        r.setSignatureTechnicien(i.getSignatureTechnicien());
        r.setValidationResponsable(i.getValidationResponsable());
        r.setCreatedAt(i.getCreatedAt());
        r.setUpdatedAt(i.getUpdatedAt());
        return r;
    }
}
