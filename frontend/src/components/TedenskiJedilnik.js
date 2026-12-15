import React, { useEffect, useState } from "react";
import jedilnikService from "../services/jedilnikService";
import receptService from "../services/receptService";

const DNEVI = ["Ponedeljek", "Torek", "Sreda", "Četrtek", "Petek", "Sobota", "Nedelja"];
const OBROKI = [
  { kljuc: "ZAJTRK", naziv: "Zajtrk" },
  { kljuc: "KOSILO", naziv: "Kosilo" },
  { kljuc: "VECERJA", naziv: "Večerja" },
];

// Vrne datum, premaknjen za določeno število dni.
const dodajDni = (datum, dni) => {
    const nov = new Date(datum);
    nov.setDate(nov.getDate() + dni);
    return nov;
};

// Vrne datum v obliki "2026-11-16" (tako ga pričakuje backend).
const vBesedilo = (datum) =>
    `${datum.getFullYear()}-${String(datum.getMonth() + 1).padStart(2, "0")}-${String(datum.getDate()).padStart(2, "0")}`;

// Ponedeljek tekočega tedna.
const danes = new Date();
danes.setHours(0, 0, 0, 0);
const TA_PONEDELJEK = dodajDni(danes, -((danes.getDay() + 6) % 7));

// Ključ, pod katerim je dnevni cilj shranjen v brskalniku.
const KLJUC_CILJA = "recipebook-dnevni-cilj";

// Prebere shranjen dnevni cilj iz brskalnika (null, če cilja ni).
const preberiCilj = () => {
    const shranjen = Number(localStorage.getItem(KLJUC_CILJA));
    return shranjen > 0 ? shranjen : null;
};

