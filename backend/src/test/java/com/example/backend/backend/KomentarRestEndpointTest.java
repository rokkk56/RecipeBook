package com.example.backend.backend;

import jakarta.servlet.http.HttpSession;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;

import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class KomentarRestEndpointTest {

    @Mock
    private KomentarRepository komentarRepository;

    @Mock
    private ReceptRepository receptRepository;

    @Mock
    private HttpSession seja;

    @InjectMocks
    private KomentarRestEndpoint endpoint;

    // 1. Preverimo pridobivanje komentarjev obstoječega recepta.
    @Test
    void vsiKomentarjiObstojecReceptVrneKomentarje() {
        Integer receptId = 1;
        Komentar komentar = new Komentar();
        komentar.setBesedilo("Odličen recept!");

        when(receptRepository.existsById(receptId)).thenReturn(true);
        when(komentarRepository.findByReceptIdOrderByDatumObjaveAsc(receptId))
                .thenReturn(List.of(komentar));

        ResponseEntity<?> odgovor = endpoint.vsiKomentarji(receptId);

        assertEquals(HttpStatus.OK, odgovor.getStatusCode());
        assertEquals(List.of(komentar), odgovor.getBody());
    }

    // 2. Preverimo, da neobstoječ recept vrne 404.
    @Test
    void vsiKomentarjiNeobstojecReceptVrne404() {
        Integer receptId = 99;

        when(receptRepository.existsById(receptId)).thenReturn(false);

        ResponseEntity<?> odgovor = endpoint.vsiKomentarji(receptId);

        assertEquals(HttpStatus.NOT_FOUND, odgovor.getStatusCode());
        verifyNoInteractions(komentarRepository);
    }

    // 3. Preverimo uspešno dodajanje komentarja prijavljenega uporabnika.
    @Test
    void dodajKomentarPrijavljenUporabnikVrne201() {
        Integer receptId = 1;
        String username = "testniUporabnik";

        Recept recept = new Recept();
        Komentar komentar = new Komentar();
        komentar.setBesedilo("  Zelo dobro!  ");

        when(receptRepository.existsById(receptId)).thenReturn(true);
        when(seja.getAttribute("username")).thenReturn(username);
        when(receptRepository.findById(receptId)).thenReturn(Optional.of(recept));
        when(komentarRepository.save(any(Komentar.class)))
                .thenAnswer(invocation -> invocation.getArgument(0));

        ResponseEntity<?> odgovor =
                endpoint.dodajKomentar(receptId, komentar, seja);

        assertEquals(HttpStatus.CREATED, odgovor.getStatusCode());

        Komentar shranjen = (Komentar) odgovor.getBody();

        assertNotNull(shranjen);
        assertEquals("Zelo dobro!", shranjen.getBesedilo());
        assertEquals(username, shranjen.getAvtor());
        assertSame(recept, shranjen.getRecept());

        verify(komentarRepository).save(komentar);
    }

    // 4. Preverimo, da neprijavljen uporabnik ne more dodati komentarja.
    @Test
    void dodajKomentarNeprijavljenUporabnikVrne401() {
        Integer receptId = 1;
        Komentar komentar = new Komentar();
        komentar.setBesedilo("Poskus komentarja");

        when(receptRepository.existsById(receptId)).thenReturn(true);
        when(seja.getAttribute("username")).thenReturn(null);

        ResponseEntity<?> odgovor =
                endpoint.dodajKomentar(receptId, komentar, seja);

        assertEquals(HttpStatus.UNAUTHORIZED, odgovor.getStatusCode());
        verify(komentarRepository, never()).save(any(Komentar.class));
    }

    // 5. Preverimo zavrnitev praznega komentarja.
    @Test
    void dodajKomentarPrazenKomentarVrne400() {
        Integer receptId = 1;
        Komentar komentar = new Komentar();
        komentar.setBesedilo("   ");

        when(receptRepository.existsById(receptId)).thenReturn(true);

        ResponseEntity<?> odgovor =
                endpoint.dodajKomentar(receptId, komentar, seja);

        assertEquals(HttpStatus.BAD_REQUEST, odgovor.getStatusCode());
        verify(komentarRepository, never()).save(any(Komentar.class));
    }

    // 6. Preverimo zavrnitev komentarja, daljšega od 1000 znakov.
    @Test
    void dodajKomentarPredolgKomentarVrne400() {
        Integer receptId = 1;
        Komentar komentar = new Komentar();
        komentar.setBesedilo("a".repeat(1001));

        when(receptRepository.existsById(receptId)).thenReturn(true);

        ResponseEntity<?> odgovor =
                endpoint.dodajKomentar(receptId, komentar, seja);

        assertEquals(HttpStatus.BAD_REQUEST, odgovor.getStatusCode());
        verify(komentarRepository, never()).save(any(Komentar.class));
    }
}