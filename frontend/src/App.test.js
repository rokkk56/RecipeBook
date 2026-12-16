import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import App from "./App";
import receptService from "./services/receptService";
import komentarService from "./services/komentarService";

jest.mock("./services/receptService", () => ({
  __esModule: true,
  default: {
    pridobiVseRecepte: jest.fn(),
    dodajRecept: jest.fn(),
    posodobiRecept: jest.fn(),
    izbrisiRecept: jest.fn(),
    vseckajRecept: jest.fn(),
    odstraniVsecek: jest.fn(),
  },
}));

jest.mock("./services/komentarService", () => ({
  __esModule: true,
  default: {
    pridobiKomentarje: jest.fn(),
    dodajKomentar: jest.fn(),
  },
}));

jest.mock("./services/authService", () => ({
  __esModule: true,
  default: {
    odjava: jest.fn(),
  },
}));

jest.mock("./services/ocenaService", () => ({
  __esModule: true,
  default: {
    dodajOceno: jest.fn(),
    spremeniOceno: jest.fn(),
    izbrisiOceno: jest.fn(),
  },
}));

const zacetniRecepti = [
  {
    id: 1,
    naziv: "Testni recept",
    opis: "Opis recepta",
    sestavine: "Testenine",
    casPriprave: 15,
    kategorija: "KOSILO",
    likes: 0,
    kalorije: 450,
    beljakovine: 30,
    povprecnaOcena: 0,
    steviloOcen: 0,
  },
  {
    id: 2,
    naziv: "Stari recept",
    opis: "Brez hranilnih vrednosti",
    sestavine: "Kruh",
    casPriprave: 5,
    kategorija: "ZAJTRK",
    likes: 0,
    kalorije: null,
    beljakovine: null,
    povprecnaOcena: 0,
    steviloOcen: 0,
  },
];

describe("TASK-9.4 Vnos hranilnih vrednosti v obrazcu recepta", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    receptService.pridobiVseRecepte.mockResolvedValue({ data: zacetniRecepti });
    receptService.dodajRecept.mockResolvedValue({ data: {} });
    receptService.posodobiRecept.mockResolvedValue({ data: {} });
    komentarService.pridobiKomentarje.mockResolvedValue({ data: [] });
  });

  test("preveri neveljavne vrednosti ob poljih in pošlje veljaven recept", async () => {
    render(<App />);
    await screen.findAllByText("Testni recept");

    fireEvent.change(screen.getByLabelText("Naziv recepta"), { target: { value: "Omleta" } });
    fireEvent.change(screen.getByLabelText("Opis"), { target: { value: "Jutranja omleta" } });
    fireEvent.change(screen.getByLabelText("Sestavine"), { target: { value: "3 jajca" } });
    fireEvent.change(screen.getByLabelText("Čas priprave"), { target: { value: "8" } });
    fireEvent.change(screen.getByLabelText("Kalorije (kcal)"), { target: { value: "-100" } });
    fireEvent.change(screen.getByLabelText("Beljakovine (g)"), { target: { value: "1200" } });

    fireEvent.click(screen.getByRole("button", { name: "Dodaj recept" }));

    expect(receptService.dodajRecept).not.toHaveBeenCalled();
    expect(screen.getByText("Kalorije morajo biti med 0 in 5000.")).toBeInTheDocument();
    expect(screen.getByText("Beljakovine morajo biti med 0 in 1000 g.")).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText("Kalorije (kcal)"), { target: { value: "450" } });
    fireEvent.change(screen.getByLabelText("Beljakovine (g)"), { target: { value: "30" } });

    fireEvent.click(screen.getByRole("button", { name: "Dodaj recept" }));

    await waitFor(() => {
      expect(receptService.dodajRecept).toHaveBeenCalledWith({
        naziv: "Omleta",
        opis: "Jutranja omleta",
        sestavine: "3 jajca",
        casPriprave: 8,
        kategorija: "ZAJTRK",
        kalorije: 450,
        beljakovine: 30,
      });
    });
  });

  test("dovoljuje shranjevanje recepta s praznimi hranilnimi vrednostmi (null)", async () => {
    render(<App />);
    await screen.findAllByText("Testni recept");

    fireEvent.change(screen.getByLabelText("Naziv recepta"), { target: { value: "Čaj" } });
    fireEvent.change(screen.getByLabelText("Opis"), { target: { value: "Zeliščni čaj" } });
    fireEvent.change(screen.getByLabelText("Sestavine"), { target: { value: "Voda, meta" } });
    fireEvent.change(screen.getByLabelText("Čas priprave"), { target: { value: "5" } });

    fireEvent.click(screen.getByRole("button", { name: "Dodaj recept" }));

    await waitFor(() => {
      expect(receptService.dodajRecept).toHaveBeenCalledWith({
        naziv: "Čaj",
        opis: "Zeliščni čaj",
        sestavine: "Voda, meta",
        casPriprave: 5,
        kategorija: "ZAJTRK",
        kalorije: null,
        beljakovine: null,
      });
    });
  });

  test("pri urejanju izpolni polji z obstoječimi vrednostmi in shrani spremembe", async () => {
    render(<App />);
    await screen.findAllByText("Testni recept");

    const gumbiUredi = screen.getAllByRole("button", { name: "Uredi" });
    fireEvent.click(gumbiUredi[0]);

    expect(screen.getByLabelText("Kalorije (kcal)")).toHaveValue(450);
    expect(screen.getByLabelText("Beljakovine (g)")).toHaveValue(30);

    fireEvent.change(screen.getByLabelText("Kalorije (kcal)"), { target: { value: "380" } });
    fireEvent.click(screen.getByRole("button", { name: "Shrani spremembe" }));

    await waitFor(() => {
      expect(receptService.posodobiRecept).toHaveBeenCalledWith(1, {
        naziv: "Testni recept",
        opis: "Opis recepta",
        sestavine: "Testenine",
        casPriprave: 15,
        kategorija: "KOSILO",
        kalorije: 380,
        beljakovine: 30,
      });
    });
  });
});

