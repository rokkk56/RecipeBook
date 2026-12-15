export const NAJMANJ_KALORIJ = 0;
export const NAJVEC_KALORIJ = 5000;
export const NAJMANJ_BELJAKOVIN = 0;
export const NAJVEC_BELJAKOVIN = 1000;

/**
 * Preveri vnosna polja recepta (vključno s kalorijami in beljakovinami) na frontendu.
 * Kalorije in beljakovine so neobvezni; če sta vneseni, morata biti v dovoljenem obsegu.
 */
export function preveriObrazecRecepta({
  naziv,
  opis,
  sestavine,
  casPriprave,
  kalorije,
  beljakovine,
}) {
  const napake = {};

  if (!String(naziv || "").trim()) {
    napake.naziv = "Vnesite naziv recepta.";
  }

  if (!String(opis || "").trim()) {
    napake.opis = "Vnesite opis recepta.";
  }

  if (!String(sestavine || "").trim()) {
    napake.sestavine = "Vnesite sestavine recepta.";
  }

  const cas = Number(casPriprave);
  if (String(casPriprave ?? "").trim() === "" || !Number.isFinite(cas) || cas < 1) {
    napake.casPriprave = "Čas priprave mora biti vsaj 1 minuta.";
  }

  const suroveKalorije = String(kalorije ?? "").trim();
  if (suroveKalorije !== "") {
    const steviloKalorij = Number(suroveKalorije);
    if (!Number.isFinite(steviloKalorij) || steviloKalorij < NAJMANJ_KALORIJ || steviloKalorij > NAJVEC_KALORIJ) {
      napake.kalorije = "Kalorije morajo biti med 0 in 5000.";
    } else if (!Number.isInteger(steviloKalorij)) {
      napake.kalorije = "Kalorije morajo biti celo število med 0 in 5000.";
    }
  }

  const suroveBeljakovine = String(beljakovine ?? "").trim();
  if (suroveBeljakovine !== "") {
    const steviloBeljakovin = Number(suroveBeljakovine);
    if (
      !Number.isFinite(steviloBeljakovin) ||
      steviloBeljakovin < NAJMANJ_BELJAKOVIN ||
      steviloBeljakovin > NAJVEC_BELJAKOVIN
    ) {
      napake.beljakovine = "Beljakovine morajo biti med 0 in 1000 g.";
    }
  }

  return napake;
}

/**
 * Pripravi besedilo hranilnih vrednosti za kartico recepta (npr. "450 kcal · 30 g beljakovin").
 */
export function oblikujHranilneVrednostiKartice(recept) {
  const deli = [];

  if (
    recept?.kalorije !== null &&
    recept?.kalorije !== undefined &&
    recept?.kalorije !== "" &&
    Number.isFinite(Number(recept.kalorije))
  ) {
    deli.push(`${Number(recept.kalorije)} kcal`);
  }

  if (
    recept?.beljakovine !== null &&
    recept?.beljakovine !== undefined &&
    recept?.beljakovine !== "" &&
    Number.isFinite(Number(recept.beljakovine))
  ) {
    deli.push(`${Number(recept.beljakovine)} g beljakovin`);
  }

  return deli.length > 0 ? deli.join(" · ") : "Hranilne vrednosti niso podane";
}

function jeSteviloPodano(vrednost) {
  return (
    vrednost !== null &&
    vrednost !== undefined &&
    vrednost !== "" &&
    Number.isFinite(Number(vrednost))
  );
}

/**
 * Filtrira recepte po nazivu, kategoriji ter opcijsko po največ kcal in najmanj g beljakovin.
 */
export function filtrirajRecepte(
  recepti,
  { iskanje = "", izbranaKategorija = null, maxKalorije = "", minBeljakovine = "" }
) {
  const iskanjeMalo = iskanje.toLowerCase();
  const imaMaxKcal = String(maxKalorije).trim() !== "";
  const maxKcalStevilo = Number(maxKalorije);
  const veljavenMaxKcal = imaMaxKcal && Number.isFinite(maxKcalStevilo) && maxKcalStevilo >= 0;

  const imaMinBeljakovin = String(minBeljakovine).trim() !== "";
  const minBeljakovinStevilo = Number(minBeljakovine);
  const veljavenMinBeljakovin =
    imaMinBeljakovin && Number.isFinite(minBeljakovinStevilo) && minBeljakovinStevilo >= 0;

  return recepti.filter((recept) => {
    const ujemaNaziv = (recept.naziv || "").toLowerCase().includes(iskanjeMalo);
    const ujemaKategorija = !izbranaKategorija || recept.kategorija === izbranaKategorija;

    let ujemaKcal = true;
    if (veljavenMaxKcal) {
      ujemaKcal = jeSteviloPodano(recept.kalorije) && Number(recept.kalorije) <= maxKcalStevilo;
    }

    let ujemaBeljakovine = true;
    if (veljavenMinBeljakovin) {
      ujemaBeljakovine =
        jeSteviloPodano(recept.beljakovine) && Number(recept.beljakovine) >= minBeljakovinStevilo;
    }

    return ujemaNaziv && ujemaKategorija && ujemaKcal && ujemaBeljakovine;
  });
}

function primerjajStevilskoPolje(a, b, polje, padajoce = false) {
  const aPodano = jeSteviloPodano(a[polje]);
  const bPodano = jeSteviloPodano(b[polje]);

  if (!aPodano && !bPodano) return 0;
  if (!aPodano) return 1;
  if (!bPodano) return -1;

  const razlika = Number(a[polje]) - Number(b[polje]);
  return padajoce ? -razlika : razlika;
}

/**
 * Razvrsti recepte po času priprave, kalorijah ali beljakovinah.
 * Recepti brez podatka o merilu za razvrščanje so vedno na koncu seznama.
 */
export function razvrstiRecepte(recepti, razvrstitev) {
  return [...recepti].sort((a, b) => {
    switch (razvrstitev) {
      case "najhitrejsi":
        return primerjajStevilskoPolje(a, b, "casPriprave", false);
      case "najdaljsi":
        return primerjajStevilskoPolje(a, b, "casPriprave", true);
      case "kalorije-narascajoce":
        return primerjajStevilskoPolje(a, b, "kalorije", false);
      case "kalorije-padajoce":
        return primerjajStevilskoPolje(a, b, "kalorije", true);
      case "beljakovine-padajoce":
        return primerjajStevilskoPolje(a, b, "beljakovine", true);
      case "beljakovine-narascajoce":
        return primerjajStevilskoPolje(a, b, "beljakovine", false);
      default:
        return 0;
    }
  });
}
