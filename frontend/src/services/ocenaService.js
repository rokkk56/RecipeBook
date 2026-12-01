import api from "./api";

// vrednost = število zvezdic od 1 do 5
const dodajOceno = (receptId, vrednost) => {
    return api.post(`/recepti/${receptId}/ocene`, { vrednost });
};

const spremeniOceno = (id, vrednost) => {
    return api.put(`/ocene/${id}`, { vrednost });
};

const izbrisiOceno = (id) => {
    return api.delete(`/ocene/${id}`);
};

const ocenaService = {
    dodajOceno,
    spremeniOceno,
    izbrisiOceno,
};

export default ocenaService;
