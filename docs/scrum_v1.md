## User story 9 – Hranilna vrednost

**Člani skupine:** Rok Kokot Selinšek, Neža Kamenicki, Anej Filip

**Uporabniška zgodba:**

Kot uporabnik želim spremljati hranilno vrednost posameznih receptov (npr. kalorije, beljakovine, ogljikove hidrate in maščobe), da lahko izbiram obroke glede na svoje prehranske cilje.

### Sprejemni kriteriji

**AC-1:** Vnos hranilnih vrednosti
- Given: Uporabnik je na obrazcu za dodajanje recepta.
- When: Poleg ostalih podatkov vpiše 450 kcal, 30 g beljakovin na porcijo ter recept shrani.
- Then: Recept se shrani in na njegovi kartici so prikazane vpisane hranilne vrednosti.

**AC-2:** Neveljavna hranilna vrednost
- Given: Uporabnik je na obrazcu za dodajanje ali urejanje recepta.
- When: Pri kalorijah vpiše negativno število (npr. -100) ali vrednost, večjo od 5000, in recept poskusi shraniti.
- Then: Recept se ne shrani, ob polju pa se izpiše sporočilo »Kalorije morajo biti med 0 in 5000.«

**AC-3:** Recept brez hranilnih vrednosti
- Given: Recept nima vpisanih hranilnih vrednosti (npr. recept, dodan pred to funkcionalnostjo).
- When: Uporabnik odpre seznam receptov.
- Then: Na kartici recepta piše »Hranilne vrednosti niso podane«, recept pa je normalno prikazan.

**AC-4:** Urejanje hranilnih vrednosti
- Given: Recept ima vpisanih 450 kcal.
- When: Uporabnik recept uredi, kalorije spremeni na 380 in shrani.
- Then: Na kartici recepta je prikazano 380 kcal.

**AC-5:** Filtriranje po kalorijah in beljakovinah
- Given: V zbirki so recepti s 300, 450 in 700 kcal.
- When: Uporabnik v filtru nastavi »Največ 500 kcal«.
- Then: Prikazana sta samo recepta s 300 in 450 kcal. Enako deluje filter »Vsaj X g beljakovin«.

**AC-6:** Ni receptov, ki ustrezajo filtru
- Given: Noben recept nima manj kot 200 kcal.
- When: Uporabnik nastavi filter »Največ 200 kcal«.
- Then: Izpiše se sporočilo »Ni receptov, ki bi ustrezali izbranim hranilnim vrednostim.«

**AC-7:** Razvrščanje po hranilnih vrednostih
- Given: Uporabnik je na seznamu receptov.
- When: Izbere razvrščanje »Najmanj kalorij«.
- Then: Recepti so razvrščeni od najmanj do največ kalorij, recepti brez podatka o kalorijah pa so na koncu seznama.

**AC-8:** Dnevna vsota v tedenskem jedilniku
- Given: V jedilniku sta za sredo izbrana zajtrk s 300 kcal in kosilo s 600 kcal.
- When: Uporabnik odpre tedenski jedilnik.
- Then: Pri sredi je izpisana dnevna vsota 900 kcal ter vsota beljakovin, teh dveh receptov.

**AC-9:** Opozorilo ob preseženem dnevnem cilju
- Given: Uporabnik si je v jedilniku nastavil dnevni cilj 2000 kcal.
- When: Vsota kalorij v nekem dnevu preseže 2000 kcal.
- Then: Dnevna vsota tega dne je obarvana rdeče in izpiše se »Presežen dnevni cilj za X kcal.«

**AC-10:** Neveljaven dnevni cilj
- Given: Uporabnik je v tedenskem jedilniku.
- When: Za dnevni cilj vpiše 0, negativno število ali besedilo.
- Then: Cilj se ne shrani in izpiše se sporočilo »Dnevni cilj mora biti pozitivno število kalorij.«

