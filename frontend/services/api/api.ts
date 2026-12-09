import axios from "axios";

const API_BASE_URL="http://192.168.0.125:3333"

const api = axios.create({
    baseURL: API_BASE_URL,
    headers: {
        "Content-Type": "application/json"
    }
});

export default api;
