package com.example.backend.backend;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@RestController
@CrossOrigin(origins = "http://localhost:3000", allowCredentials = "true")
@RequestMapping("/api")
public class OcenaRestEndpoint {

    private final OcenaRepository ocenaRepository;
    private final ReceptRepository receptRepository;

    public OcenaRestEndpoint(OcenaRepository ocenaRepository, ReceptRepository receptRepository) {
        this.ocenaRepository = ocenaRepository;
        this.receptRepository = receptRepository;
    }

    // POST /api/recepti/3/ocene  { "vrednost": 4 } -> doda novo oceno receptu
    @PostMapping("/recepti/{receptId}/ocene")
    @ResponseStatus(HttpStatus.CREATED)
    public Ocena oceniRecept(@PathVariable Integer receptId, @RequestBody Ocena zahteva) {
        Recept recept = receptRepository.findById(receptId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Recept ne obstaja več."));
        try {
            return ocenaRepository.save(new Ocena(recept, zahteva.getVrednost()));
        } catch (IllegalArgumentException e) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, e.getMessage());
        }
    }

    // PUT /api/ocene/7  { "vrednost": 2 } -> spremeni obstoječo oceno
    @PutMapping("/ocene/{id}")
    public Ocena spremeniOceno(@PathVariable Integer id, @RequestBody Ocena zahteva) {
        Ocena ocena = najdiOceno(id);
        try {
            ocena.spremeni(zahteva.getVrednost());
        } catch (IllegalArgumentException e) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, e.getMessage());
        }
        return ocenaRepository.save(ocena);
    }

    // DELETE /api/ocene/7 -> odstrani oceno
    @DeleteMapping("/ocene/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void izbrisiOceno(@PathVariable Integer id) {
        ocenaRepository.delete(najdiOceno(id));
    }

    private Ocena najdiOceno(Integer id) {
        return ocenaRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Ocena ne obstaja več."));
    }
}
