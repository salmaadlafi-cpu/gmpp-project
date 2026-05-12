package com.gmpp.dto.response;

import lombok.Builder;
import lombok.Data;
import java.util.Map;

@Data @Builder
public class DashboardResponse {
    private Long totalMachines;
    private Long machinesEnService;
    private Long machinesEnMaintenance;
    private Long machinesHorsService;
    private Long totalInterventions;
    private Long interventionsPlanifiees;
    private Long interventionsEnCours;
    private Long interventionsTerminees;
    private Long interventionsEnRetard;
    private Double tauxRealisationPlanning; // %
    private Long pointsMaintenanceActifs;
    private Long pointsMaintenanceEnRetard;
    private Map<String, Long> interventionsParMois;
    private Map<String, Double> tachesParTechnicien;
}
