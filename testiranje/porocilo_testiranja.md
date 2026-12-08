# Poročilo o unit testiranju

## Testi za komentiranje
**Odgovorni član** : Rok Kokot
### 1. Namen testiranja

V okviru projekta RecipeBook sem izvedel unit testiranje zalednega dela aplikacije. Osredotočil sem se na funkcionalnost komentiranja receptov.

Namen testiranja je bil preveriti pravilnost pridobivanja in dodajanja komentarjev ter obravnavo različnih napak in neveljavnih vnosov.

Za izdelavo testov sem uporabil JUnit 5 in Mockito.

### 2. Opis izvedenih testov

Za testiranje razreda `KomentarRestEndpoint` sem pripravil šest unit testov.

| Test | Opis |
|---|---|
| `vsiKomentarjiObstojecReceptVrneKomentarje` | Preveri, ali sistem uspešno vrne komentarje obstoječega recepta. |
| `vsiKomentarjiNeobstojecReceptVrne404` | Preveri, ali sistem vrne napako 404, kadar recept ne obstaja. |
| `dodajKomentarPrijavljenUporabnikVrne201` | Preveri, ali lahko prijavljen uporabnik uspešno objavi komentar. |
| `dodajKomentarNeprijavljenUporabnikVrne401` | Preveri, ali sistem zavrne objavo komentarja neprijavljenega uporabnika. |
| `dodajKomentarPrazenKomentarVrne400` | Preveri, ali sistem zavrne prazen komentar. |
| `dodajKomentarPredolgKomentarVrne400` | Preveri, ali sistem zavrne komentar, ki presega omejitev 1000 znakov. |

Testi pokrivajo pozitivne in negativne scenarije. Poleg statusnih kod preverjajo tudi pravilnost vsebine komentarja, avtorja in povezave z receptom.

### 3. Uporabljene anotacije

Pri pisanju testov sem uporabil naslednje anotacije:

- `@Test`: označuje posamezno testno metodo.
- `@ExtendWith(MockitoExtension.class)`: omogoča uporabo Mockito v testih JUnit 5.
- `@Mock`: ustvari lažne objekte za simulacijo odvisnosti.
- `@InjectMocks`: vstavi lažne odvisnosti v testirani razred.

### 4. Rezultati testiranja
Vseh šest testov se je izvedlo uspešno.

| Rezultat | Število |
|---|---:|
| Skupno število testov | 6 |
| Uspešni testi | 6 |
| Neuspešni testi | 0 |

Testi so se zaključili brez napak. Med testiranjem ni bilo odkritih napak v preverjenih scenarijih, ki bi zahtevale spremembe kode.

### 5. Zaključek

Z unit testi sem preveril ključne scenarije funkcionalnosti komentiranja receptov. Testiranje je potrdilo, da sistem pravilno pridobiva komentarje, omogoča njihovo objavo prijavljenim uporabnikom ter zavrača neveljavne vnose in poskuse objave neprijavljenih uporabnikov.