import axios from "axios";

const API_URL = "http://localhost:3000/api/auth";

export const register = (data) => axios.post(`${API_URL}/registro`, data);
export const login = (data) => axios.post(`${API_URL}/login`, data);
