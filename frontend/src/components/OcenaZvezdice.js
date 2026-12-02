import React, { useState } from "react";
import ocenaService from "../services/ocenaService";

const ZVEZDICE = [1, 2, 3, 4, 5];
const KLJUC_SHRAMBE = "recipebook-moje-ocene";

const preberiMojeOcene = () => {
    try {
        return JSON.parse(localStorage.getItem(KLJUC_SHRAMBE)) || {};
    } catch {
        return {};
    }
};

const shraniMojoOceno = (receptId, ocena) => {
    const ocene = preberiMojeOcene();
    if (ocena) {
        ocene[receptId] = ocena;
    } else {
        delete ocene[receptId];
    }
    try {
        localStorage.setItem(KLJUC_SHRAMBE, JSON.stringify(ocene));
    } catch {
        // Če brskalnik shranjevanja ne dovoli, ocena še vedno ostane shranjena na strežniku.
    }
};

// 1 ocena, 2 oceni, 3 ocene, 5 ocen
export const besediloStevilaOcen = (stevilo) => {
    const ostanek = stevilo % 100;
    if (ostanek === 1) return `${stevilo} ocena`;
    if (ostanek === 2) return `${stevilo} oceni`;
    if (ostanek === 3 || ostanek === 4) return `${stevilo} ocene`;
    return `${stevilo} ocen`;
};

function OcenaZvezdice({ recept, onSpremembaOcene }) {
    const [mojaOcena, setMojaOcena] = useState(() => preberiMojeOcene()[recept.id] || null);
    const [predogled, setPredogled] = useState(0); // zvezdica, nad katero je miška
    const [sporocilo, setSporocilo] = useState("");
    const [napaka, setNapaka] = useState("");

    const steviloOcen = recept.steviloOcen || 0;
    const povprecje = recept.povprecnaOcena || 0;
    const zapolnjenoPovprecje = Math.round(povprecje);
    const zapolnjenoMoje = predogled || (mojaOcena ? mojaOcena.vrednost : 0);

    const obdelajNapako = (error) => {
        if (error.response && error.response.status === 404) {
            // Recept ali ocena ne obstaja več: pozabimo lokalno oceno in osvežimo seznam receptov.
            shraniMojoOceno(recept.id, null);
            setMojaOcena(null);
            setNapaka("Recept ne obstaja več.");
            if (onSpremembaOcene) onSpremembaOcene();
        } else if (error.response && error.response.status === 400) {
            setNapaka("Ocena mora biti od 1 do 5.");
        } else {
            setNapaka("Ocene trenutno ni mogoče shraniti.");
        }
    };

    const oceni = (vrednost) => {
        setSporocilo("");
        setNapaka("");

        const zahteva = mojaOcena
            ? ocenaService.spremeniOceno(mojaOcena.id, vrednost)
            : ocenaService.dodajOceno(recept.id, vrednost);

        zahteva
            .then((response) => {
                const shranjena = { id: response.data.id, vrednost: response.data.vrednost };
                shraniMojoOceno(recept.id, shranjena);
                setMojaOcena(shranjena);
                setSporocilo("Hvala za oceno!");
                if (onSpremembaOcene) onSpremembaOcene();
            })
            .catch(obdelajNapako);
    };

    const odstraniOceno = () => {
        setSporocilo("");
        setNapaka("");

        ocenaService
            .izbrisiOceno(mojaOcena.id)
            .then(() => {
                shraniMojoOceno(recept.id, null);
                setMojaOcena(null);
                setSporocilo("Ocena je bila odstranjena.");
                if (onSpremembaOcene) onSpremembaOcene();
            })
            .catch(obdelajNapako);
    };

    return (
        <div className="ocena">
            <div className="ocena-povprecje" aria-label={`Povprečna ocena ${povprecje}`}>
                {ZVEZDICE.map((zvezdica) => (
                    <span
                        key={zvezdica}
                        className={zvezdica <= zapolnjenoPovprecje ? "ocena-zvezdica-polna" : "ocena-zvezdica-prazna"}
                    >
            ★
          </span>
                ))}
                <span className="ocena-besedilo">
          {steviloOcen > 0
              ? `${povprecje.toFixed(1).replace(".", ",")} (${besediloStevilaOcen(steviloOcen)})`
              : "Še ni ocen"}
        </span>
            </div>

            <div className="ocena-moja" onMouseLeave={() => setPredogled(0)}>
                <span className="ocena-oznaka">{mojaOcena ? "Tvoja ocena:" : "Oceni recept:"}</span>
                {ZVEZDICE.map((zvezdica) => (
                    <button
                        type="button"
                        key={zvezdica}
                        className={zvezdica <= zapolnjenoMoje ? "ocena-gumb ocena-gumb-izbran" : "ocena-gumb"}
                        onMouseEnter={() => setPredogled(zvezdica)}
                        onClick={() => oceni(zvezdica)}
                        aria-label={`Oceni s ${zvezdica} od 5 zvezdic`}
                    >
                        ★
                    </button>
                ))}
                {mojaOcena && (
                    <button type="button" className="ocena-odstrani" onClick={odstraniOceno}>
                        Odstrani mojo oceno
                    </button>
                )}
            </div>

            {sporocilo && <p className="ocena-sporocilo">{sporocilo}</p>}
            {napaka && <p className="ocena-napaka">{napaka}</p>}
        </div>
    );
}

export default OcenaZvezdice;
