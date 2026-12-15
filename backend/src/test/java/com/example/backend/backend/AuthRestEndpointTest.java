package com.example.backend.backend;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.mock.web.MockHttpSession;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class AuthRestEndpointTest {

    @Mock
    private UporabnikRepository uporabnikRepository;

    @InjectMocks
    private AuthRestEndpoint authRestEndpoint;

    @Test
    @DisplayName("Uspešna registracija novega uporabnika vrne HTTP 200 in shrani uporabnika")
    void registracija_uspesna_koUporabniskoImeNeObstaja() {
        // Priprava (Arrange)
        Uporabnik novUporabnik = new Uporabnik("ana", "ana@primer.si", "geslo123");
        Uporabnik shranjenUporabnik = new Uporabnik("ana", "ana@primer.si", "geslo123");
        shranjenUporabnik.setId(1);

        when(uporabnikRepository.findByUsername("ana")).thenReturn(Optional.empty());
        when(uporabnikRepository.save(any(Uporabnik.class))).thenReturn(shranjenUporabnik);

        // Izvedba (Act)
        ResponseEntity<?> odgovor = authRestEndpoint.registracija(novUporabnik);

        // Preverjanje (Assert)
        assertEquals(HttpStatus.OK, odgovor.getStatusCode());
        assertNotNull(odgovor.getBody());
        assertTrue(odgovor.getBody() instanceof Uporabnik);
        assertEquals("ana", ((Uporabnik) odgovor.getBody()).getUsername());
        verify(uporabnikRepository, times(1)).save(novUporabnik);
    }

    @Test
    @DisplayName("Neuspešna registracija vrne HTTP 400, če uporabniško ime že obstaja")
    void registracija_napaka_koUporabniskoImeZeObstaja() {
        // Priprava (Arrange)
        Uporabnik obstojeci = new Uporabnik("ana", "obstojeci@primer.si", "staroGeslo");
        Uporabnik novPoskus = new Uporabnik("ana", "nov@primer.si", "novoGeslo");

        when(uporabnikRepository.findByUsername("ana")).thenReturn(Optional.of(obstojeci));

        // Izvedba (Act)
        ResponseEntity<?> odgovor = authRestEndpoint.registracija(novPoskus);

        // Preverjanje (Assert)
        assertEquals(HttpStatus.BAD_REQUEST, odgovor.getStatusCode());
        assertEquals("Uporabniško ime je že zasedeno.", odgovor.getBody());
        verify(uporabnikRepository, never()).save(any());
    }

    @Test
    @DisplayName("Uspešna prijava vrne HTTP 200 in UporabnikOdgovor ob pravilnih podatkih")
    void prijava_uspesna_obPravilnihPodatkih() {
        Uporabnik vBazi = new Uporabnik("marko", "marko@primer.si", "varnoGeslo");
        vBazi.setId(2);
        Uporabnik zahtevaZaPrijavo = new Uporabnik();
        zahtevaZaPrijavo.setUsername("marko");
        zahtevaZaPrijavo.setPassword("varnoGeslo");
        MockHttpSession session = new MockHttpSession();

        when(uporabnikRepository.findByUsername("marko")).thenReturn(Optional.of(vBazi));

        ResponseEntity<?> odgovor = authRestEndpoint.prijava(zahtevaZaPrijavo, session);

        assertEquals(HttpStatus.OK, odgovor.getStatusCode());
        assertTrue(odgovor.getBody() instanceof AuthRestEndpoint.UporabnikOdgovor);
        AuthRestEndpoint.UporabnikOdgovor telo = (AuthRestEndpoint.UporabnikOdgovor) odgovor.getBody();
        assertEquals("marko", telo.getUsername());
        assertEquals("marko", session.getAttribute("username"));
    }

    @ParameterizedTest(name = "Neuspešna prijava za uporabnika ''{0}'' in geslo ''{1}''")
    @CsvSource({
            "marko, napacnoGeslo",
            "neobstoječi, katerokoliGeslo"
    })
    @DisplayName("Neuspešna prijava vrne HTTP 400 ob napačnem geslu ali neobstoječem uporabniku")
    void prijava_napaka_obNapacnemGesluAliNeobstoječemUporabniku(String vneseniUsername, String vnesenoGeslo) {
        // Priprava (Arrange)
        Uporabnik vBazi = new Uporabnik("marko", "marko@primer.si", "varnoGeslo");
        Uporabnik zahtevaZaPrijavo = new Uporabnik();
        zahtevaZaPrijavo.setUsername(vneseniUsername);
        zahtevaZaPrijavo.setPassword(vnesenoGeslo);
        MockHttpSession session = new MockHttpSession();

        if ("marko".equals(vneseniUsername)) {
            when(uporabnikRepository.findByUsername("marko")).thenReturn(Optional.of(vBazi));
        } else {
            when(uporabnikRepository.findByUsername(vneseniUsername)).thenReturn(Optional.empty());
        }

        // Izvedba (Act)
        ResponseEntity<?> odgovor = authRestEndpoint.prijava(zahtevaZaPrijavo, session);

        // Preverjanje (Assert)
        assertEquals(HttpStatus.BAD_REQUEST, odgovor.getStatusCode());
        assertEquals("Napačno uporabniško ime ali geslo.", odgovor.getBody());
        assertNull(session.getAttribute("username"));
    }
}