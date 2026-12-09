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


---

## Testi za ocenjevanje
**Odgovorni član** : Neža Kamenicki
### 1. Namen testiranja

V okviru projekta RecipeBook sem izvedla unit testiranje zalednega dela aplikacije. Osredotočila sem se na funkcionalnost ocenjevanja receptov.

Namen testiranja je bil preveriti, ali sistem sprejme samo veljavne ocene od 1 do 5, ali pravilno zavrne neveljavne vrednosti ter ali pravilno izračuna povprečno oceno recepta.

Za izdelavo testov sem uporabila JUnit 5.

### 2. Opis izvedenih testov

Za testiranje razredov `Ocena` in `Recept` sem pripravila sedem unit testov v razredu `OcenaTest`.

| Test | Opis |
|---|---|
| `veljavnaOcenaSeShrani` | Preveri, ali sistem sprejme vsako veljavno oceno od 1 do 5 in ji nastavi današnji datum. Test se izvede za vrednosti 1, 2, 3, 4 in 5. |
| `neveljavnaOcenaJeZavrnjena` | Preveri, ali sistem zavrne oceno izven območja 1–5 ali brez vrednosti in vrne sporočilo »Ocena mora biti od 1 do 5.«. Test se izvede za vrednosti `null`, 0, 6, -1 in 10. |
| `spremembaOceneNastaviNovoVrednost` | Preveri, ali lahko uporabnik obstoječo oceno spremeni (iz 4 v 2). |
| `neveljavnaSpremembaPustiStaroVrednost` | Preveri, ali neveljavna sprememba ocene (7) pusti obstoječo oceno nespremenjeno. |
| `receptBrezOcen` | Preveri, ali ima recept brez ocen povprečno oceno 0.0 in 0 ocen. |
| `povprecnaOcenaJeZaokrozena` | Preveri, ali je povprečje ocen 5, 4 in 4 pravilno izračunano in zaokroženo na 4.3 ter ali je število ocen 3. |
| `zaokrozevanjeNavzgor` | Preveri, ali se povprečje 4,25 pravilno zaokroži navzgor na 4.3. |

Testi pokrivajo pozitivne in negativne scenarije ter robne primere. Preverjanje ocene je v backendu pomembno, ker lahko API kdo pokliče tudi mimo frontenda (npr. prek Swaggerja ali Postmana), zato mora backend sam zavrniti neveljavne ocene.

### 3. Uporabljene anotacije

Pri pisanju testov sem uporabila naslednje anotacije:

- `@Test`: označuje posamezno testno metodo.
- `@ParameterizedTest`: isti test se izvede večkrat z različnimi vhodnimi vrednostmi.
- `@ValueSource`: poda vrednosti za parametriziran test (npr. 1, 2, 3, 4, 5).
- `@NullSource`: parametriziranemu testu poda vrednost `null`.
- `@BeforeEach`: pred vsakim testom pripravi nov recept, da so testi med seboj neodvisni.
- `@DisplayName`: testom in testnemu razredu da berljivo ime, ki se izpiše v rezultatih.

### 4. Rezultati testiranja
Vseh sedem testov se je izvedlo uspešno. Ker se parametrizirana testa izvedeta za vsako vrednost posebej, je JUnit izvedel 15 testnih primerov.

| Rezultat | Število |
|---|---:|
| Skupno število testov | 7 (15 izvedb) |
| Uspešni testi | 7 (15 izvedb) |
| Neuspešni testi | 0 |

Testi so se zaključili brez napak. Med testiranjem ni bilo odkritih napak v preverjenih scenarijih, ki bi zahtevale spremembe kode.

### 5. Zaključek

Z unit testi sem preverila ključne scenarije funkcionalnosti ocenjevanja receptov. Testiranje je potrdilo, da sistem sprejme samo ocene od 1 do 5, zavrne neveljavne in manjkajoče vrednosti, ob neveljavni spremembi ohrani obstoječo oceno ter pravilno izračuna in zaokroži povprečno oceno recepta.