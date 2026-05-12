package com.gmpp.entity;

import com.gmpp.enums.EtatConstate;
import com.gmpp.enums.StatutIntervention;
import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.LocalDateTime;

@Entity
@Table(name = "interventions")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class Intervention {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "machine_id", nullable = false)
    private Machine machine;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "point_maintenance_id")
    private PointMaintenance pointMaintenance;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "technicien_id")
    private Utilisateur technicien;

    @Column(nullable = false)
    private LocalDateTime datePlanifiee;

    private LocalDateTime dateReelle;
    private Integer dureeEffectiveMinutes;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    @Builder.Default
    private StatutIntervention statut = StatutIntervention.PLANIFIEE;

    @Column(length = 2000)
    private String observations;

    @Enumerated(EnumType.STRING)
    private EtatConstate etatConstate;

    private String cheminDocument;  // path fichier joint
    private String signatureTechnicien;
    private String validationResponsable;

    @Column(length = 500)
    private String justificationAnnulation;

    @CreationTimestamp
    @Column(updatable = false)
    private LocalDateTime createdAt;

    @UpdateTimestamp
    private LocalDateTime updatedAt;
}
