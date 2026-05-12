package com.gmpp.entity;

import com.gmpp.enums.FrequenceIntervention;
import com.gmpp.enums.TypeOperation;
import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "points_maintenance")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class PointMaintenance {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "machine_id", nullable = false)
    private Machine machine;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private TypeOperation typeOperation;

    @Column(length = 1000)
    private String description;

    private String localisationSurMachine;

    // Consommable
    private String typeConsommable;   // ex: graisse lithium, huile ISO 46
    private String referenceConsommable;
    private Double quantiteNecessaire;
    private String uniteQuantite;     // grammes, litres, coups de pompe

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private FrequenceIntervention frequence;

    private Integer intervalleHeures; // utilisé si frequence = PAR_HEURES

    private LocalDate prochaineDateIntervention;

    @Builder.Default
    private Boolean actif = true;

    @OneToMany(mappedBy = "pointMaintenance", cascade = CascadeType.ALL)
    @Builder.Default
    private List<Intervention> interventions = new ArrayList<>();

    @CreationTimestamp
    @Column(updatable = false)
    private LocalDateTime createdAt;

    @UpdateTimestamp
    private LocalDateTime updatedAt;
}
