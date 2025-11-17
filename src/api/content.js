import axios from "axios";

const API_URL = "http://localhost:3000/api";

export const getConsejos = () => axios.get(`${API_URL}/consejos`);
export const getLeyes = () => axios.get(`${API_URL}/leyes`);
export const getNoticias = () => axios.get(`${API_URL}/noticias`);
export const getPreguntas = () => axios.get(`${API_URL}/preguntas`);
export const buscar = (q) => axios.get(`${API_URL}/busqueda?q=${q}`);
export const getNormasPorVehiculo = (tipo) => axios.get(`${API_URL}/normas/${tipo}`);
