# Uporabniške zgodbe 2 – RecipeBook
## US-06: Ocenjevanje recepta z zvezdicami

**Odgovorni član:** Neža Kamenicki

**Ocenjena zahtevnost:** 5 točk

**Primer uporabe:** PU6 Ocenjevanje receptov

**Uporabniška zgodba:**

Kot uporabnik RecipeBook želim recept oceniti z oceno od 1 do 5 zvezdic in svojo oceno pozneje spremeniti ali odstraniti, da drugim uporabnikom pokažem, kako dober je recept.

**Sprejemni kriteriji:**

**AC-1:** Oddaja ocene
- Given: Uporabnik je na seznamu receptov in recepta »Pica« še ni ocenil.
- When: Pri receptu »Pica« klikne četrto zvezdico.
- Then: Prve štiri zvezdice se obarvajo, izpiše se sporočilo »Hvala za oceno!« in ocena ostane obarvana tudi po osvežitvi strani.

**AC-2:** Sprememba ocene
- Given: Uporabnik je recept »Lazanja« že ocenil s štirimi zvezdicami.
- When: Klikne drugo zvezdico.
- Then: Obarvani sta prvi dve zvezdici, izpiše se »Hvala za oceno!«, število ocen recepta pa ostane enako.

**AC-3:** Odstranitev ocene
- Given: Uporabnik je recept »Lazanja« že ocenil.
- When: Klikne »Odstrani mojo oceno«.
- Then: Zvezdice za oceno so prazne, število ocen recepta se zmanjša za 1 in izpiše se »Ocena je bila odstranjena.«

**AC-4:** Neveljavna ocena
- Given: Uporabnik pošlje oceno, ki ni celo število od 1 do 5 (npr. 0 ali 7).
- When: Sistem oceno prejme.
- Then: Ocena se ne shrani in prikaže se sporočilo »Ocena mora biti od 1 do 5.«

**AC-5:** Strežnik ni dosegljiv
- Given: Strežnik ni dosegljiv.
- When: Uporabnik klikne zvezdico pri receptu.
- Then: Ocena se ne shrani, zvezdice ostanejo kot pred klikom in izpiše se »Ocene trenutno ni mogoče shraniti.«

**AC-6:** Ocenjevanje izbrisanega recepta
- Given: Recept je bil medtem izbrisan, uporabnik pa ga še vidi na seznamu.
- When: Klikne zvezdico pri tem receptu.
- Then: Izpiše se »Recept ne obstaja več.« in recept izgine s seznama.

**Podrobnosti implementacije:**

- Backend: nova entiteta `Ocena` (`id`, `vrednost`, `datum`, `recept`) z metodo `spremeni(vrednost)`, ki preveri, da je vrednost celo število od 1 do 5, sicer vrže `IllegalArgumentException`. Meji sta zapisani v konstantah `NAJNIZJA_OCENA` in `NAJVISJA_OCENA`.
- Med `Recept` in `Ocena` je kompozicija, kot v razrednem diagramu: `Recept` ima seznam ocen z `cascade = CascadeType.REMOVE`, zato se ob izbrisu recepta izbrišejo tudi njegove ocene.
- Napake: neveljavna vrednost vrne sporočilo z opisom napake.
- Frontend: servis `ocenaService.js` s funkcijami `dodajOceno`, `spremeniOceno` in `izbrisiOceno` ter komponenta `OcenaZvezdice.js` s petimi zvezdicami, predogledom ob premiku miške, gumbom »Odstrani mojo oceno« in sporočili o uspehu ali napaki. Komponenta je prikazana v kartici vsakega recepta.

**GitHub Issue:**
https://github.com/rokkk56/RecipeBook/issues/16

**Podnaloge:**
TASK-6:1 Komponenta ocenjevanja https://github.com/rokkk56/RecipeBook/issues/15#issue-6718818554
TASK-6:2 Dodajanje ocene 

## US-07: Prikaz povprečne ocene recepta

**Odgovorni član:** Neža Kamenicki

**Ocenjena zahtevnost:** 3 točke

**Uporabniška zgodba:**

Kot uporabnik RecipeBook želim pri vsakem receptu videti povprečno oceno in število ocen, da lažje izberem dober recept.

**Sprejemni kriteriji:**

**AC-1:** Prikaz povprečne ocene
- Given: Recept »Lazanja« ima ocene 5, 4 in 4.
- When: Uporabnik odpre seznam receptov.
- Then: Pri receptu »Lazanja« so obarvane štiri zvezdice in izpisano je »4,3 (3 ocene)«.

**AC-2:** Recept brez ocen
- Given: Recept »Palačinke« še nima nobene ocene.
- When: Uporabnik odpre seznam receptov.
- Then: Pri receptu so vse zvezdice prazne in izpisano je »Še ni ocen«.

**AC-3:** Posodobitev po oddani oceni
- Given: Recept ima povprečno oceno »4,0 (1 ocena)«.
- When: Uporabnik recept oceni z dvema zvezdicama.
- Then: Brez osveževanja strani se izpiše »3,0 (2 oceni)«.

