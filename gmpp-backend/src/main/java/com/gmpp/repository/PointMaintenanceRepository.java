package com.gmpp.repository;

import com.gmpp.entity.PointMaintenance;
import com.gmpp.enums.FrequenceIntervention;
import com.gmpp.enums.TypeOperation;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;

@Repository
public interface PointMaintenanceRepository extends JpaRepository<PointMaintenance, Long> {
    List<PointMaintenance> findByMachineId(Long machineId);
    List<PointMaintenance> findByMachineIdAndActif(Long machineId, Boolean actif);
    List<PointMaintenance> findByTypeOperation(TypeOperation typeOperation);
    List<PointMaintenance> findByFrequence(FrequenceIntervention frequence);

    @Query("SELECT p FROM PointMaintenance p WHERE p.prochaineDateIntervention <= :date AND p.actif = true")
    List<PointMaintenance> findPointsAVenir(LocalDate date);

    @Query("SELECT p FROM PointMaintenance p WHERE p.prochaineDateIntervention <= CURRENT_DATE AND p.actif = true")
    List<PointMaintenance> findPointsEnRetard();
}
