import {
  filtrirajRecepte,
  oblikujHranilneVrednostiKartice,
  preveriObrazecRecepta,
  razvrstiRecepte,
} from "./hranilneVrednosti";

describe("preveriObrazecRecepta", () => {
  const veljavenVnos = {
    naziv: "Ovseni kosmiči",
    opis: "Hiter zajtrk",
    sestavine: "Oves, mleko",
    casPriprave: "10",
    kalorije: "450",
    beljakovine: "30",
  };

  test("vrne prazen objekt pri veljavnem vnosu", () => {
    expect(preveriObrazecRecepta(veljavenVnos)).toEqual({});
  });

  test("dovoljuje prazni polji za kalorije in beljakovine ter mejni vrednosti 0 in 5000", () => {
    expect(
      preveriObrazecRecepta({
        ...veljavenVnos,
        kalorije: "",
        beljakovine: "",
      })
    ).toEqual({});

    expect(
      preveriObrazecRecepta({
        ...veljavenVnos,
        kalorije: "0",
        beljakovine: "0",
      })
    ).toEqual({});

    expect(
      preveriObrazecRecepta({
        ...veljavenVnos,
        kalorije: "5000",
        beljakovine: "1000",
      })
    ).toEqual({});
  });

  test("zavrne neveljavne kalorije in beljakovine", () => {
    expect(
      preveriObrazecRecepta({
        ...veljavenVnos,
        kalorije: "-100",
        beljakovine: "-5",
      })
    ).toEqual({
      kalorije: "Kalorije morajo biti med 0 in 5000.",
      beljakovine: "Beljakovine morajo biti med 0 in 1000 g.",
    });

    expect(
      preveriObrazecRecepta({
        ...veljavenVnos,
        kalorije: "5001",
        beljakovine: "1001",
      })
    ).toEqual({
      kalorije: "Kalorije morajo biti med 0 in 5000.",
      beljakovine: "Beljakovine morajo biti med 0 in 1000 g.",
    });

    expect(
      preveriObrazecRecepta({
        ...veljavenVnos,
        kalorije: "450.5",
      }).kalorije
    ).toBe("Kalorije morajo biti celo število med 0 in 5000.");
  });
});

describe("oblikujHranilneVrednostiKartice", () => {
  test("prikaže kalorije in beljakovine v obliki '450 kcal · 30 g beljakovin'", () => {
    expect(oblikujHranilneVrednostiKartice({ kalorije: 450, beljakovine: 30 })).toBe(
      "450 kcal · 30 g beljakovin"
    );
    expect(oblikujHranilneVrednostiKartice({ kalorije: 0, beljakovine: 0 })).toBe(
      "0 kcal · 0 g beljakovin"
    );
  });

  test("prikaže posamezno vrednost, če druga manjka, in sporočilo, če ni nobene", () => {
    expect(oblikujHranilneVrednostiKartice({ kalorije: 380, beljakovine: null })).toBe("380 kcal");
    expect(oblikujHranilneVrednostiKartice({ kalorije: null, beljakovine: 25 })).toBe(
      "25 g beljakovin"
    );
    expect(oblikujHranilneVrednostiKartice({ kalorije: null, beljakovine: null })).toBe(
      "Hranilne vrednosti niso podane"
    );
  });
});

describe("filtrirajRecepte in razvrstiRecepte", () => {
  const vzorec = [
    { id: 1, naziv: "Solata", kategorija: "KOSILO", casPriprave: 10, kalorije: 300, beljakovine: 12 },
    { id: 2, naziv: "Piščanec", kategorija: "KOSILO", casPriprave: 30, kalorije: 700, beljakovine: 45 },
    { id: 3, naziv: "Tuna skleda", kategorija: "VECERJA", casPriprave: 15, kalorije: 450, beljakovine: 35 },
    { id: 4, naziv: "Stari recept", kategorija: "ZAJTRK", casPriprave: 20, kalorije: null, beljakovine: null },
  ];

  test("filtrira po največ kcal in izključi recepte brez kalorij", () => {
    expect(filtrirajRecepte(vzorec, { maxKalorije: "500" }).map((r) => r.id)).toEqual([1, 3]);
  });

  test("filtrira po vsaj g beljakovin in izključi recepte brez beljakovin", () => {
    expect(filtrirajRecepte(vzorec, { minBeljakovine: "30" }).map((r) => r.id)).toEqual([2, 3]);
  });

  test("razvrsti po kalorijah in beljakovinah ter postavi recepte brez podatkov na konec", () => {
    expect(razvrstiRecepte(vzorec, "kalorije-narascajoce").map((r) => r.id)).toEqual([1, 3, 2, 4]);
    expect(razvrstiRecepte(vzorec, "beljakovine-padajoce").map((r) => r.id)).toEqual([2, 3, 1, 4]);
  });
});
