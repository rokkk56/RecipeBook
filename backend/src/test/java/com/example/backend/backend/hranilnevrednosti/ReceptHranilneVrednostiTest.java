package com.example.backend.backend.hranilnevrednosti;

import com.example.backend.backend.Recept;
import com.example.backend.backend.ReceptRepository;
import com.example.backend.backend.ReceptRestEndpoint;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class ReceptHranilneVrednostiTest {

    @Mock
    private ReceptRepository receptRepository;

    @InjectMocks
    private ReceptRestEndpoint endpoint;

    //1. Preverimo, da dodajanje recepta z veljavnimi hranilnimi vrednostmi vrne 200.
    @Test
    void dodajReceptZVeljavnimiHranilnimiVrednostmi() {
        Recept recept = new Recept();
        recept.setKalorije(500);
        recept.setBeljakovine(25.5);

        when(receptRepository.save(any(Recept.class)))
                .thenAnswer(invocation -> invocation.getArgument(0));

        ResponseEntity<?> odgovor = endpoint.dodajRecept(recept);

        assertEquals(HttpStatus.OK, odgovor.getStatusCode());

        Recept shranjen = (Recept) odgovor.getBody();

        assertNotNull(shranjen);
        assertEquals(500, shranjen.getKalorije());
        assertEquals(25.5, shranjen.getBeljakovine());

        verify(receptRepository).save(recept);
    }

    //2. Preverimo, da dodajanje recepta z negativnimi kalorijami vrne 400.
    @Test
    void dodajReceptNegativneKalorije() {
        Recept recept = new Recept();
        recept.setKalorije(-10);
        recept.setBeljakovine(25.5);

        ResponseEntity<?> odgovor = endpoint.dodajRecept(recept);

        assertEquals(HttpStatus.BAD_REQUEST, odgovor.getStatusCode());
        assertEquals("Kalorije morajo biti med 0 in 5000.", odgovor.getBody());

        verify(receptRepository, never()).save(any(Recept.class));
    }

    //3. Preverimo, da kalorije nad 5000 vrnejo 400.
    @Test
    void dodajReceptPrevisokeKalorije() {
        Recept recept = new Recept();
        recept.setKalorije(5001);
        recept.setBeljakovine(25.5);

        ResponseEntity<?> odgovor = endpoint.dodajRecept(recept);

        assertEquals(HttpStatus.BAD_REQUEST, odgovor.getStatusCode());
        assertEquals("Kalorije morajo biti med 0 in 5000.", odgovor.getBody());

        verify(receptRepository, never()).save(any(Recept.class));
    }

    //4. Preverimo, da negativne beljakovine vrnejo 400.
    @Test
    void dodajReceptNegativneBeljakovine() {
        Recept recept = new Recept();
        recept.setKalorije(500);
        recept.setBeljakovine(-1.0);

        ResponseEntity<?> odgovor = endpoint.dodajRecept(recept);

        assertEquals(HttpStatus.BAD_REQUEST, odgovor.getStatusCode());
        assertEquals("Beljakovine morajo biti med 0 in 1000 g.", odgovor.getBody());

        verify(receptRepository, never()).save(any(Recept.class));
    }

    //5. Preverimo, da beljakovine nad 1000 g vrnejo 400.
    @Test
    void dodajReceptPrevisokeBeljakovine() {
        Recept recept = new Recept();
        recept.setKalorije(500);
        recept.setBeljakovine(1001.0);

        ResponseEntity<?> odgovor = endpoint.dodajRecept(recept);

        assertEquals(HttpStatus.BAD_REQUEST, odgovor.getStatusCode());
        assertEquals("Beljakovine morajo biti med 0 in 1000 g.", odgovor.getBody());

        verify(receptRepository, never()).save(any(Recept.class));
    }

    //6. Preverimo, da prazne hranilne vrednosti ne povzročijo napake.
    @Test
    void dodajReceptPrazneHranilneVrednosti() {
        Recept recept = new Recept();
        recept.setKalorije(null);
        recept.setBeljakovine(null);

        when(receptRepository.save(any(Recept.class)))
                .thenAnswer(invocation -> invocation.getArgument(0));

        ResponseEntity<?> odgovor = endpoint.dodajRecept(recept);

        assertEquals(HttpStatus.OK, odgovor.getStatusCode());

        Recept shranjen = (Recept) odgovor.getBody();

        assertNotNull(shranjen);
        assertNull(shranjen.getKalorije());
        assertNull(shranjen.getBeljakovine());

        verify(receptRepository).save(recept);
    }

    //7. Preverimo, da urejanje recepta z neveljavnimi kalorijami vrne 400.
    @Test
    void posodobiReceptNeveljavneKalorije() {
        Recept recept = new Recept();
        recept.setKalorije(5001);
        recept.setBeljakovine(25.5);

        ResponseEntity<?> odgovor = endpoint.posodobiRecept(1, recept);

        assertEquals(HttpStatus.BAD_REQUEST, odgovor.getStatusCode());
        assertEquals("Kalorije morajo biti med 0 in 5000.", odgovor.getBody());

        verifyNoInteractions(receptRepository);
    }

    //8. Preverimo, da urejanje recepta z neveljavnimi beljakovinami vrne 400.
    @Test
    void posodobiReceptNeveljavneBeljakovine() {
        Recept recept = new Recept();
        recept.setKalorije(500);
        recept.setBeljakovine(1001.0);

        ResponseEntity<?> odgovor = endpoint.posodobiRecept(1, recept);

        assertEquals(HttpStatus.BAD_REQUEST, odgovor.getStatusCode());
        assertEquals("Beljakovine morajo biti med 0 in 1000 g.", odgovor.getBody());

        verifyNoInteractions(receptRepository);
    }

    //9. Preverimo, da urejanje recepta z veljavnimi hranilnimi vrednostmi vrne 200.
    @Test
    void posodobiReceptVeljavneHranilneVrednosti() {
        Recept obstojeciRecept = new Recept();
        Recept noviRecept = new Recept();
        noviRecept.setKalorije(500);
        noviRecept.setBeljakovine(25.5);

        when(receptRepository.findById(1))
                .thenReturn(java.util.Optional.of(obstojeciRecept));
        when(receptRepository.save(any(Recept.class)))
                .thenAnswer(invocation -> invocation.getArgument(0));

        ResponseEntity<?> odgovor = endpoint.posodobiRecept(1, noviRecept);

        assertEquals(HttpStatus.OK, odgovor.getStatusCode());

        Recept shranjen = (Recept) odgovor.getBody();

        assertNotNull(shranjen);
        assertEquals(500, shranjen.getKalorije());
        assertEquals(25.5, shranjen.getBeljakovine());

        verify(receptRepository).save(obstojeciRecept);
    }
}