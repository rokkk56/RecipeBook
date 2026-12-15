import { preveriObrazecRecepta } from "./hranilneVrednosti";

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
