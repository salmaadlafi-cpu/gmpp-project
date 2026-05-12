package com.gmpp.service;

import com.gmpp.dto.request.PointMaintenanceRequest;
import com.gmpp.dto.response.PointMaintenanceResponse;
import com.gmpp.entity.Machine;
import com.gmpp.entity.PointMaintenance;
import com.gmpp.enums.FrequenceIntervention;
import com.gmpp.exception.ResourceNotFoundException;
import com.gmpp.repository.PointMaintenanceRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class PointMaintenanceService {

    private final PointMaintenanceRepository pointRepo;
    private final MachineService machineService;

    @Transactional
    public PointMaintenanceResponse creer(PointMaintenanceRequest request) {
        Machine machine = machineService.findById(request.getMachineId());
        LocalDate prochaine = request.getProchaineDateIntervention() != null
                ? request.getProchaineDateIntervention()
                : calculerProchaineDate(LocalDate.now(), request.getFrequence(), request.getIntervalleHeures());

        PointMaintenance point = PointMaintenance.builder()
                .machine(machine)
                .typeOperation(request.getTypeOperation())
                .description(request.getDescription())
                .localisationSurMachine(request.getLocalisationSurMachine())
                .typeConsommable(request.getTypeConsommable())
                .referenceConsommable(request.getReferenceConsommable())
                .quantiteNecessaire(request.getQuantiteNecessaire())
                .uniteQuantite(request.getUniteQuantite())
                .frequence(request.getFrequence())
                .intervalleHeures(request.getIntervalleHeures())
                .prochaineDateIntervention(prochaine)
                .actif(true)
                .build();

        return toResponse(pointRepo.save(point));
    }

    public PointMaintenanceResponse getById(Long id) {
        return toResponse(findById(id));
    }

    public List<PointMaintenanceResponse> getByMachine(Long machineId) {
        return pointRepo.findByMachineId(machineId).stream()
                .map(this::toResponse).collect(Collectors.toList());
    }

    public List<PointMaintenanceResponse> getAll() {
        return pointRepo.findAll().stream().map(this::toResponse).collect(Collectors.toList());
    }

    public List<PointMaintenanceResponse> getPointsEnRetard() {
        return pointRepo.findPointsEnRetard().stream()
                .map(this::toResponse).collect(Collectors.toList());
    }

    public List<PointMaintenanceResponse> getPointsAVenir(int jours) {
        return pointRepo.findPointsAVenir(LocalDate.now().plusDays(jours)).stream()
                .map(this::toResponse).collect(Collectors.toList());
    }

    @Transactional
    public PointMaintenanceResponse modifier(Long id, PointMaintenanceRequest request) {
        PointMaintenance point = findById(id);
        if (request.getMachineId() != null)
            point.setMachine(machineService.findById(request.getMachineId()));
        if (request.getTypeOperation() != null) point.setTypeOperation(request.getTypeOperation());
        if (request.getDescription() != null) point.setDescription(request.getDescription());
        if (request.getLocalisationSurMachine() != null) point.setLocalisationSurMachine(request.getLocalisationSurMachine());
        if (request.getTypeConsommable() != null) point.setTypeConsommable(request.getTypeConsommable());
        if (request.getReferenceConsommable() != null) point.setReferenceConsommable(request.getReferenceConsommable());
        if (request.getQuantiteNecessaire() != null) point.setQuantiteNecessaire(request.getQuantiteNecessaire());
        if (request.getUniteQuantite() != null) point.setUniteQuantite(request.getUniteQuantite());
        if (request.getFrequence() != null) point.setFrequence(request.getFrequence());
        if (request.getIntervalleHeures() != null) point.setIntervalleHeures(request.getIntervalleHeures());
        if (request.getProchaineDateIntervention() != null) point.setProchaineDateIntervention(request.getProchaineDateIntervention());
        return toResponse(pointRepo.save(point));
    }

    @Transactional
    public void mettreAJourProchainDate(Long id, LocalDate derniereExecution) {
        PointMaintenance point = findById(id);
        LocalDate prochaine = calculerProchaineDate(derniereExecution, point.getFrequence(), point.getIntervalleHeures());
        point.setProchaineDateIntervention(prochaine);
        pointRepo.save(point);
    }

    @Transactional
    public void supprimer(Long id) {
        pointRepo.delete(findById(id));
    }

    @Transactional
    public PointMaintenanceResponse toggleActif(Long id) {
        PointMaintenance point = findById(id);
        point.setActif(!point.getActif());
        return toResponse(pointRepo.save(point));
    }

    public PointMaintenance findById(Long id) {
        return pointRepo.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("PointMaintenance", id));
    }

    public LocalDate calculerProchaineDate(LocalDate depuis, FrequenceIntervention frequence, Integer intervalleH) {
        return switch (frequence) {
            case QUOTIDIENNE    -> depuis.plusDays(1);
            case HEBDOMADAIRE   -> depuis.plusWeeks(1);
            case MENSUELLE      -> depuis.plusMonths(1);
            case TRIMESTRIELLE  -> depuis.plusMonths(3);
            case SEMESTRIELLE   -> depuis.plusMonths(6);
            case ANNUELLE       -> depuis.plusYears(1);
            case PAR_HEURES     -> depuis.plusDays(30); // par défaut 30j si heures non calculables
        };
    }

    private PointMaintenanceResponse toResponse(PointMaintenance p) {
        PointMaintenanceResponse r = new PointMaintenanceResponse();
        r.setId(p.getId());
        r.setMachineId(p.getMachine().getId());
        r.setMachineNom(p.getMachine().getNom());
        r.setTypeOperation(p.getTypeOperation());
        r.setDescription(p.getDescription());
        r.setLocalisationSurMachine(p.getLocalisationSurMachine());
        r.setTypeConsommable(p.getTypeConsommable());
        r.setReferenceConsommable(p.getReferenceConsommable());
        r.setQuantiteNecessaire(p.getQuantiteNecessaire());
        r.setUniteQuantite(p.getUniteQuantite());
        r.setFrequence(p.getFrequence());
        r.setIntervalleHeures(p.getIntervalleHeures());
        r.setProchaineDateIntervention(p.getProchaineDateIntervention());
        r.setActif(p.getActif());
        r.setCreatedAt(p.getCreatedAt());
        return r;
    }
}
