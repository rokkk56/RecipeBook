import React, { useCallback,useEffect, useState } from "react";
import komentarService from "../services/komentarService";

function Komentarji({ receptId, prijavljenUporabnik }) {
    const [komentarji, setKomentarji] = useState([]);
    const [besedilo, setBesedilo] = useState("");
    const [napaka, setNapaka] = useState("");
    const [nalaganje, setNalaganje] = useState(false);

    const pridobiKomentarje = useCallback(async () => {
    try {
        const odgovor = await komentarService.pridobiKomentarje(receptId);
        setKomentarji(odgovor.data);
    } catch (error) {
        setNapaka("Komentarjev ni bilo mogoče naložiti.");
    }
}, [receptId]);

    useEffect(() => {
        pridobiKomentarje();
    }, [pridobiKomentarje]);

    const oddajKomentar = async (e) => {
        e.preventDefault();

        if (!besedilo.trim()) {
            setNapaka("Komentar ne sme biti prazen.");
            return;
        }

        if (besedilo.trim().length > 1000) {
            setNapaka("Komentar lahko vsebuje največ 1000 znakov.");
            return;
        }

        setNalaganje(true);
        setNapaka("");

        try {
            await komentarService.dodajKomentar(
                receptId,
                besedilo.trim()
            );

            setBesedilo("");
            await pridobiKomentarje();
        } catch (error) {
            setNapaka(
                error.response?.data ||
                "Komentarja ni bilo mogoče dodati."
            );
        } finally {
            setNalaganje(false);
        }
    };

    return (
        <div className="komentarji">
            <h3>Komentarji</h3>

            {prijavljenUporabnik ? (
                <form className="komentar-form" onSubmit={oddajKomentar}>
                    <textarea
                        value={besedilo}
                        onChange={(e) => setBesedilo(e.target.value)}
                        placeholder="Napiši komentar..."
                        maxLength={1000}
                        rows={3}
                    />

                    <div className="komentar-form-spodaj">
                        <small>{besedilo.length}/1000</small>

                        <button type="submit" disabled={nalaganje}>
                            {nalaganje ? "Objavljanje..." : "Objavi komentar"}
                        </button>
                    </div>
                </form>
            ) : (
                <p>Za objavo komentarja se morate prijaviti.</p>
            )}

            {napaka && <p className="komentar-napaka">{napaka}</p>}

            <div className="seznam-komentarjev">
                {komentarji.map((komentar) => (
                    <div className="komentar" key={komentar.id}>
                        <div className="komentar-glava">
                            <strong>{komentar.avtor}</strong>

                            <small>
                                {komentar.datumObjave
                                    ? new Date(komentar.datumObjave)
                                        .toLocaleString("sl-SI")
                                    : ""}
                            </small>
                        </div>

                        <p>{komentar.besedilo}</p>
                    </div>
                ))}
            </div>
        </div>
    );
}

export default Komentarji;