**AC-4:** Napaka pri nalaganju
- Given: Strežnik ni dosegljiv.
- When: Uporabnik odpre seznam receptov.
- Then: Ocene se ne prikažejo, izpiše pa se sporočilo »Receptov trenutno ni mogoče naložiti«.

**Podrobnosti implementacije:**

- Backend: v entiteti `Recept` sta novi metodi `getPovprecnaOcena()` (povprečje vseh ocen, zaokroženo na eno decimalko, oziroma 0.0, če ocen ni) in `getSteviloOcen()`. Ustrezata metodi `Recept.povprecnaOcena()` iz razrednega diagrama.
- Frontend: komponenta `OcenaZvezdice.js` izriše pet zvezdic, od katerih je obarvanih toliko, kolikor znaša zaokroženo povprečje, ter povprečje z decimalno vejico in število ocen. Pravilno slovensko obliko (ocena, oceni, ocene, ocen) vrne funkcija `besediloStevilaOcen`.
- Po vsaki oddaji, spremembi ali odstranitvi ocene komponenta pokliče `naloziRecepte()` iz `App.js`, zato se povprečje takoj posodobi.

**GitHub Issue:**
https://github.com/rokkk56/RecipeBook/issues/18#issue-6718949952
**Podnaloge:**
TASK-7:1 Izračun povprečne ocene https://github.com/rokkk56/RecipeBook/issues/19
TASK-7:2 Prikaz povpr. ocene https://github.com/rokkk56/RecipeBook/issues/20


## US-08: Dodajanje in prikaz komentarjev prijavljenih uporabnikov

**Odgovorni član:** Rok Kokot Selinšek

**Uporabniška zgodba:**

Kot prijavljen uporabnik RecipeBook želim dodati komentar k posameznemu receptu in pregledovati komentarje drugih uporabnikov, da lahko izrazim svoje mnenje ter z drugimi delim svoje izkušnje in nasvete glede priprave jedi.

**Sprejemni kriteriji:**

**AC-01:** Prikaz komentarjev

- Given: Prijavljen uporabnik odpre recept.
- When: Stran oziroma prikaz recepta se naloži.
- Then: Pod receptom se prikažejo vsi komentarji, ki pripadajo temu receptu.

**AC-02:** Dodajanje komentarja

- Given: Prijavljen uporabnik pregleduje izbrani recept.
- When: Vpiše komentar in klikne gumb »Dodaj komentar«.
- Then: Komentar se shrani v podatkovno bazo in prikaže pod pripadajočim receptom.

**AC-03:** Prikaz avtorja komentarja

- Given: Recept vsebuje komentarje različnih uporabnikov.
- When: Prijavljen uporabnik pregleda komentarje.
- Then: Ob vsakem komentarju se prikaže ime uporabnika, ki ga je objavil.

**AC-04:** Prazno besedilo komentarja

- Given: Prijavljen uporabnik želi dodati komentar.
- When: Poskuša oddati prazen komentar ali komentar, ki vsebuje samo presledke.
- Then: Komentar se ne shrani in prikaže se ustrezno opozorilo.

**AC-05:** Omejitev dolžine komentarja

- Given: Prijavljen uporabnik piše komentar.
- When: Vnese več kot 1000 znakov.
- Then: Sistem prepreči oddajo komentarja, ki presega dovoljeno dolžino.

**AC-06:** Prikaz komentarjev ob osvežitvi strani

- Given: Prijavljen uporabnik je uspešno dodal komentar.
- When: Osveži stran z receptom.
- Then: Prej dodani komentar ostane prikazan pod ustreznim receptom.


**AC-07:** Napaka pri dodajanju komentarja

- Given: Pri shranjevanju komentarja pride do napake.
- When: Prijavljen uporabnik odda komentar.
- Then: Komentar se ne prikaže kot uspešno dodan in uporabniku se prikaže obvestilo o napaki.

**Podrobnosti implementacije:**

- Pod vsakim receptom bo prikazan seznam komentarjev, ki pripadajo temu receptu.
- Prijavljen uporabnik bo lahko v besedilno polje vpisal svoj komentar in ga oddal s klikom na gumb »Dodaj komentar«.
- Vsak komentar bo povezan z receptom, pod katerim je bil objavljen.
- Ob komentarju bodo prikazani ime njegovega avtorja, datum objave in besedilo komentarja.
- Komentarji bodo shranjeni v podatkovni bazi PostgreSQL.
- Backend bo omogočal pridobivanje komentarjev za posamezen recept in dodajanje novih komentarjev.
- Sistem ne bo dovolil shranjevanja praznih komentarjev.
- Največja dovoljena dolžina komentarja bo 1000 znakov.
- Po uspešni objavi se bo novi komentar takoj prikazal v seznamu komentarjev.
- Komentarji bodo ostali shranjeni tudi po osvežitvi strani.
- Če pride do napake pri nalaganju ali shranjevanju komentarjev, bo uporabnik obveščen o napaki.
- Dodajanje komentarjev bo na voljo samo prijavljenim uporabnikom.

