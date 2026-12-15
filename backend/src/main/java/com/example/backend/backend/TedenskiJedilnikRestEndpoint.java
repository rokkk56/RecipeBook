package com.example.backend.backend;

import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDate;
import java.util.List;

@RestController
@CrossOrigin(origins = "http://localhost:3000", allowCredentials = "true")
@RequestMapping("/api/jedilnik")
public class TedenskiJedilnikRestEndpoint {

    private final TedenskiJedilnikRepository tedenskiJedilnikRepository;

    public TedenskiJedilnikRestEndpoint(TedenskiJedilnikRepository tedenskiJedilnikRepository) {
        this.tedenskiJedilnikRepository = tedenskiJedilnikRepository;
    }

    // GET /api/jedilnik?od=2026-11-16 -> vsi obroki od ponedeljka do nedelje
    @GetMapping
    public List<TedenskiJedilnik> obrokiVTednu(@RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate od) {
        return tedenskiJedilnikRepository.findByDatumBetween(od, od.plusDays(6));
    }

    // POST /api/jedilnik  { "datum": "2026-11-18", "obrok": "KOSILO", "receptId": 3 }
    @PostMapping
    public TedenskiJedilnik dodajObrok(@RequestBody TedenskiJedilnik obrok) {
        obrok.setId(null);
        return tedenskiJedilnikRepository.save(obrok);
    }

    // PUT /api/jedilnik/5  { "receptId": 7 } -> obroku zamenja recept
    @PutMapping("/{id}")
    public TedenskiJedilnik zamenjajRecept(@PathVariable Integer id, @RequestBody TedenskiJedilnik podatki) {
        TedenskiJedilnik obrok = tedenskiJedilnikRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Obrok ne obstaja."));
        obrok.setReceptId(podatki.getReceptId());
        return tedenskiJedilnikRepository.save(obrok);
    }

    // DELETE /api/jedilnik/5 -> odstrani obrok iz jedilnika
    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void odstraniObrok(@PathVariable Integer id) {
        if (!tedenskiJedilnikRepository.existsById(id)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Obrok ne obstaja.");
        }
        tedenskiJedilnikRepository.deleteById(id);
    }
}