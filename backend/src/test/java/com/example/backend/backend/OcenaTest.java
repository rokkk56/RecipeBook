package com.example.backend.backend;

import com.example.backend.backend.Ocena;
import com.example.backend.backend.Recept;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.NullSource;
import org.junit.jupiter.params.provider.ValueSource;

import java.time.LocalDate;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;


@DisplayName("Ocenjevanje: pravila ocene in povprečna ocena recepta")
class OcenaTest {
    private Recept recept;

    //pre4d izvajanjem pripravimo nov prazen recept
    @BeforeEach
    void pripraviRecept(){
        recept = new Recept();
    }

    //1. pozitiven scenarij, vstavljanje vrednosti ocen 1-5
    @ParameterizedTest(name = "ocena {0} je veljavna")
    @ValueSource(ints = {1, 2, 3, 4, 5})
    @DisplayName("Veljavna ocena (1–5) se shrani skupaj z današnjim datumom")
    void veljavnaOcenaSeShrani(int vrednost){
        Ocena ocena = new Ocena(recept, vrednost);

        assertEquals(vrednost, ocena.getVrednost().intValue());
        assertEquals(LocalDate.now(), ocena.getDatum());

    }
    //2. negativni scenarij za vpis ocen
    @ParameterizedTest(name = "ocena {0} je zavrnjena")
    @NullSource
    @ValueSource(ints = {0, 6, -1, 10})
    @DisplayName("Neveljavna ocena vrže IllegalArgumentException z jasnim sporočilom")
    void neveljavnaOcenaJeZavrnjena(Integer vrednost){

        IllegalArgumentException napaka = assertThrows(
                IllegalArgumentException.class,
                () -> new Ocena(recept, vrednost));

        assertEquals("Ocena mora biti od 1 do 5.", napaka.getMessage());
    }
    //3. pozitiven scenarij, uporabnik lahko spremeni oceno
    @Test
    @DisplayName("Sprememba ocene nastavi novo vrednost")
    void spremembaOceneNastaviNovoVrednost(){
        Ocena ocena = new Ocena(recept, 4);
        ocena.spremeni(2);
        assertEquals(2, ocena.getVrednost().intValue());

    }
    //3. negativen scenarij, sprememba ocene na neveljavno vrednost
    @Test
    @DisplayName("Neveljavna sprememba ocene pusti staro vrednost")
    void NeveljavnaSpremebaPustiStaroVrednost(){
        Ocena ocena = new Ocena(recept, 4);
        assertThrows(IllegalArgumentException.class, () -> ocena.spremeni(7));
        assertEquals(4, ocena.getVrednost().intValue());

    }
    //primer: recept brez ocen ima povprečje 0.0 in število ocen 0
    @Test@DisplayName("Recept brez ocen ima povprečje 0.0 in število ocen 0")
    void receptBrezOcen(){
        assertEquals(0.0, recept.getPovprecnaOcena());
        assertEquals(0, recept.getSteviloOcen());
    }
    //pozitiven scenarij, povprečje ocen 5, 4 in 4 je 4,333, zsaokroženo na 4,3
    @Test
    @DisplayName("Povprečna ocena je izračunana iz vseh ocen in je zaokrožena na 1 decimalko")
    void povprecnaOcenaJeZaokrozena(){
        dodajOcene(5, 4, 4);
        assertEquals(4.3, recept.getPovprecnaOcena());
        assertEquals(3, recept.getSteviloOcen());
    }
    // ROBNI PRIMER: 4,25 se mora zaokrožiti navzgor na 4.3 (ne odrezati na 4.2).
    @Test
    @DisplayName("Povprečje 4,25 se zaokroži navzgor na 4.3")
    void zaokrozevanjeNavzgor() {
        dodajOcene(5, 4, 4, 4);

        assertEquals(4.3, recept.getPovprecnaOcena());
    }

    // Pomožna metoda: receptu doda ocene z danimi vrednostmi.
    private void dodajOcene(int... vrednosti) {
        for (int vrednost : vrednosti) {
            recept.getOcene().add(new Ocena(recept, vrednost));
        }
    }
}