Github Issue- https://github.com/rokkk56/RecipeBook/issues/31#issue-6996772876

### Podrobnosti implementacije

**Skupni dogovor:** hranilne vrednosti so podane na eno porcijo. V JSON-u recepta se polji imenujeta `kalorije` in `beljakovine`. Obe polji sta neobvezni, ker obstoječi recepti teh podatkov nimajo.

#### Backend (Rok Kokot Selinšek)

**TASK-9.1 Polja v entiteti Recept(0,5 h)**
- v `Recept.java` dodani polji `Integer kalorije` (kcal) in `Double beljakovine` (g) z getterji in setterji
- tipa `Integer` in `Double` (ne `int`, `double`), da sta lahko prazni (`null`) in se stolpca brez napake dodata v obstoječo tabelo
- `ReceptRestEndpoint` pri urejanju recepta shrani tudi novi polji

**TASK-9.2 Preverjanje veljavnosti(1,5 h)**
- kalorije morajo biti od 0 do 5000, beljakovine od 0 do 1000 g, prazna vrednost je dovoljena
- ob neveljavni vrednosti backend vrne `400 Bad Request` s sporočilom o napaki

**TASK-9.3 Unit testi(2 h)**
- JUnit 5 in Mockito, mapa `backend/src/test/java/com/example/backend/backend/hranilnevrednosti/`
- testi za veljavne, neveljavne in prazne vrednosti ter odziv `400` ob neveljavnem vnosu

#### Frontend – recepti (Anej Filip)

**TASK-9.4 Vnos v obrazcu(1,5 h)**
- polji za kalorije in beljakovine v obrazcu za dodajanje in urejanje recepta
- preverjanje vnosa pred pošiljanjem in izpis napak ob poljih

**TASK-9.5 Prikaz na kartici(1 h)**
- prikaz na kartici recepta, npr. »450 kcal · 30 g beljakovin«
- če podatkov ni: »Hranilne vrednosti niso podane«

**TASK-9.6 Filtriranje in razvrščanje(2 - 2,5 h)**
- filtra »Največ kcal« in »Vsaj g beljakovin« nad seznamom receptov
- razvrščanje »Najmanj kalorij« in »Največ beljakovin«, recepti brez podatka na koncu
- sporočilo, če noben recept ne ustreza filtrom

#### Frontend – tedenski jedilnik (Neža Kamenicki)

**TASK-9.7 Prikaz v jedilniku(0,5 h)**
- v `TedenskiJedilnik.js` pri vsakem receptu poleg naziva izpis kalorij, npr. »Lazanja · 600 kcal«

**TASK-9.8 Dnevna vsota(2 h)**
- za vsak dan izračun in izpis vsote kalorij in beljakovin iz zajtrka, kosila in večerje
- recepti brez podatkov se štejejo kot 0, z opombo »* nekateri recepti nimajo podatkov«

**TASK-9.9 Dnevni cilj in opozorilo(2,5 h )**
- polje »Dnevni cilj (kcal)« nad jedilnikom, shranjeno v brskalniku (`localStorage`)
- če dnevna vsota preseže cilj, se obarva rdeče in izpiše »Presežen dnevni cilj za X kcal.«
- neveljaven cilj (0, negativno število, besedilo) se ne shrani

### Naloge (GitHub Issues)

Zahtevnost nalog smo ocenili z metodo planning poker. Enota so story points (SP).