**GitHub Issue:**

- [US-8: Dodajanje in prikaz komentarjev prijavljenih uporabnikov](https://github.com/rokkk56/RecipeBook/issues/22)

**Podnaloge:**

- [TASK-08.1: Implementacija entitete Komentar](https://github.com/rokkk56/RecipeBook/issues/23)
- [TASK-08.2: Implementacija REST API za komentarje](https://github.com/rokkk56/RecipeBook/issues/24)
- [TASK-08.3: Implementacija prikaza komentarjev v React](https://github.com/rokkk56/RecipeBook/issues/25)
- [TASK-08.4: Implementacija obrazca za dodajanje komentarjev](https://github.com/rokkk56/RecipeBook/issues/26)

## US-02: Registracija

### Opis uporabniške zgodbe
Kot nov obiskovalec se želim lahko registrirati v aplikacijo z izbiro uporabniškega imena in gesla, da si ustvarim svoj račun in lahko kasneje dostopam do sistema.

### Odgovorni član skupine
- Anej FIlip

### Ocenjena zahtevnost naloge
- 3 story pointi

### Sprejemni kriteriji

* **Uspešen scenarij (Uspešna registracija):**
  - Uporabnik vnese veljavno uporabniško ime in geslo ter klikne gumb za registracijo.
  - Sistem shrani novega uporabnika v bazo ter preusmeri uporabnika na prijavno stran obdan z ustreznim obvestilom o uspehu.

* **Scenarij napake (Uporabniško ime že obstaja):**
  - Uporabnik vnese uporabniško ime, ki je v bazi že zasedeno.
  - Sistem zavrne registracijo in izpiše ustrezno opozorilo.

* **Scenarij napake (Neveljavni podatki / prazna polja):**
  - Uporabnik pusti polja prazna ali vnese prekratko geslo.
  - Sistem prepreči oddajo in opozori na napake v vnosu.

### Podrobnosti implementacije
- **Backend:** 
  - Ustvaritev entitete `User` (uporabniško ime, šifrirano geslo) in ustrezne tabele v PostgreSQL bazi.
  - Implementacija repozitorija (`UserRepository`) za podatkovne operacije.
  - Varno shranjevanje gesel z uporabo zgoščevanja (npr. `BCryptPasswordEncoder`).
  - Vzpostavitev REST endpointa `POST /api/auth/register` za sprejem in obdelavo novega uporabnika.

- **Frontend:** 
  - Izdelava obrazca in komponente za registracijo v Reactu (`Register.js`).
  - Upravljanje lokalnega stanja vnosa (`useState`) ter validacija podatkov.
  - Povezava s servisom za pošiljanje HTTP POST zahtevkov na zaledje.
  - Implementacija obvestil o uspehu/napakah ter samodejna preusmeritev na prijavno stran ob uspehu.

**GitHub Issue:**

- [US-04: Registracija](https://github.com/rokkk56/RecipeBook/issues/12)

## US-03: Prijava/odjava

### Opis uporabniške zgodbe
Kot registriran uporabnik se želim lahko prijaviti v aplikacijo z ustreznimi podatki in se iz nje varno odjaviti, da lahko nadzorujem svojo sejo in dostopam do personaliziranih funkcij sistema.

### Odgovorni član skupine
- Anej Filip

### Ocenjena zahtevnost naloge
- 5 story pointov

### Sprejemni kriteriji

* **Uspešen scenarij (Prijava):**
  - Uporabnik na prijavni strani vnese veljavno uporabniško ime in geslo ter klikne gumb "Prijava".
  - Sistem preveri podatke, ustvari sejo, preusmeri uporabnika na domačo stran ter v zgornjem delu vmesnika prikaže pozdrav in gumb "Odjava".

* **Uspešen scenarij (Odjava):**
  - Prijavljen uporabnik klikne gumb "Odjava".
  - Sistem uniči sejo, počisti lokalno stanje in preusmeri uporabnika nazaj na prijavno stran.

* **Scenarij napake (Napačni podatki pri prijavi):**
  - Uporabnik vnese napačno geslo ali neobstoječe uporabniško ime in klikne "Prijava".
  - Sistem zavrne prijavo ter v vmesniku izpiše jasno opozorilo (npr. *"Napačno uporabniško ime ali geslo"*), uporabnik pa ostane na prijavni strani.

* **Scenarij napake (Prazna polja):**
  - Uporabnik poskuša oddati prazno prijavno formo.
  - Sistem prepreči oddajo in opozori na obvezna polja.

### Podrobnosti implementacije
- **Backend:** Implementacija REST endpointov za prijavo in odjavo z ustreznim upravljanjem sej ter povezavo s tabelo uporabnikov v PostgreSQL bazi.
- **Frontend:** Izdelava komponente za prijavo, upravljanje stanja prijavljenega uporabnika (`useState` / Context) ter zaščita poti za neregistrirane uporabnike.

**GitHub Issue:**

- [US-5: Prijava in odjava](https://github.com/rokkk56/RecipeBook/issues/13)