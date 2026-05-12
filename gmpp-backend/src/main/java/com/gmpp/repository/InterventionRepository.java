package com.gmpp.repository;

import com.gmpp.entity.Intervention;
import com.gmpp.enums.StatutIntervention;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface InterventionRepository extends JpaRepository<Intervention, Long> {
    List<Intervention> findByMachineId(Long machineId);
    Page<Intervention> findByMachineId(Long machineId, Pageable pageable);
    List<Intervention> findByTechnicienId(Long technicienId);
    List<Intervention> findByStatut(StatutIntervention statut);
    List<Intervention> findByPointMaintenanceId(Long pointId);

    @Query("SELECT i FROM Intervention i WHERE i.datePlanifiee BETWEEN :debut AND :fin")
    List<Intervention> findByPeriode(LocalDateTime debut, LocalDateTime fin);

    @Query("SELECT i FROM Intervention i WHERE i.technicien.id = :techId AND i.datePlanifiee BETWEEN :debut AND :fin")
    List<Intervention> findByTechnicienAndPeriode(Long techId, LocalDateTime debut, LocalDateTime fin);

    @Query("SELECT i FROM Intervention i WHERE i.statut = 'PLANIFIEE' AND i.datePlanifiee < :now")
    List<Intervention> findInterventionsEnRetard(LocalDateTime now);

    @Query("SELECT COUNT(i) FROM Intervention i WHERE i.statut = :statut")
    Long countByStatut(StatutIntervention statut);

    @Query("SELECT AVG(i.dureeEffectiveMinutes) FROM Intervention i WHERE i.machine.id = :machineId AND i.statut = 'TERMINEE'")
    Double avgDureeByMachine(Long machineId);

    @Query("SELECT COUNT(i) FROM Intervention i WHERE i.statut = 'TERMINEE' AND i.datePlanifiee BETWEEN :debut AND :fin")
    Long countTermineesInPeriode(LocalDateTime debut, LocalDateTime fin);

    @Query("SELECT COUNT(i) FROM Intervention i WHERE i.datePlanifiee BETWEEN :debut AND :fin")
    Long countPlanifieesInPeriode(LocalDateTime debut, LocalDateTime fin);
}
