import React, {useEffect,useState} from 'react';
import './App.css';
import receptService from "./services/receptService"
import TedenskiJedilnik from "./components/TedenskiJedilnik";
import Register from "./components/Register";
import Login from "./components/Login";
import OcenaZvezdice from "./components/OcenaZvezdice";
import Komentarji from "./components/Komentarji";
import authService from "./services/authService";
import {
  filtrirajRecepte,
  oblikujHranilneVrednostiKartice,
  preveriObrazecRecepta,
  razvrstiRecepte,
} from "./utils/hranilneVrednosti";

function App() {
  const [recepti,setRecepti] = useState([]);
  const [iskanje, setIskanje] = useState("");
  const [maxKalorije, setMaxKalorije] = useState("");
  const [minBeljakovine, setMinBeljakovine] = useState("");
  const [razvrstitev, setRazvrstitev] = useState("privzeto");
  const [nalaganje,setNalaganje] = useState(true);
  const [napaka,setNapaka] = useState("");
  const [sporocilo,setSporocilo]= useState("");

  const [naziv,setNaziv] = useState("");
  const [opis,setOpis]=useState("");
  const [sestavine,setSestavine]=useState("");
  const [casPriprave,setCasPriprave] = useState("");
  const [kalorije, setKalorije] = useState("");
  const [beljakovine, setBeljakovine] = useState("");
  const [napakeObrazca, setNapakeObrazca] = useState({});
  const [receptZaUrejanje, setReceptZaUrejanje] = useState(null);
  const [kategorija, setKategorija] = useState("ZAJTRK")
  const [izbranaKategorija, setIzbranaKategorija] = useState(null);
  const[stran,setStran] = useState("recepti");

  const kategorije = [
  { vrednost: "ZAJTRK", naziv: "Zajtrk", emoji: "🍳" },
  { vrednost: "KOSILO", naziv: "Kosilo", emoji: "🍲" },
  { vrednost: "VECERJA", naziv: "Večerja", emoji: "🍽️" },
  { vrednost: "SLADICE", naziv: "Sladice", emoji: "🍰" }
  ];

  const [vseckaniIds, setVseckaniIds] = useState(new Set());

  const naloziRecepte = () => {
    return receptService
      .pridobiVseRecepte()
      .then((response) => {
        setRecepti(response.data);
        setNapaka("");
      })
      .catch((error) => {
        setNapaka("Receptov trenutno ni mogoče naložiti");
      })
      .finally(() => {
        setNalaganje(false)
      });
  };

  useEffect(() => {
    naloziRecepte();
  }, []);
  
  const pocistiObrazec = () => {
    setNaziv("");
    setOpis("");
    setSestavine("");
    setCasPriprave("");
    setKategorija("ZAJTRK");
    setKalorije("");
    setBeljakovine("");
    setNapakeObrazca({});
    setReceptZaUrejanje(null);
  };

  const pocistiNapakoPolja = (polje) => {
    setNapakeObrazca((prej) => {
      if (!prej[polje]) return prej;
      const naslednje = { ...prej };
      delete naslednje[polje];
      return naslednje;
    });
  };

  const dodajRecept = (event) => {
    event.preventDefault();
    setSporocilo("");
    setNapaka("");

    const najdeneNapake = preveriObrazecRecepta({
      naziv,
      opis,
      sestavine,
      casPriprave,
      kalorije,
      beljakovine,
    });

    if (Object.keys(najdeneNapake).length > 0) {
      setNapakeObrazca(najdeneNapake);
      setNapaka("Preverite označena polja v obrazcu.");
      return;
    }

    setNapakeObrazca({});

    const novRecept = {
      naziv: naziv.trim(),
      opis: opis.trim(),
      sestavine: sestavine.trim(),
      casPriprave: Number(casPriprave),
      kategorija,
      kalorije: String(kalorije).trim() === "" ? null : Number(kalorije),
      beljakovine: String(beljakovine).trim() === "" ? null : Number(beljakovine),
    };

    const jeUrejanje = Boolean(receptZaUrejanje);
    const zahteva = jeUrejanje
      ? receptService.posodobiRecept(receptZaUrejanje.id, novRecept)
      : receptService.dodajRecept(novRecept);

    zahteva
      .then(() => {
        pocistiObrazec();
        setSporocilo(
          jeUrejanje
            ? "Recept je bil uspešno posodobljen."
            : "Recept je bil uspešno dodan."
        );
        return naloziRecepte();
      })
      .catch((error) => {
        const sporociloStreznika =
          typeof error.response?.data === "string" ? error.response.data : null;
        setNapaka(
          sporociloStreznika ||
            (jeUrejanje
              ? "Recepta ni bilo mogoče posodobiti."
              : "Recepta ni bilo mogoče dodati.")
        );
      });
  };

  const urediRecept = (recept) => {
    setReceptZaUrejanje(recept);
    setNaziv(recept.naziv || "");
    setOpis(recept.opis || "");
    setSestavine(recept.sestavine || "");
    setCasPriprave(
      recept.casPriprave !== null && recept.casPriprave !== undefined
        ? String(recept.casPriprave)
        : ""
    );
    setKategorija(recept.kategorija || "ZAJTRK");
    setKalorije(
      recept.kalorije !== null && recept.kalorije !== undefined
        ? String(recept.kalorije)
        : ""
    );
    setBeljakovine(
      recept.beljakovine !== null && recept.beljakovine !== undefined
        ? String(recept.beljakovine)
        : ""
    );
    setNapakeObrazca({});
    setSporocilo("");
    setNapaka("");
  };

  
      const izbrisiRecept = (id) => {
    setNapaka("");
    setSporocilo("");

    receptService
      .izbrisiRecept(id)
      .then(() => {
        setSporocilo("Recept je bil uspešno izbrisan.");
        return naloziRecepte();
      })
      .catch((error) => {
        setNapaka("Recepta ni bilo mogoče izbrisati.");
      });
  };

  const preklopiVsecek = (id) => {
    setNapaka("");
    setSporocilo("");
    const jeVseckan = vseckaniIds.has(id);

    const akcija = jeVseckan
      ? receptService.odstraniVsecek(id)
      : receptService.vseckajRecept(id);

    akcija
      .then((response) => {
        // response.data je posodobljen recept, ki ga vrne backend
        const posodobljenRecept = response.data;

        // Posodobimo samo tisti recept v obstoječem seznamu, ne da bi rušili vrstni red
        setRecepti(prevRecepti =>
          prevRecepti.map(r => r.id === id ? posodobljenRecept : r)
        );

        // Posodobimo lokalni Set všečkanih
        setVseckaniIds(prev => {
          const next = new Set(prev);
          if (jeVseckan) {
            next.delete(id);
          } else {
            next.add(id);
          }
          return next;
        });
      })
      .catch((error) => {
        setNapaka("Recepta ni bilo mogoče všečkati.");
      });
  };

// Filtriranje po nazivu, kategoriji in hranilnih vrednostih
  const filtriraniRecepti = filtrirajRecepte(recepti, {
    iskanje,
    izbranaKategorija,
    maxKalorije,
    minBeljakovine,
  });

// Razvrščanje po času priprave, kalorijah ali beljakovinah
  const razvrsceniRecepti = razvrstiRecepte(filtriraniRecepti, razvrstitev);

  const imaHranilnaFiltra =
    String(maxKalorije).trim() !== "" || String(minBeljakovine).trim() !== "";

  const aktivniFiltri = Boolean(
    iskanje ||
      imaHranilnaFiltra ||
      izbranaKategorija ||
      razvrstitev !== "privzeto"
  );

  const ponastaviFiltre = () => {
    setIskanje("");
    setMaxKalorije("");
    setMinBeljakovine("");
    setIzbranaKategorija(null);
    setRazvrstitev("privzeto");
  };

  const [trenutniUporabnik, setTrenutniUporabnik] = useState(() => {
    const shranjen = localStorage.getItem('uporabnik');
    return shranjen ? JSON.parse(shranjen) : null;
  });

  const odjava = async () => {
  try {
    await authService.odjava();
  } catch (error) {
    console.error("Napaka pri odjavi:", error);
  } finally {
    localStorage.removeItem('uporabnik');
    setTrenutniUporabnik(null);
    setStran("recepti");
  }
};

  return (

    <div className="App">
      <header className="App-header" style={{ display: 'grid', gridTemplateColumns: '1fr auto 1fr', alignItems: 'center', gap: '15px', padding: '25px' }}>
        <div></div>

        <div className="header-sredina" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center' }}>
          <h1>RecepieBook</h1>
          <p>Shrani in pripravi svoje najljubše jedi</p>
          <nav className="zavihki" style={{ display: 'flex', gap: '10px', marginTop: '10px' }}>
            <button type="button" className={stran === "recepti" ? "aktiven" : ""} onClick={() => setStran("recepti")}>Recepti</button>
            <button type="button" className={stran === "jedilnik" ? "aktiven" : ""} onClick={() => setStran("jedilnik")}>Tedenski jedilnik</button>
          </nav>
        </div>

        <div className="registracija-gumb" style={{ justifySelf: 'end', display: 'flex', gap: '10px', alignItems: 'center', }}>
          {trenutniUporabnik ? (
            <>
              <button type="button" onClick={odjava} className="dodaj-gumb" style={{ background: '#b00020', color: 'white' }}>
                Odjava
              </button>
            </>
          ) : (
            <>
              <button type="button" onClick={() => setStran("prijava")} className="dodaj-gumb" style={{ background: '#ffffff', color: 'black' }}>
                Prijava
              </button>
              <button type="button" onClick={() => setStran("registracija")} className="dodaj-gumb" style={{ background: '#ffffff', color: 'black' }}>
                Registracija
              </button>
            </>
          )}
        </div>
      </header>

      {stran === "jedilnik" ? (
          <TedenskiJedilnik />
      ) : stran === "registracija" ? (
          <Register />
      ) : stran === "prijava" ? (
          <Login onLoginSuccess={(uporabnik) => {
            setTrenutniUporabnik(uporabnik);
            setStran("recepti");
          }} />
      ) : (

      <main className='main'>
        
        <form onSubmit={dodajRecept} noValidate>
          <h3>{receptZaUrejanje ? "Uredi recept" : "Dodaj nov recept"}</h3>

          <label htmlFor="naziv">Naziv recepta</label>
          <input 
            id="naziv"
            type="text"
            value={naziv}
            onChange={(event) => {
              setNaziv(event.target.value);
              pocistiNapakoPolja("naziv");
            }}
            required
          />
          {napakeObrazca.naziv && (
            <span className="polje-napaka" role="alert">{napakeObrazca.naziv}</span>
          )}

          <label htmlFor="opis">Opis</label>
          <textarea 
            id="opis"
            value={opis}
            onChange={(event) => {
              setOpis(event.target.value);
              pocistiNapakoPolja("opis");
            }}
            required
          />
          {napakeObrazca.opis && (
            <span className="polje-napaka" role="alert">{napakeObrazca.opis}</span>
          )}

          <label htmlFor="sestavine">Sestavine</label>
          <textarea 
            id="sestavine"
            value={sestavine}
            onChange={(event) => {
              setSestavine(event.target.value);
              pocistiNapakoPolja("sestavine");
            }}
            required
          />
          {napakeObrazca.sestavine && (
            <span className="polje-napaka" role="alert">{napakeObrazca.sestavine}</span>
          )}

          <label htmlFor="casPriprave">Čas priprave</label>
          <input 
            id="casPriprave"
            type="number"
            min="1"
            value={casPriprave}
            onChange={(event) => {
              setCasPriprave(event.target.value);
              pocistiNapakoPolja("casPriprave");
            }}
            required
          />
          {napakeObrazca.casPriprave && (
            <span className="polje-napaka" role="alert">{napakeObrazca.casPriprave}</span>
          )}

          <label htmlFor="kategorija">Kategorija</label>
            <select
              id="kategorija"
              value={kategorija}
              onChange={(event) => setKategorija(event.target.value)}
              required
          >
              { kategorije.map((kat) => (
                <option key={kat.vrednost} value={kat.vrednost}>
                  {kat.naziv}
                </option>
                ))}
          </select>

          <fieldset className="hranilne-polja">
            <legend>Hranilne vrednosti na porcijo (neobvezno)</legend>
            <div className="hranilne-polja-grid">
              <div className="hranilno-polje">
                <label htmlFor="kalorije">Kalorije (kcal)</label>
                <input
                  id="kalorije"
                  type="number"
                  min="0"
                  max="5000"
                  step="1"
                  placeholder="npr. 450"
                  value={kalorije}
                  onChange={(event) => {
                    setKalorije(event.target.value);
                    pocistiNapakoPolja("kalorije");
                  }}
                />
                {napakeObrazca.kalorije && (
                  <span className="polje-napaka" role="alert">{napakeObrazca.kalorije}</span>
                )}
              </div>

              <div className="hranilno-polje">
                <label htmlFor="beljakovine">Beljakovine (g)</label>
                <input
                  id="beljakovine"
                  type="number"
                  min="0"
                  max="1000"
                  step="0.1"
                  placeholder="npr. 30"
                  value={beljakovine}
                  onChange={(event) => {
                    setBeljakovine(event.target.value);
                    pocistiNapakoPolja("beljakovine");
                  }}
                />
                {napakeObrazca.beljakovine && (
                  <span className="polje-napaka" role="alert">{napakeObrazca.beljakovine}</span>
                )}
              </div>
            </div>
          </fieldset>

          <div className="obrazec-gumbi">
            <button type="submit">{receptZaUrejanje ? "Shrani spremembe" : "Dodaj recept"}</button>
            {receptZaUrejanje && (
              <button
                type="button"
                className="preklici-gumb"
                onClick={() => {
                  pocistiObrazec();
                  setNapaka("");
                  setSporocilo("");
                }}
              >
                Prekliči urejanje
              </button>
            )}
          </div>
        </form>

        <h2>Kategorije receptov</h2>

        <div className="kategorije-list">
          {kategorije.map((kat) => (
            <button
              type="button"
              className="kategorija-kartica"
              key={kat.vrednost}
              onClick={() => setIzbranaKategorija(kat.vrednost)}
            >
              <span>{kat.emoji}</span>
              <strong>{kat.naziv}</strong>
            </button>
          ))}
        </div>

        {izbranaKategorija && (
          <button className="gumb-vse-kategorije" type="button" onClick={() => setIzbranaKategorija(null)}>
            Vse kategorije
          </button>
        )}

        {izbranaKategorija && (
          <h2>
            Recepti: {kategorije.find(
            (kat) => kat.vrednost === izbranaKategorija
            )?.naziv}
          </h2>
        )}

        {nalaganje && <p>Nalaganje receptov...</p>}
        {napaka && <p>{napaka}</p>}
        {sporocilo && <p>{sporocilo}</p>}

        {!nalaganje && !napaka &&
         izbranaKategorija &&
         !iskanje &&
         !imaHranilnaFiltra &&
         filtriraniRecepti.length === 0 && ( 
         <p>V tej kategoriji trenutno ni receptov.</p>
         )}

        {!nalaganje && !napaka &&
         recepti.length > 0 &&
         imaHranilnaFiltra &&
         filtriraniRecepti.length === 0 && (
         <p>Ni receptov, ki bi ustrezali izbranim hranilnim vrednostim.</p>
         )}

        {!nalaganje && !napaka &&
         recepti.length > 0 &&
         !imaHranilnaFiltra &&
         iskanje &&
         filtriraniRecepti.length === 0 && (
         <p>Ni receptov, ki bi ustrezali iskanju.</p>
         )}

        <div className="filtri-vrstica">
          <div className="filter-polje">
            <label htmlFor="iskanje-receptov">Iskanje</label>
            <input
              id="iskanje-receptov"
              type="text"
              placeholder="Išči recept po nazivu..."
              value={iskanje}
              onChange={(e) => setIskanje(e.target.value)}
              className="iskanje-receptov"
            />
          </div>

          <div className="filter-polje">
            <label htmlFor="filter-max-kalorije">Največ kcal</label>
            <input
              id="filter-max-kalorije"
              type="number"
              min="0"
              step="1"
              placeholder="npr. 500"
              value={maxKalorije}
              onChange={(e) => setMaxKalorije(e.target.value)}
              className="filter-stevilo"
            />
          </div>

          <div className="filter-polje">
            <label htmlFor="filter-min-beljakovine">Vsaj g beljakovin</label>
            <input
              id="filter-min-beljakovine"
              type="number"
              min="0"
              step="0.1"
              placeholder="npr. 20"
              value={minBeljakovine}
              onChange={(e) => setMinBeljakovine(e.target.value)}
              className="filter-stevilo"
            />
          </div>

          <div className="filter-polje">
            <label htmlFor="razvrstitev-receptov">Razvrsti</label>
            <select
              id="razvrstitev-receptov"
              value={razvrstitev}
              onChange={(e) => setRazvrstitev(e.target.value)}
            >
              <option value="privzeto">Privzeti vrstni red</option>
              <option value="najhitrejsi">Najhitrejši najprej</option>
              <option value="najdaljsi">Najdaljši najprej</option>
              <option value="kalorije-narascajoce">Najmanj kalorij</option>
              <option value="kalorije-padajoce">Največ kalorij</option>
              <option value="beljakovine-padajoce">Največ beljakovin</option>
              <option value="beljakovine-narascajoce">Najmanj beljakovin</option>
            </select>
          </div>

          {aktivniFiltri && (
            <button
              type="button"
              className="ponastavi-filtre"
              onClick={ponastaviFiltre}
            >
              Ponastavi filtre
            </button>
          )}
        </div>

        <div className='recept-list'>
          {razvrsceniRecepti.map((recept) => {
            const jeVseckan = vseckaniIds.has(recept.id);
            const imaHranilneVrednosti =
              (recept.kalorije !== null && recept.kalorije !== undefined) ||
              (recept.beljakovine !== null && recept.beljakovine !== undefined);

            return (
              <article className='recept-kartica' key={recept.id}>
                <div className='recept-info'>
                  <h3>{recept.naziv}</h3>
                  <p>{recept.opis}</p>
                  <p><strong>Sestavine:</strong> {recept.sestavine}</p>
                  <p><strong>Kategorija:</strong> {recept.kategorija}</p>
                  <p
                    className={
                      imaHranilneVrednosti
                        ? "hranilne-vrednosti-kartica"
                        : "hranilne-vrednosti-kartica hranilne-vrednosti-prazno"
                    }
                  >
                    <strong>Hranilne vrednosti:</strong>{" "}
                    {oblikujHranilneVrednostiKartice(recept)}
                  </p>
                  <span>{recept.casPriprave} minut | Všečki: {recept.likes || 0}</span><br></br>

                  <OcenaZvezdice recept={recept} onSpremembaOcene={naloziRecepte} />

                  <button
                    type="button"
                    onClick={() => preklopiVsecek(recept.id)}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '6px',
                      background: 'transparent',
                      border: '1px solid #ccc',
                      padding: '6px 12px',
                      borderRadius: '6px',
                      cursor: 'pointer',
                      marginRight: '5px'
                    }}
                  >
                    {/* SVG ikona srčka */}
                    <svg
                      width="16"
                      height="16"
                      viewBox="0 0 24 24"
                      fill={jeVseckan ? "#ff4d4d" : "none"}
                      stroke={jeVseckan ? "#ff4d4d" : "currentColor"}
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path>
                    </svg>
                    <span>{jeVseckan ? 'Všečkano' : 'Všečkaj'}</span>
                  </button>
                  <OcenaZvezdice recept={recept} onSpremembaOcene={naloziRecepte} />
                  <button type="button" onClick={() => izbrisiRecept(recept.id)}>Izbriši</button>
                  <button type="button" onClick={() => urediRecept(recept)}>Uredi</button>
                </div>

                <Komentarji
                  receptId={recept.id}
                  prijavljenUporabnik={trenutniUporabnik}
                />
              </article>
            );
          })}
        </div>
      </main>
        )}
    </div>
  );
}

export default App;
