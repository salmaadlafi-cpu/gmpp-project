package com.gmpp.service;

import com.gmpp.dto.request.MachineRequest;
import com.gmpp.dto.response.MachineResponse;
import com.gmpp.dto.response.PageResponse;
import com.gmpp.entity.Machine;
import com.gmpp.enums.StatutMachine;
import com.gmpp.exception.BusinessException;
import com.gmpp.exception.ResourceNotFoundException;
import com.gmpp.repository.MachineRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class MachineService {

    private final MachineRepository machineRepo;

    @Transactional
    public MachineResponse creer(MachineRequest request) {
        if (request.getNumeroSerie() != null && machineRepo.findByNumeroSerie(request.getNumeroSerie()).isPresent())
            throw new BusinessException("Numéro de série déjà existant : " + request.getNumeroSerie());

        Machine machine = Machine.builder()
                .nom(request.getNom())
                .typeMachine(request.getTypeMachine())
                .marque(request.getMarque())
                .modele(request.getModele())
                .numeroSerie(request.getNumeroSerie())
                .anneeFabrication(request.getAnneeFabrication())
                .dateMiseEnService(request.getDateMiseEnService())
                .localisation(request.getLocalisation())
                .atelier(request.getAtelier())
                .zone(request.getZone())
                .ligneProduction(request.getLigneProduction())
                .statut(request.getStatut() != null ? request.getStatut() : StatutMachine.EN_SERVICE)
                .compteurHoraire(request.getCompteurHoraire() != null ? request.getCompteurHoraire() : 0.0)
                .build();

        return toResponse(machineRepo.save(machine));
    }

    public MachineResponse getById(Long id) {
        return toResponse(findById(id));
    }

    public List<MachineResponse> getAll() {
        return machineRepo.findAll(Sort.by("nom")).stream()
                .map(this::toResponse).collect(Collectors.toList());
    }

    public PageResponse<MachineResponse> getPage(int page, int size, String search) {
        PageRequest pr = PageRequest.of(page, size, Sort.by("nom"));
        Page<Machine> result = search != null && !search.isBlank()
                ? machineRepo.findByNomContainingIgnoreCase(search, pr)
                : machineRepo.findAll(pr);
        return new PageResponse<>(
                result.getContent().stream().map(this::toResponse).collect(Collectors.toList()),
                result.getNumber(), result.getSize(), result.getTotalElements(),
                result.getTotalPages(), result.isLast()
        );
    }

    public List<MachineResponse> getByStatut(StatutMachine statut) {
        return machineRepo.findByStatut(statut).stream()
                .map(this::toResponse).collect(Collectors.toList());
    }

    @Transactional
    public MachineResponse modifier(Long id, MachineRequest request) {
        Machine machine = findById(id);
        if (request.getNumeroSerie() != null && !request.getNumeroSerie().equals(machine.getNumeroSerie())) {
            machineRepo.findByNumeroSerie(request.getNumeroSerie()).ifPresent(m -> {
                throw new BusinessException("Numéro de série déjà utilisé");
            });
        }
        machine.setNom(request.getNom());
        machine.setTypeMachine(request.getTypeMachine());
        machine.setMarque(request.getMarque());
        machine.setModele(request.getModele());
        machine.setNumeroSerie(request.getNumeroSerie());
        machine.setAnneeFabrication(request.getAnneeFabrication());
        machine.setDateMiseEnService(request.getDateMiseEnService());
        machine.setLocalisation(request.getLocalisation());
        machine.setAtelier(request.getAtelier());
        machine.setZone(request.getZone());
        machine.setLigneProduction(request.getLigneProduction());
        if (request.getStatut() != null) machine.setStatut(request.getStatut());
        if (request.getCompteurHoraire() != null) machine.setCompteurHoraire(request.getCompteurHoraire());
        return toResponse(machineRepo.save(machine));
    }

    @Transactional
    public MachineResponse changerStatut(Long id, StatutMachine statut) {
        Machine machine = findById(id);
        machine.setStatut(statut);
        return toResponse(machineRepo.save(machine));
    }

    @Transactional
    public MachineResponse mettreAJourCompteur(Long id, Double heures) {
        Machine machine = findById(id);
        machine.setCompteurHoraire(machine.getCompteurHoraire() + heures);
        return toResponse(machineRepo.save(machine));
    }

    @Transactional
    public void supprimer(Long id) {
        Machine machine = findById(id);
        if (!machine.getInterventions().isEmpty())
            throw new BusinessException("Impossible de supprimer : la machine a des interventions associées");
        machineRepo.delete(machine);
    }

    public Machine findById(Long id) {
        return machineRepo.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Machine", id));
    }

    private MachineResponse toResponse(Machine m) {
        MachineResponse r = new MachineResponse();
        r.setId(m.getId());
        r.setNom(m.getNom());
        r.setTypeMachine(m.getTypeMachine());
        r.setMarque(m.getMarque());
        r.setModele(m.getModele());
        r.setNumeroSerie(m.getNumeroSerie());
        r.setAnneeFabrication(m.getAnneeFabrication());
        r.setDateMiseEnService(m.getDateMiseEnService());
        r.setLocalisation(m.getLocalisation());
        r.setAtelier(m.getAtelier());
        r.setZone(m.getZone());
        r.setLigneProduction(m.getLigneProduction());
        r.setStatut(m.getStatut());
        r.setCompteurHoraire(m.getCompteurHoraire());
        r.setNbPointsMaintenance(m.getPointsMaintenance() != null ? m.getPointsMaintenance().size() : 0);
        r.setCreatedAt(m.getCreatedAt());
        r.setUpdatedAt(m.getUpdatedAt());
        return r;
    }
}
