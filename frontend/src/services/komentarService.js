import api from "./api";

const pridobiKomentarje = (receptId) =>
    api.get(`/komentarji/${receptId}`);

const dodajKomentar = (receptId, besedilo) =>
    api.post(`/komentarji/${receptId}`, { besedilo });

const komentarService = {
    pridobiKomentarje,
    dodajKomentar
};

export default komentarService;