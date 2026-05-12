package com.gmpp.service;

import com.gmpp.dto.response.DashboardResponse;
import com.gmpp.enums.StatutIntervention;
import com.gmpp.enums.StatutMachine;
import com.gmpp.repository.InterventionRepository;
import com.gmpp.repository.MachineRepository;
import com.gmpp.repository.PointMaintenanceRepository;
import com.gmpp.repository.UtilisateurRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.time.YearMonth;
import java.util.LinkedHashMap;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class RapportService {

    private final MachineRepository machineRepo;
    private final InterventionRepository interventionRepo;
    private final PointMaintenanceRepository pointRepo;
    private final UtilisateurRepository utilisateurRepo;

    public DashboardResponse getDashboard() {
        LocalDateTime debutMois = YearMonth.now().atDay(1).atStartOfDay();
        LocalDateTime finMois = YearMonth.now().atEndOfMonth().atTime(23, 59, 59);

        long planifiesMois = interventionRepo.countPlanifieesInPeriode(debutMois, finMois);
        long terminesMois = interventionRepo.countTermineesInPeriode(debutMois, finMois);
        double taux = planifiesMois > 0 ? (double) terminesMois / planifiesMois * 100 : 0;

        return DashboardResponse.builder()
                .totalMachines(machineRepo.count())
                .machinesEnService(machineRepo.countByStatut(StatutMachine.EN_SERVICE))
                .machinesEnMaintenance(machineRepo.countByStatut(StatutMachine.EN_MAINTENANCE))
                .machinesHorsService(machineRepo.countByStatut(StatutMachine.HORS_SERVICE))
                .totalInterventions(interventionRepo.count())
                .interventionsPlanifiees(interventionRepo.countByStatut(StatutIntervention.PLANIFIEE))
                .interventionsEnCours(interventionRepo.countByStatut(StatutIntervention.EN_COURS))
                .interventionsTerminees(interventionRepo.countByStatut(StatutIntervention.TERMINEE))
                .interventionsEnRetard(interventionRepo.countByStatut(StatutIntervention.EN_RETARD))
                .tauxRealisationPlanning(Math.round(taux * 10.0) / 10.0)
                .pointsMaintenanceActifs((long) pointRepo.findAll().stream().filter(p -> p.getActif()).count())
                .pointsMaintenanceEnRetard((long) pointRepo.findPointsEnRetard().size())
                .interventionsParMois(getInterventionsParMois())
                .build();
    }

    public Map<String, Long> getInterventionsParMois() {
        Map<String, Long> result = new LinkedHashMap<>();
        for (int i = 5; i >= 0; i--) {
            YearMonth mois = YearMonth.now().minusMonths(i);
            LocalDateTime debut = mois.atDay(1).atStartOfDay();
            LocalDateTime fin = mois.atEndOfMonth().atTime(23, 59, 59);
            result.put(mois.toString(), interventionRepo.countTermineesInPeriode(debut, fin));
        }
        return result;
    }

    public Map<String, Object> getStatsMachine(Long machineId) {
        Map<String, Object> stats = new LinkedHashMap<>();
        stats.put("totalInterventions", interventionRepo.findByMachineId(machineId).size());
        stats.put("dureeMoyenneMinutes", interventionRepo.avgDureeByMachine(machineId));
        long terminees = interventionRepo.findByMachineId(machineId).stream()
                .filter(i -> i.getStatut() == StatutIntervention.TERMINEE).count();
        long total = interventionRepo.findByMachineId(machineId).size();
        stats.put("tauxRealisation", total > 0 ? Math.round((double) terminees / total * 100) : 0);
        return stats;
    }
}
