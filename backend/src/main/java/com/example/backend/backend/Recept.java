package com.example.backend.backend;
import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;

import java.util.ArrayList;
import java.util.List;

@Entity
public class Recept{

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    private String naziv;
    private String opis;
    private String sestavine;
    private Integer casPriprave;
    @Enumerated(EnumType.STRING)
    private Kategorija kategorija;

// Ocene recepta, ob izbrisz recepta se izbriše tudi ocena
    @OneToMany(mappedBy = "recept", cascade = CascadeType.REMOVE, fetch = FetchType.EAGER)
    @JsonIgnore
    private List<Ocena> ocene = new ArrayList<>();

    public Recept() {
    }

    public Recept(Integer id, String naziv, String opis, String sestavine, Integer casPriprave) {
        this.id = id;
        this.naziv = naziv;
        this.opis = opis;
        this.sestavine = sestavine;
        this.casPriprave = casPriprave;
    }

    public Recept(Integer id, String naziv, String opis, String sestavine, Integer casPriprave, Kategorija kategorija) {
        this.id = id;
        this.naziv = naziv;
        this.opis = opis;
        this.sestavine = sestavine;
        this.casPriprave = casPriprave;
        this.kategorija = kategorija;
    }

    public Integer getId() {
        return id;
    }

    public void setId(Integer id) {
        this.id = id;
    }

    public String getNaziv() {
        return naziv;
    }

    public void setNaziv(String naziv) {
        this.naziv = naziv;
    }

    public String getOpis() {
        return opis;
    }

    public void setOpis(String opis) {
        this.opis = opis;
    }

    public String getSestavine() {
        return sestavine;
    }

    public void setSestavine(String sestavine) {
        this.sestavine = sestavine;
    }

    public Integer getCasPriprave() {
        return casPriprave;
    }

    public void setCasPriprave(Integer casPriprave) {
        this.casPriprave = casPriprave;
    }

    public Kategorija getKategorija() {
        return kategorija;
    }

    public void setKategorija(Kategorija kategorija) {
        this.kategorija = kategorija;
    }
    public List<Ocena> getOcene() {
        return ocene;
    }
    public void setOcene(List<Ocena> ocene) {
        this.ocene = ocene;
    }

    // Povprečna ocena, zaokrožena na eno decimalko (0.0, če recept še nima ocen).
    // Zaradi imena "get..." se v JSON-u recepta izpiše kot "povprecnaOcena".
    public double getPovprecnaOcena() {
        double povprecje = ocene.stream()
                .mapToInt(Ocena::getVrednost)
                .average()
                .orElse(0.0);
        return Math.round(povprecje * 10) / 10.0;
    }

    // Število ocen recepta. V JSON-u se izpiše kot "steviloOcen".
    public int getSteviloOcen() {
        return ocene.size();
    }

}