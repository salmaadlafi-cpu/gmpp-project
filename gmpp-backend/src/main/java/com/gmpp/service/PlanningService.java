package com.gmpp.service;

import com.gmpp.entity.Intervention;
import com.gmpp.entity.PointMaintenance;
import com.gmpp.enums.StatutIntervention;
import com.gmpp.repository.InterventionRepository;
import com.gmpp.repository.PointMaintenanceRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
@Slf4j
public class PlanningService {

    private final PointMaintenanceRepository pointRepo;
    private final InterventionRepository interventionRepo;

    /**
     * Génère automatiquement les interventions planifiées chaque jour à 6h.
     */
    @Scheduled(cron = "0 0 6 * * *")
    @Transactional
    public void genererInterventionsPlanifiees() {
        log.info("Génération automatique des interventions planifiées...");
        LocalDate aujourd_hui = LocalDate.now();
        LocalDate dans7Jours = aujourd_hui.plusDays(7);

        List<PointMaintenance> pointsAVenir = pointRepo.findPointsAVenir(dans7Jours);

        for (PointMaintenance point : pointsAVenir) {
            boolean existe = !interventionRepo.findByPeriode(
                    point.getProchaineDateIntervention().atStartOfDay(),
                    point.getProchaineDateIntervention().atTime(23, 59)
            ).stream().filter(i -> i.getPointMaintenance() != null
                    && i.getPointMaintenance().getId().equals(point.getId())).toList().isEmpty();

            if (!existe) {
                Intervention intervention = Intervention.builder()
                        .machine(point.getMachine())
                        .pointMaintenance(point)
                        .datePlanifiee(point.getProchaineDateIntervention().atTime(8, 0))
                        .statut(StatutIntervention.PLANIFIEE)
                        .build();
                interventionRepo.save(intervention);
                log.info("Intervention créée pour le point {} sur la machine {}",
                        point.getId(), point.getMachine().getNom());
            }
        }
    }

    /**
     * Marque les interventions planifiées dépassées comme EN_RETARD chaque heure.
     */
    @Scheduled(cron = "0 0 * * * *")
    @Transactional
    public void detecterInterventionsEnRetard() {
        List<Intervention> enRetard = interventionRepo.findInterventionsEnRetard(LocalDateTime.now());
        enRetard.forEach(i -> {
            i.setStatut(StatutIntervention.EN_RETARD);
            interventionRepo.save(i);
        });
        if (!enRetard.isEmpty())
            log.info("{} interventions marquées EN_RETARD", enRetard.size());
    }

    /**
     * Génère manuellement les interventions pour les X prochains jours.
     */
    @Transactional
    public int genererPourPeriode(int jours) {
        LocalDate limite = LocalDate.now().plusDays(jours);
        List<PointMaintenance> points = pointRepo.findPointsAVenir(limite);
        int count = 0;

        for (PointMaintenance point : points) {
            Intervention intervention = Intervention.builder()
                    .machine(point.getMachine())
                    .pointMaintenance(point)
                    .datePlanifiee(point.getProchaineDateIntervention().atTime(8, 0))
                    .statut(StatutIntervention.PLANIFIEE)
                    .build();
            interventionRepo.save(intervention);
            count++;
        }
        return count;
    }
}
