package com.example.backend.backend;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
public class Komentar {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    @Column(nullable = false, length = 1000)
    private String besedilo;

    private String avtor;

    private LocalDateTime datumObjave;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "recept_id", nullable = false)
    @JsonIgnore
    private Recept recept;

    public Komentar() {
    }

    @PrePersist
    public void predShranjevanjem() {
        if (datumObjave == null) {
            datumObjave = LocalDateTime.now();
        }

        if (avtor == null || avtor.isBlank()) {
            avtor = "Uporabnik";
        }
    }

    public Integer getId() {
        return id;
    }

    public void setId(Integer id) {
        this.id = id;
    }

    public String getBesedilo() {
        return besedilo;
    }

    public void setBesedilo(String besedilo) {
        this.besedilo = besedilo;
    }

    public String getAvtor() {
        return avtor;
    }

    public void setAvtor(String avtor) {
        this.avtor = avtor;
    }

    public LocalDateTime getDatumObjave() {
        return datumObjave;
    }

    public void setDatumObjave(LocalDateTime datumObjave) {
        this.datumObjave = datumObjave;
    }

    public Recept getRecept() {
        return recept;
    }

    public void setRecept(Recept recept) {
        this.recept = recept;
    }
}