package com.gmpp.entity;

import com.gmpp.enums.StatutMachine;
import com.gmpp.enums.TypeMachine;
import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "machines")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class Machine {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String nom;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private TypeMachine typeMachine;

    private String marque;
    private String modele;

    @Column(unique = true)
    private String numeroSerie;

    private Integer anneeFabrication;
    private LocalDate dateMiseEnService;

    private String localisation;
    private String atelier;
    private String zone;
    private String ligneProduction;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    @Builder.Default
    private StatutMachine statut = StatutMachine.EN_SERVICE;

    @Column(nullable = false)
    @Builder.Default
    private Double compteurHoraire = 0.0;

    @OneToMany(mappedBy = "machine", cascade = CascadeType.ALL, orphanRemoval = true)
    @Builder.Default
    private List<PointMaintenance> pointsMaintenance = new ArrayList<>();

    @OneToMany(mappedBy = "machine", cascade = CascadeType.ALL)
    @Builder.Default
    private List<Intervention> interventions = new ArrayList<>();

    @CreationTimestamp
    @Column(updatable = false)
    private LocalDateTime createdAt;

    @UpdateTimestamp
    private LocalDateTime updatedAt;
}
