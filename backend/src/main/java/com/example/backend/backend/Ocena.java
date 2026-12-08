package com.example.backend.backend;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;

import java.time.LocalDate;
@Entity
public class Ocena {

    public static final int NAJNIZJA_OCENA = 1;
    public static final int NAJVISJA_OCENA = 5;

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    private Integer vrednost;
    private LocalDate datum;

    // Ocena pripada receptu (kompozicija). @JsonIgnore prepreči, da bi se v JSON-u recept izpisal znotraj ocene.
    @ManyToOne(optional = false)
    @JsonIgnore
    private Recept recept;

    public Ocena() {
    }

    public Ocena(Recept recept, Integer vrednost) {
        this.recept = recept;
        spremeni(vrednost);
    }

    // Nastavi novo vrednost ocene in datum. Vrednost mora biti od 1 do 5.
    public void spremeni(Integer vrednost) {
        if (vrednost == null || vrednost < NAJNIZJA_OCENA || vrednost > NAJVISJA_OCENA) {
            throw new IllegalArgumentException("Ocena mora biti od 1 do 5.");
        }
        this.vrednost = vrednost;
        this.datum = LocalDate.now();
    }

    public Integer getId() {
        return id;
    }

    public void setId(Integer id) {
        this.id = id;
    }

    public Integer getVrednost() {
        return vrednost;
    }

    public void setVrednost(Integer vrednost) {
        this.vrednost = vrednost;
    }

    public LocalDate getDatum() {
        return datum;
    }
}
