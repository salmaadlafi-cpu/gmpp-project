package com.gmpp.repository;

import com.gmpp.entity.Machine;
import com.gmpp.enums.StatutMachine;
import com.gmpp.enums.TypeMachine;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface MachineRepository extends JpaRepository<Machine, Long> {
    Optional<Machine> findByNumeroSerie(String numeroSerie);
    List<Machine> findByStatut(StatutMachine statut);
    List<Machine> findByTypeMachine(TypeMachine typeMachine);
    Page<Machine> findByNomContainingIgnoreCase(String nom, Pageable pageable);

    @Query("SELECT m FROM Machine m WHERE m.statut != 'HORS_SERVICE'")
    List<Machine> findAllActives();

    @Query("SELECT COUNT(m) FROM Machine m WHERE m.statut = :statut")
    Long countByStatut(StatutMachine statut);
}
