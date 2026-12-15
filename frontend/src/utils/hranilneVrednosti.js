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
