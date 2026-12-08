package com.example.backend.backend;

import jakarta.servlet.http.HttpSession;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/komentarji")
@CrossOrigin(origins = "http://localhost:3000", allowCredentials = "true")
public class KomentarRestEndpoint {

    private final KomentarRepository komentarRepository;
    private final ReceptRepository receptRepository;

    public KomentarRestEndpoint(
            KomentarRepository komentarRepository,
            ReceptRepository receptRepository) {
        this.komentarRepository = komentarRepository;
        this.receptRepository = receptRepository;
    }

    @GetMapping("/{receptId}")
    public ResponseEntity<?> vsiKomentarji(@PathVariable Integer receptId) {

        if (!receptRepository.existsById(receptId)) {
            return ResponseEntity.notFound().build();
        }

        List<Komentar> komentarji =
                komentarRepository.findByReceptIdOrderByDatumObjaveAsc(receptId);

        return ResponseEntity.ok(komentarji);
    }

    @PostMapping("/{receptId}")
    public ResponseEntity<?> dodajKomentar(
            @PathVariable Integer receptId,
            @RequestBody Komentar novKomentar,
            HttpSession seja) {

        if (!receptRepository.existsById(receptId)) {
            return ResponseEntity.notFound().build();
        }

        if (novKomentar.getBesedilo() == null ||
                novKomentar.getBesedilo().isBlank()) {
            return ResponseEntity.badRequest().body("Komentar ne sme biti prazen.");
        }

        String besedilo = novKomentar.getBesedilo().trim();

        if (besedilo.length() > 1000) {
            return ResponseEntity.badRequest().body("Komentar lahko vsebuje največ 1000 znakov.");
        }

        String username = (String) seja.getAttribute("username");

        if (username == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body("Za komentiranje se morate prijaviti.");
        }

        Recept recept = receptRepository.findById(receptId).orElseThrow();

        novKomentar.setId(null);
        novKomentar.setBesedilo(besedilo);
        novKomentar.setAvtor(username);
        novKomentar.setRecept(recept);

        Komentar shranjenKomentar = komentarRepository.save(novKomentar);

        return ResponseEntity.status(HttpStatus.CREATED).body(shranjenKomentar);
    }
}