describe("TASK-9.5 Prikaz hranilnih vrednosti na kartici recepta", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    receptService.pridobiVseRecepte.mockResolvedValue({ data: zacetniRecepti });
    komentarService.pridobiKomentarje.mockResolvedValue({ data: [] });
  });

  test("prikaže hranilne vrednosti na kartici ter sporočilo za recept brez podatkov", async () => {
    render(<App />);
    await screen.findByText("Testni recept");

    const kartice = screen.getAllByRole("article");
    expect(kartice).toHaveLength(2);

    expect(within(kartice[0]).getByText(/450 kcal · 30 g beljakovin/)).toBeInTheDocument();
    expect(within(kartice[0]).getAllByText("Še ni ocen")).toHaveLength(1);
    expect(within(kartice[1]).getByText(/Hranilne vrednosti niso podane/)).toBeInTheDocument();
  });
});

describe("TASK-9.6 Filtriranje in razvrščanje po hranilnih vrednostih", () => {
  const receptiZaFilter = [
    {
      id: 1,
      naziv: "Lahka solata",
      opis: "Solata",
      sestavine: "Solata",
      casPriprave: 10,
      kategorija: "KOSILO",
      likes: 0,
      kalorije: 300,
      beljakovine: 12,
      povprecnaOcena: 0,
      steviloOcen: 0,
    },
    {
      id: 2,
      naziv: "Proteinska skleda",
      opis: "Skleda",
      sestavine: "Piščanec",
      casPriprave: 25,
      kategorija: "KOSILO",
      likes: 0,
      kalorije: 700,
      beljakovine: 45,
      povprecnaOcena: 0,
      steviloOcen: 0,
    },
    {
      id: 3,
      naziv: "Stari recept",
      opis: "Brez podatkov",
      sestavine: "Kruh",
      casPriprave: 5,
      kategorija: "ZAJTRK",
      likes: 0,
      kalorije: null,
      beljakovine: null,
      povprecnaOcena: 0,
      steviloOcen: 0,
    },
  ];

  beforeEach(() => {
    jest.clearAllMocks();
    receptService.pridobiVseRecepte.mockResolvedValue({ data: receptiZaFilter });
    komentarService.pridobiKomentarje.mockResolvedValue({ data: [] });
  });

  test("filtrira po največ kcal, vsaj g beljakovin, prikaže sporočilo ob praznem rezultatu in razvrsti", async () => {
    render(<App />);
    await screen.findByText("Lahka solata");
    await screen.findAllByText("Za objavo komentarja se morate prijaviti.");

    const imenaKartic = () =>
      screen
        .getAllByRole("article")
        .map((a) => within(a).getAllByRole("heading", { level: 3 })[0].textContent);

    fireEvent.change(screen.getByLabelText("Največ kcal"), { target: { value: "500" } });
    expect(imenaKartic()).toEqual(["Lahka solata"]);

    fireEvent.change(screen.getByLabelText("Največ kcal"), { target: { value: "200" } });
    expect(screen.queryAllByRole("article")).toHaveLength(0);
    expect(
      screen.getByText("Ni receptov, ki bi ustrezali izbranim hranilnim vrednostim.")
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Ponastavi filtre" }));
    expect(screen.getAllByRole("article")).toHaveLength(3);

    fireEvent.change(screen.getByLabelText("Vsaj g beljakovin"), { target: { value: "30" } });
    expect(imenaKartic()).toEqual(["Proteinska skleda"]);

    fireEvent.click(screen.getByRole("button", { name: "Ponastavi filtre" }));

    fireEvent.change(screen.getByLabelText("Razvrsti"), {
      target: { value: "kalorije-narascajoce" },
    });
    expect(imenaKartic()).toEqual(["Lahka solata", "Proteinska skleda", "Stari recept"]);

    fireEvent.change(screen.getByLabelText("Razvrsti"), {
      target: { value: "beljakovine-padajoce" },
    });
    expect(imenaKartic()).toEqual(["Proteinska skleda", "Lahka solata", "Stari recept"]);
  });
});