| Issue | Naloga | Odgovorni | Ocena (SP) |
|---|---|---|:---:|---|
| [#32](https://github.com/rokkk56/RecipeBook/issues/32) | TASK-9.1 Polja za hranilne vrednosti v entiteti Recept | Rok Kokot Selinšek | 2 
| [#33](https://github.com/rokkk56/RecipeBook/issues/33) | TASK-9.2 Preverjanje veljavnosti hranilnih vrednosti v backendu | Rok Kokot Selinšek | 3 
| [#34](https://github.com/rokkk56/RecipeBook/issues/34) | TASK-9.3 Unit testi za hranilne vrednosti | Rok Kokot Selinšek | 3 
| [#35](https://github.com/rokkk56/RecipeBook/issues/35) | TASK-9.4 Vnos hranilnih vrednosti v obrazcu recepta | Anej Filip | 3 
| [#36](https://github.com/rokkk56/RecipeBook/issues/36) | TASK-9.5 Prikaz hranilnih vrednosti na kartici recepta | Anej Filip | 2 
| [#37](https://github.com/rokkk56/RecipeBook/issues/37) | TASK-9.6 Filtriranje in razvrščanje po hranilnih vrednostih | Anej Filip | 3 
| [#38](https://github.com/rokkk56/RecipeBook/issues/38) | TASK-9.7 Prikaz hranilnih vrednosti v tedenskem jedilniku | Neža Kamenicki | 2 
| [#39](https://github.com/rokkk56/RecipeBook/issues/39) | TASK-9.8 Dnevna vsota kalorij in beljakovin v jedilniku | Neža Kamenicki | 3 
| [#40](https://github.com/rokkk56/RecipeBook/issues/40) | TASK-9.9 Dnevni cilj kalorij in opozorilo ob preseženem cilju | Neža Kamenicki | 3 
| | **Skupaj** | | **24** | |

| Član | Skupaj (SP) |
|---|:---:|
| Rok Kokot Selinšek | 8 |
| Anej Filip | 8 |
| Neža Kamenicki | 8 |

### EPIC Ocenjevanje

**E-Expressive:**

| Kriterij | Opis | Ocena (1–5) | 
|---|---|:---:|
| **E1** | **Unambiguous** | 
| E1.1 | Explicit Clarification-Seeking | 4
| E1.2 | Quantified / Measurable Requirements |5 
| E1.3 | Bounded Vocabulary & Enumerated Definitions | 5
| E1.4 | Normative & Structural Consistency | 5
| E1.5 | Explicit Scope & Verification Boundaries | 5
| **E2** | **Singular** | 
| E2.1 | Atomic Functional & Behavioral Statements | 5
| E2.2 | Singular Architecture & Design Facts | 5
| E2.3 | Isolated Risk, Assumption, Edge-Case & Constraint Entries | 5
| E2.4 | Singular Definitional, Scenario & Relational Statements |5 
| E2.5 | Singular Security & Privacy Properties | 4
| **E3** | **Verifiable** | 
| E3.1 | Verification Criteria & Measurable Outcomes | 5
| E3.2 | Verification Scenarios & Validation Methods | 5
| E3.3 | Comprehensive Verification Coverage | 5
| E3.4 | Verification Completion & Readiness | 5

**P – Precise**

| Kriterij | Opis | Ocena (1–5) |
|---|---|:---:|
| **P1** | **Dependency Control** | |
| P1.1 | Declared Assumptions & Dependencies | 3|
| P1.2 | Explicit Constraint & Scope Boundaries |5 |
| P1.3 | Requirement/Task-Level Dependency & Risk Traceability |2 |
| P1.4 | Dependency Verification & Failure-Mode Handling | 5|
| **P2** | **Complete** | |
| P2.1 | Functional and User Requirement Coverage | 5|
| P2.2 | Exceptional Behavior & Scope Definition |5 |
| P2.3 | Technical, Operational & Quality Constraints |5 |
| P2.4 | Dependency & Delivery Planning | 2|
| P2.5 | Specification Completeness Management | 4|

**Povzetek ocene:**
Za ocenjevanje smo si izbrali metodo E-Expressive in P-Precise. Pri E-Expressive smo dosegli pri večini kriterijev oceno5, pri P-Precise pa so bile ocene nekoliko nižje. To nam pove da bi lahko tukaj bolj dosledno določili zahteve nalog.