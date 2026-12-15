package com.example.backend.backend;

import org.springframework.web.bind.annotation.*;
import java.util.List;
import org.springframework.http.ResponseEntity;

@RestController
@CrossOrigin(origins = "http://localhost:3000", allowCredentials = "true")
@RequestMapping("/api/recepti")
public class ReceptRestEndpoint {

    private final ReceptRepository receptRepository;

    public ReceptRestEndpoint(ReceptRepository receptRepository) {
        this.receptRepository = receptRepository;
    }

    @GetMapping
    public List<Recept> vsiRecepti() {
        return receptRepository.findAll();
    }

    @GetMapping("/{id}")
    public Recept receptPoId(@PathVariable Integer id) {
        return receptRepository.findById(id).orElse(null);
    }

    @PostMapping
    public ResponseEntity<?> dodajRecept(@RequestBody Recept recept) {
        String napaka = preveriHranilneVrednosti(recept);

        if (napaka != null){
            return ResponseEntity.badRequest().body(napaka);
        }

        recept.setId(null);
        return ResponseEntity.ok(receptRepository.save(recept));
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> posodobiRecept(@PathVariable Integer id, @RequestBody Recept noviRecept) {
        String napaka = preveriHranilneVrednosti(noviRecept);

        if (napaka != null){
            return ResponseEntity.badRequest().body(napaka);
        }

        return receptRepository.findById(id).map(recept -> {
            recept.setNaziv(noviRecept.getNaziv());
            recept.setOpis(noviRecept.getOpis());
            recept.setSestavine(noviRecept.getSestavine());
            recept.setCasPriprave(noviRecept.getCasPriprave());
            recept.setKategorija(noviRecept.getKategorija());
            recept.setKalorije(noviRecept.getKalorije());
            recept.setBeljakovine(noviRecept.getBeljakovine());

            return ResponseEntity.ok(receptRepository.save(recept));
        }).orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    public void izbrisiRecept(@PathVariable Integer id) {
        receptRepository.deleteById(id);
    }

    @PostMapping("/{id}/like")
    public Recept vseckajRecept(@PathVariable Integer id) {
        return receptRepository.findById(id).map(recept -> {
            recept.setLikes(recept.getLikes() + 1);
            return receptRepository.save(recept);
        }).orElse(null);
    }

    @PostMapping("/{id}/unlike")
    public Recept odstraniVsecek(@PathVariable Integer id) {
        return receptRepository.findById(id).map(recept -> {
            if (recept.getLikes() > 0) {
                recept.setLikes(recept.getLikes() - 1);
            }
            return receptRepository.save(recept);
        }).orElse(null);
    }
  
    @GetMapping("/kategorija/{kategorija}")
    public List<Recept> receptiPoKategoriji(@PathVariable Kategorija kategorija) {
        return receptRepository.findByKategorija(kategorija);
    }

    private String preveriHranilneVrednosti(Recept recept){
        if (recept.getKalorije() != null &&
                (recept.getKalorije() < 0 || recept.getKalorije() > 5000)) {
            return "Kalorije morajo biti med 0 in 5000.";
        }

        if (recept.getBeljakovine() != null &&
                (recept.getBeljakovine() < 0 || recept.getBeljakovine() > 1000)) {
            return "Beljakovine morajo biti med 0 in 1000 g.";
        }

        return null;
    }
}
