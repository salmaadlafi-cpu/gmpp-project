package com.gmpp.dto.response;

import com.gmpp.enums.StatutMachine;
import com.gmpp.enums.TypeMachine;
import lombok.Data;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
public class MachineResponse {
    private Long id;
    private String nom;
    private TypeMachine typeMachine;
    private String marque;
    private String modele;
    private String numeroSerie;
    private Integer anneeFabrication;
    private LocalDate dateMiseEnService;
    private String localisation;
    private String atelier;
    private String zone;
    private String ligneProduction;
    private StatutMachine statut;
    private Double compteurHoraire;
    private int nbPointsMaintenance;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
