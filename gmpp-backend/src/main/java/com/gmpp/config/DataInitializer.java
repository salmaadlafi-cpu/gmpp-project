package com.gmpp.config;

import com.gmpp.entity.Machine;
import com.gmpp.entity.PointMaintenance;
import com.gmpp.entity.Utilisateur;
import com.gmpp.enums.*;
import com.gmpp.repository.MachineRepository;
import com.gmpp.repository.PointMaintenanceRepository;
import com.gmpp.repository.UtilisateurRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.time.LocalDate;
import java.util.Set;

@Configuration
@RequiredArgsConstructor
@Slf4j
public class DataInitializer {

    private final UtilisateurRepository utilisateurRepo;
    private final MachineRepository machineRepo;
    private final PointMaintenanceRepository pointRepo;
    private final PasswordEncoder passwordEncoder;

    @Bean
    public CommandLineRunner initData() {
        return args -> {
            if (utilisateurRepo.count() > 0) {
                log.info("Données déjà initialisées, skip.");
                return;
            }

            log.info("Initialisation des données de démonstration...");

            // ---- Utilisateurs ----
            Utilisateur admin = Utilisateur.builder()
                    .nomComplet("Administrateur Système")
                    .matricule("ADMIN001")
                    .email("admin@gmpp.com")
                    .motDePasse(passwordEncoder.encode("Admin@123"))
                    .role(RoleUtilisateur.ADMIN)
                    .actif(true).build();

            Utilisateur responsable = Utilisateur.builder()
                    .nomComplet("Mohamed Alami")
                    .matricule("RESP001")
                    .email("responsable@gmpp.com")
                    .motDePasse(passwordEncoder.encode("Resp@123"))
                    .role(RoleUtilisateur.RESPONSABLE_MAINTENANCE)
                    .specialites(Set.of(Specialite.MECANIQUE, Specialite.HYDRAULIQUE))
                    .actif(true).build();

            Utilisateur chef = Utilisateur.builder()
                    .nomComplet("Fatima Benali")
                    .matricule("CHEF001")
                    .email("chef@gmpp.com")
                    .motDePasse(passwordEncoder.encode("Chef@123"))
                    .role(RoleUtilisateur.CHEF_EQUIPE)
                    .specialites(Set.of(Specialite.ELECTRIQUE))
                    .actif(true).build();

            Utilisateur tech1 = Utilisateur.builder()
                    .nomComplet("Youssef Tahiri")
                    .matricule("TECH001")
                    .email("tech1@gmpp.com")
                    .motDePasse(passwordEncoder.encode("Tech@123"))
                    .role(RoleUtilisateur.TECHNICIEN)
                    .specialites(Set.of(Specialite.MECANIQUE, Specialite.PNEUMATIQUE))
                    .actif(true).build();

            Utilisateur tech2 = Utilisateur.builder()
                    .nomComplet("Karim Idrissi")
                    .matricule("TECH002")
                    .email("tech2@gmpp.com")
                    .motDePasse(passwordEncoder.encode("Tech@123"))
                    .role(RoleUtilisateur.TECHNICIEN)
                    .specialites(Set.of(Specialite.HYDRAULIQUE, Specialite.ELECTRIQUE))
                    .actif(true).build();

            utilisateurRepo.save(admin);
            utilisateurRepo.save(responsable);
            utilisateurRepo.save(chef);
            utilisateurRepo.save(tech1);
            utilisateurRepo.save(tech2);

            // ---- Machines ----
            Machine presse = Machine.builder()
                    .nom("Presse Hydraulique 1")
                    .typeMachine(TypeMachine.HYDRAULIQUE)
                    .marque("Bosch Rexroth")
                    .modele("PR-500T")
                    .numeroSerie("BRX-2021-001")
                    .anneeFabrication(2021)
                    .dateMiseEnService(LocalDate.of(2021, 3, 15))
                    .atelier("Atelier A")
                    .zone("Zone 1")
                    .ligneProduction("Ligne 1")
                    .statut(StatutMachine.EN_SERVICE)
                    .compteurHoraire(4250.0)
                    .build();

            Machine tour = Machine.builder()
                    .nom("Tour CNC 3")
                    .typeMachine(TypeMachine.CNC)
                    .marque("Siemens")
                    .modele("S7-1500")
                    .numeroSerie("SIE-2020-003")
                    .anneeFabrication(2020)
                    .dateMiseEnService(LocalDate.of(2020, 6, 1))
                    .atelier("Atelier B")
                    .zone("Zone 2")
                    .ligneProduction("Ligne 2")
                    .statut(StatutMachine.EN_SERVICE)
                    .compteurHoraire(7800.0)
                    .build();

            Machine compresseur = Machine.builder()
                    .nom("Compresseur Pneumatique A")
                    .typeMachine(TypeMachine.PNEUMATIQUE)
                    .marque("Atlas Copco")
                    .modele("GA-55")
                    .numeroSerie("ATC-2019-007")
                    .anneeFabrication(2019)
                    .dateMiseEnService(LocalDate.of(2019, 9, 20))
                    .atelier("Salle des machines")
                    .zone("Zone 0")
                    .statut(StatutMachine.EN_MAINTENANCE)
                    .compteurHoraire(12300.0)
                    .build();

            machineRepo.save(presse);
            machineRepo.save(tour);
            machineRepo.save(compresseur);

            // ---- Points de maintenance ----
            pointRepo.save(PointMaintenance.builder()
                    .machine(presse)
                    .typeOperation(TypeOperation.GRAISSAGE)
                    .description("Graissage des glissières principales")
                    .localisationSurMachine("Glissières avant et arrière")
                    .typeConsommable("Graisse lithium")
                    .quantiteNecessaire(50.0)
                    .uniteQuantite("grammes")
                    .frequence(FrequenceIntervention.HEBDOMADAIRE)
                    .prochaineDateIntervention(LocalDate.now().plusDays(3))
                    .actif(true).build());

            pointRepo.save(PointMaintenance.builder()
                    .machine(presse)
                    .typeOperation(TypeOperation.VIDANGE_HUILE)
                    .description("Vidange de l'huile hydraulique")
                    .localisationSurMachine("Réservoir hydraulique")
                    .typeConsommable("Huile hydraulique ISO 46")
                    .quantiteNecessaire(25.0)
                    .uniteQuantite("litres")
                    .frequence(FrequenceIntervention.TRIMESTRIELLE)
                    .prochaineDateIntervention(LocalDate.now().plusDays(14))
                    .actif(true).build());

            pointRepo.save(PointMaintenance.builder()
                    .machine(tour)
                    .typeOperation(TypeOperation.VERIFICATION_COURROIE)
                    .description("Vérification tension et état des courroies de transmission")
                    .localisationSurMachine("Carter supérieur")
                    .frequence(FrequenceIntervention.MENSUELLE)
                    .prochaineDateIntervention(LocalDate.now().plusDays(7))
                    .actif(true).build());

            pointRepo.save(PointMaintenance.builder()
                    .machine(compresseur)
                    .typeOperation(TypeOperation.CONTROLE_FILTRES)
                    .description("Contrôle et remplacement des filtres à air")
                    .localisationSurMachine("Entrée d'air")
                    .frequence(FrequenceIntervention.MENSUELLE)
                    .prochaineDateIntervention(LocalDate.now().minusDays(2)) // en retard
                    .actif(true).build());

            log.info("✅ Données de démonstration initialisées avec succès !");
            log.info("Comptes créés :");
            log.info("  admin@gmpp.com        / Admin@123  (ADMIN)");
            log.info("  responsable@gmpp.com  / Resp@123   (RESPONSABLE_MAINTENANCE)");
            log.info("  chef@gmpp.com         / Chef@123   (CHEF_EQUIPE)");
            log.info("  tech1@gmpp.com        / Tech@123   (TECHNICIEN)");
            log.info("  tech2@gmpp.com        / Tech@123   (TECHNICIEN)");
        };
    }
}
