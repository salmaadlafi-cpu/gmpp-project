package com.gmpp.dto.request;

import com.gmpp.enums.StatutMachine;
import com.gmpp.enums.TypeMachine;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;
import java.time.LocalDate;

@Data
public class MachineRequest {
    @NotBlank private String nom;
    @NotNull  private TypeMachine typeMachine;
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
}
