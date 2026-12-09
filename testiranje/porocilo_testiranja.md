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

---

## Testi za registracijo in prijavo
**Odgovorni član** : Anej Filip

### 1. Namen testiranja

V okviru projekta RecipeBook sem izvedel unit testiranje zalednega dela aplikacije. Osredotočil sem se na funkcionalnosti registracije in prijave uporabnikov.

Namen testiranja je bil preveriti pravilno delovanje obeh končnih točk (`/api/auth/register` in `/api/auth/login`), ustrezno shranjevanje in vračanje podatkov ter obravnavo podvojenih uporabniških imen in neveljavnih prijavnih podatkov.

Za izdelavo testov sem uporabil JUnit 5 in Mockito.

### 2. Opis izvedenih testov

Za testiranje razreda `AuthRestEndpoint` sem v `AuthRestEndpointTest` pripravil štiri testne metode (s skupno petimi izvedbami zaradi parametriziranega negativnega scenarija prijave).

| Test | Opis |
|---|---|
| `registracija_uspesna_koUporabniskoImeNeObstaja` | Preveri, ali ob prostem uporabniškem imenu sistem shrani novega uporabnika in vrne status 200 OK. |
| `registracija_napaka_koUporabniskoImeZeObstaja` | Preveri, ali sistem ob že zasedenem uporabniškem imenu vrne napako 400 Bad Request in ne shrani novega zapisa. |
| `prijava_uspesna_obPravilnihPodatkih` | Preveri, ali sistem ob pravilnem uporabniškem imenu in geslu vrne status 200 OK, podatke uporabnika (`UporabnikOdgovor`) in nastavi sejo. |
| `prijava_napaka_obNapacnemGesluAliNeobstoječemUporabniku` | Preveri, ali sistem vrne napako 400 Bad Request ob napačnem geslu za obstoječega uporabnika ali ob neobstoječem uporabniškem imenu. |

Testi pokrivajo pozitivne in negativne scenarije. Poleg HTTP statusnih kod preverjajo tudi vrnjene objekte, klice repozitorija in stanje strežniške seje (`HttpSession`).

### 3. Uporabljene anotacije

Pri pisanju testov sem uporabil naslednje anotacije:

- `@Test`: označuje posamezno testno metodo.
- `@ParameterizedTest`: omogoča večkratno izvedbo istega testa z različnimi nabori vhodnih podatkov.
- `@CsvSource`: podaja vhodne vrednosti za parametrizirani test.
- `@DisplayName`: določa berljiv opis posameznega testa.
- `@ExtendWith(MockitoExtension.class)`: omogoča uporabo Mockito v testih JUnit 5.
- `@Mock`: ustvari lažni objekt za simulacijo repozitorija (`UporabnikRepository`).
- `@InjectMocks`: vstavi lažne odvisnosti v testirani razred (`AuthRestEndpoint`).

### 4. Rezultati testiranja

Vsi testi v `AuthRestEndpointTest` so se izvedli uspešno.

| Rezultat | Število |
|---|---:|
| Skupno število testnih metod | 4 |
| Uspešni testi | 4 |
| Neuspešni testi | 0 |

Testi so se zaključili brez napak. Pri prilagajanju testov po združitvi sprememb na `main` je bilo treba klice metode `prijava` uskladiti z novim podpisom, ki vključuje `HttpSession`, in preverjanje odziva prilagoditi objektu `UporabnikOdgovor`.

### 5. Zaključek

Z unit testi sem preveril ključne pozitivne in negativne scenarije registracije ter prijave uporabnikov. Testiranje je potrdilo, da sistem pravilno registrira nove uporabnike, preprečuje podvojena uporabniška imena, ob uspešni prijavi ustrezno vrne podatke uporabnika ter zavrača nepravilne prijavne podatke.