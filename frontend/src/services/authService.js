import api from "./api";

const registriraj = (username, email, password) => {
  return api.post("/auth/register", { username, email, password });
};

const prijava = (username, password) => {
  return api.post("/auth/login", { username, password });
};

const authService = {
  registriraj,
  prijava,
};

export default authService;