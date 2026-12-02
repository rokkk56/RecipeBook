# Uporabniške zgodbe 2 – RecipeBook

## US-01: Dodajanje in prikaz komentarjev prijavljenih uporabnikov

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