import api from "./api";

const registriraj = (username, email, password) => {
  return api.post("/auth/register", { username, email, password });
};

const prijava = (username, password) => {
  return api.post("/auth/login", { username, password });
};

const odjava = () => {
  return api.post("/auth/logout");
};

const authService = {
  registriraj,
  prijava,
   odjava,
};

export default authService;