function TedenskiJedilnik() {
    const [ponedeljek, setPonedeljek] = useState(TA_PONEDELJEK);
    const [obroki, setObroki] = useState([]);
    const [recepti, setRecepti] = useState([]);
    const [izbira, setIzbira] = useState(null); // { datum, obrok } pri kliku na +
    const [napaka, setNapaka] = useState("");
    const [cilj, setCilj] = useState(preberiCilj); // shranjen dnevni cilj (kcal) ali null
    const [vnosCilja, setVnosCilja] = useState(cilj ? String(cilj) : ""); // besedilo v polju
    const [napakaCilja, setNapakaCilja] = useState("");

    // Recepte naložimo enkrat.
    useEffect(() => {
        receptService
            .pridobiVseRecepte()
            .then((response) => setRecepti(response.data))
            .catch(() => setNapaka("Receptov ni mogoče naložiti."));
    }, []);

    // Obroke naložimo ob vsaki menjavi tedna.
    useEffect(() => {
        jedilnikService
            .pridobiTeden(vBesedilo(ponedeljek))
            .then((response) => setObroki(response.data))
            .catch(() => setNapaka("Receptov ni mogoče naložiti."));
    }, [ponedeljek]);

    const pretekliTeden = ponedeljek < TA_PONEDELJEK;
    const naslednjiTeden = ponedeljek > TA_PONEDELJEK;
    // Vrne vnos iz jedilnika (id, datum, obrok, receptId) ali undefined, če obroka ni.
    const najdiVnos = (datum, obrok) =>
        obroki.find((o) => o.datum === datum && o.obrok === obrok);
    //vrne recept
    const najdiRecept = (datum, obrok) => {
        const vnos = obroki.find((o) => o.datum === datum && o.obrok === obrok);
        if (!vnos) return null;
        return recepti.find((r) => r.id === vnos.receptId)|| { naziv: "_"};
    };
    //vsota kalorij za en dan in sesštevek je 0 pri receptih brez podatkov
    const dnevnaVsota = (datum) => {
        let kalorije = 0;
        let beljakovine = 0;
        let manjkaPodatek = false;

        OBROKI.forEach((obrok) => {
            const recept = najdiRecept(datum, obrok.kljuc);
            if (!recept) return; // obrok ni izbran
            if (recept.kalorije == null || recept.beljakovine == null) manjkaPodatek = true;
            kalorije += recept.kalorije || 0;
            beljakovine += recept.beljakovine || 0;
        });

        // beljakovine so decimalno število, zato zaokrožimo na 1 decimalko
        return { kalorije, beljakovine: Math.round(beljakovine * 10) / 10, manjkaPodatek };
    };

    const shraniRecept = (recept) => {
        if (izbira.vnosId){
        jedilnikService
            .zamenjajRecept(izbira.vnosId, recept.id )
            .then((response) => {
                setObroki(obroki.map((o) => (o.id === izbira.vnosId ? response.data : o)));
                setIzbira(null);
            })
            .catch(() => setNapaka("Recepta ni bilo mogoče zamenjati."));
            return;
        }
        jedilnikService
            .shraniObrok({ datum: izbira.datum, obrok: izbira.obrok, receptId: recept.id })
            .then((response) => {
                setObroki([...obroki, response.data]);
                setIzbira(null);
            })
            .catch(() => setNapaka("Recepta ni bilo mogoče shraniti."));
    };
    // Odstrani obrok iz jedilnika.
    const odstraniObrok = (vnos) => {
        jedilnikService
            .odstraniObrok(vnos.id)
            .then(() => {
                setObroki(obroki.filter((o) => o.id !== vnos.id));
                setIzbira(null);
            })
            .catch(() => setNapaka("Obroka ni bilo mogoče odstraniti."));
    };

    // Shrani dnevni cilj, če je pozitivno število; sicer ga ne shrani in izpiše napako.
    const shraniCilj = () => {
        const stevilo = Number(vnosCilja);
        if (!Number.isFinite(stevilo) || stevilo <= 0) {
            setNapakaCilja("Dnevni cilj mora biti pozitivno število kalorij.");
            return;
        }
        localStorage.setItem(KLJUC_CILJA, String(stevilo));
        setCilj(stevilo);
        setNapakaCilja("");
    };

    // Pri izbiri pokažemo samo recepte iz kategorije izbranega obroka (npr. samo zajtrke).
    const izbraniObrok = izbira && OBROKI.find((o) => o.kljuc === izbira.obrok);
    const ponujeniRecepti = izbira
        ? recepti.filter((r) => r.kategorija === izbraniObrok.kljuc)
        : [];

    return (
        <main className="main">
            <h2>Tedenski jedilnik</h2>

            <div className="jedilnik-cilj">
                <label htmlFor="dnevni-cilj">Dnevni cilj (kcal)</label>
                <input
                    id="dnevni-cilj"
                    type="text"
                    inputMode="numeric"
                    placeholder="npr. 2000"
                    value={vnosCilja}
                    onChange={(e) => setVnosCilja(e.target.value)}
                />
                <button type="button" onClick={shraniCilj}>Shrani cilj</button>
                {napakaCilja ? (
                    <span className="jedilnik-napaka">{napakaCilja}</span>
                ) : (
                    cilj && <span>Trenutni cilj: {cilj} kcal</span>
                )}
            </div>

            <div className="jedilnik-navigacija">
                <button type="button" onClick={() => { setPonedeljek(dodajDni(ponedeljek, -7)); setIzbira(null); }}>
                    ‹ Prejšnji teden
                </button>
                <span>
          {ponedeljek.toLocaleDateString("sl-SI")} – {dodajDni(ponedeljek, 6).toLocaleDateString("sl-SI")}
        </span>
                <button type="button" disabled={naslednjiTeden} onClick={() => { setPonedeljek(dodajDni(ponedeljek, 7)); setIzbira(null); }}>
                    Naslednji teden ›
                </button>
            </div>

            {pretekliTeden && <p>Pretekli teden si lahko samo ogledaš.</p>}

            {napaka ? (
                <p className="jedilnik-napaka">{napaka}</p>
            ) : (
                <div className="jedilnik-teden">
                    {DNEVI.map((imeDneva, i) => {
                        const datum = vBesedilo(dodajDni(ponedeljek, i));
                        const vsota = dnevnaVsota(datum);
                        const presezeno = cilj !== null && vsota.kalorije > cilj;
                        return (
                            <div className="jedilnik-dan" key={datum}>
                                <h4>{imeDneva}<br /><small>{dodajDni(ponedeljek, i).toLocaleDateString("sl-SI")}</small></h4>

                                {OBROKI.map((obrok) => {
                                    const vnos = najdiVnos(datum, obrok.kljuc);
                                    const recept = najdiRecept(datum, obrok.kljuc);
                                    return (
                                        <div className="jedilnik-obrok" key={obrok.kljuc}>
                                            <span className="jedilnik-obrok-naziv">{obrok.naziv}</span>
                                            {recept && (
                                                <span>
                                                    {recept.naziv}
                                                    {recept.kalorije != null && (
                                                        <span className="jedilnik-kalorije"> · {recept.kalorije} kcal</span>
                                                    )}
                                                </span>
                                            )}
                                            {recept && !pretekliTeden && (
                                                <div className="jedilnik-obrok-gumbi">
                                                    <button type="button" onClick={() => setIzbira({ datum, obrok: obrok.kljuc, vnosId: vnos.id })}>
                                                        Zamenjaj
                                                    </button>
                                                    <button type="button" className="jedilnik-odstrani" onClick={() => odstraniObrok(vnos)}>
                                                        Odstrani
                                                    </button>
                                                </div>
                                            )}
                                            {!recept && !pretekliTeden && (
                                                <button type="button" onClick={() => setIzbira({ datum, obrok: obrok.kljuc })}>+</button>
                                            )}
                                        </div>
                                    );
                                })}
                                <div className={presezeno ? "jedilnik-vsota presezeno" : "jedilnik-vsota"}>

                                <span><strong>Skupaj:</strong> {vsota.kalorije} kcal</span>
                                    <span>{vsota.beljakovine} g beljakovin</span>
                                    {vsota.manjkaPodatek && (
                                        <small>* nekateri recepti nimajo podatkov</small>
                                    )}
                                    {presezeno && (
                                        <span className="jedilnik-opozorilo">
                                            Presežen dnevni cilj za {vsota.kalorije - cilj} kcal.
                                        </span>
                                    )}
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}

            {izbira && (
                <div className="jedilnik-izbira">
                    <h3>{izbira.vnosId ? "Zamenjaj recept" : "Izberi recept"}: {izbraniObrok.naziv}</h3>
                    {ponujeniRecepti.length === 0 && <p>V kategoriji {izbraniObrok.naziv} še ni receptov.</p>}
                    {ponujeniRecepti.map((recept) => (
                        <button type="button" key={recept.id} onClick={() => shraniRecept(recept)}>
                            {recept.naziv}
                        </button>
                    ))}
                    <button type="button" className="jedilnik-preklici" onClick={() => setIzbira(null)}>Prekliči</button>
                </div>
            )}
        </main>
    );
}

export default TedenskiJedilnik;
