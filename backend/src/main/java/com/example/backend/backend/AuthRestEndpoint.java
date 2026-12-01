package com.example.backend.backend;

import com.example.backend.backend.Uporabnik;
import com.example.backend.backend.UporabnikRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.Optional;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = "http://localhost:3000")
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
    public ResponseEntity<?> prijava(@RequestBody Uporabnik prijavaUporabnika) {
        Optional<Uporabnik> najdenUporabnik = uporabnikRepository.findByUsername(prijavaUporabnika.getUsername());

        if (najdenUporabnik.isPresent() && najdenUporabnik.get().getPassword().equals(prijavaUporabnika.getPassword())) {
            return ResponseEntity.ok(najdenUporabnik.get());
        }

        return ResponseEntity.badRequest().body("Napačno uporabniško ime ali geslo.");
    }
}