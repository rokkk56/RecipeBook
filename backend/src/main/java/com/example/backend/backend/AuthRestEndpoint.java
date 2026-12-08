package com.example.backend.backend;

import com.example.backend.backend.Uporabnik;
import com.example.backend.backend.UporabnikRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.Optional;
import jakarta.servlet.http.HttpSession;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = "http://localhost:3000", allowCredentials = "true")
public class AuthRestEndpoint {

    @Autowired
    private UporabnikRepository uporabnikRepository;

    @PostMapping("/register")
    public ResponseEntity<?> registracija(@RequestBody Uporabnik novUporabnik) {
        if (uporabnikRepository.findByUsername(novUporabnik.getUsername()).isPresent()) {
            return ResponseEntity.badRequest().body("Uporabniško ime je že zasedeno.");
        }

        Uporabnik shranjen = uporabnikRepository.save(novUporabnik);
        return ResponseEntity.ok(shranjen);
    }

    @PostMapping("/login")
    public ResponseEntity<?> prijava(@RequestBody Uporabnik prijavaUporabnika, HttpSession session) {
        Optional<Uporabnik> najdenUporabnik = uporabnikRepository.findByUsername(prijavaUporabnika.getUsername());

        if (najdenUporabnik.isPresent() && najdenUporabnik.get().getPassword().equals(prijavaUporabnika.getPassword())) {
            // Uporabniško ime shranimo v strežniško sejo.
            session.setAttribute("username", najdenUporabnik.get().getUsername());

            // Gesla ne pošljemo nazaj v frontend
            Uporabnik uporabnik = najdenUporabnik.get();
            return ResponseEntity.ok(
                    new UporabnikOdgovor(
                            uporabnik.getId(),
                            uporabnik.getUsername(),
                            uporabnik.getEmail()
                    )
            );
        }

        return ResponseEntity.badRequest().body("Napačno uporabniško ime ali geslo.");
    }
    @PostMapping("/logout")
    public ResponseEntity<?> odjava(HttpSession session) {
        session.invalidate();
        return ResponseEntity.ok("Uspešno ste se odjavili.");
    }

    // Podatki, ki jih vrnemo frontend-u po prijavi.
    public static class UporabnikOdgovor {

        private Integer id;
        private String username;
        private String email;

        public UporabnikOdgovor(Integer id, String username, String email) {
            this.id = id;
            this.username = username;
            this.email = email;
        }

        public Integer getId() {
            return id;
        }

        public String getUsername() {
            return username;
        }

        public String getEmail() {
            return email;
        }
    }
}