import api from "./api";

const registriraj = (username, email, password) => {
  return api.post("/auth/register", { username, email, password });
};

const authService = {
  registriraj,
};

export default authService;