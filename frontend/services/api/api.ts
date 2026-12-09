import axios from "axios";

// Definida em frontend/.env (veja .env.example). Em dispositivo físico,
// use o IP da máquina que roda o backend, não "localhost".
const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL ?? "http://localhost:3333";

const api = axios.create({
    baseURL: API_BASE_URL,
    headers: {
        "Content-Type": "application/json"
    }
});

export default api;
