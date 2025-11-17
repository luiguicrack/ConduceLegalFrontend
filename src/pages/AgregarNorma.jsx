import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import Base from "../components/base";
import "../styles/AgregarConsejo.css"; // mismo estilo visual

export default function AgregarNorma() {
    const [form, setForm] = useState({
        numero_norma: "",
        titulo_norma: "",
        id_categoria: "",
        id_Cnorma: "",
        descripcion: "",
        fuente: "",
        fecha_emicion: "",
    });

    const [categorias, setCategorias] = useState([]);
    const [categoriasNorma, setCategoriasNorma] = useState([]);
    const [mensaje, setMensaje] = useState("");
    const navigate = useNavigate();
    const token = localStorage.getItem("token");

    const API_URL = "http://localhost:3000/api/gestion/normas";
    const API_CAT = "http://localhost:3000/api/categorias";
    const API_CATNORMA = "http://localhost:3000/api/categoria_norma";

    // Cargar categorías y categorías de norma desde la API
    useEffect(() => {
        const fetchData = async () => {
            try {
                const [resCat, resCatNorma] = await Promise.all([
                    axios.get(API_CAT, { headers: { Authorization: `Bearer ${token}` } }),
                    axios.get(API_CATNORMA, { headers: { Authorization: `Bearer ${token}` } }),
                ]);

                setCategorias(resCat.data || []);
                setCategoriasNorma(resCatNorma.data || []);
            } catch (error) {
                console.error("Error al cargar categorías:", error);
            }
        };
        fetchData();
    }, [token]);

    const handleChange = (e) => {
        setForm({ ...form, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await axios.post(API_URL, form, {
                headers: { Authorization: `Bearer ${token}` },
            });
            setMensaje("Norma agregada correctamente ✅");
            setTimeout(() => navigate("/gestion-normas"), 1000);
        } catch (error) {
            console.error("Error al guardar norma:", error);
            setMensaje("Error al guardar la norma ❌");
        }
    };

    return (
        <Base>
            <div className="formulario-container">
                <div className="header-section">
                    <button className="btn-volver" onClick={() => navigate("/gestion-normas")}>
                        ⬅️ Volver
                    </button>
                    <h2 className="gestion-title">Añadir Nueva Norma</h2>
                </div>

                <form className="form-agregar" onSubmit={handleSubmit}>
                    <input
                        name="numero_norma"
                        placeholder="Número de norma"
                        value={form.numero_norma}
                        onChange={handleChange}
                        required
                    />

                    <input
                        name="titulo_norma"
                        placeholder="Título de la norma"
                        value={form.titulo_norma}
                        onChange={handleChange}
                        required
                    />

                    {/* Categoría */}
                    <select
                        name="id_categoria"
                        value={form.id_categoria}
                        onChange={handleChange}
                        required
                    >
                        <option value="">Seleccione una categoría</option>
                        {categorias.map((cat) => (
                            <option
                                key={cat.id_categoria}
                                value={cat.id_categoria}
                            >
                                {cat.nombre_categoria}
                            </option>
                        ))}
                    </select>

                    {/* Categoría de Norma */}
                    <select
                        name="id_Cnorma"
                        value={form.id_Cnorma}
                        onChange={handleChange}
                        required
                    >
                        <option value="">Seleccione categoría de norma</option>
                        {categoriasNorma.map((cn) => (
                            <option
                                key={cn.id_Cnorma}
                                value={cn.id_Cnorma}
                            >
                                {cn.nombre_cnorma}
                            </option>
                        ))}
                    </select>

                    <textarea
                        name="descripcion"
                        placeholder="Descripción"
                        value={form.descripcion}
                        onChange={handleChange}
                        required
                    />

                    <input
                        name="fuente"
                        placeholder="Fuente"
                        value={form.fuente}
                        onChange={handleChange}
                        required
                    />

                    <input
                        type="date"
                        name="fecha_emicion"
                        value={form.fecha_emicion}
                        onChange={handleChange}
                        required
                    />

                    <button type="submit" className="btn-agregar">
                        Guardar Norma
                    </button>
                </form>

                {mensaje && <div className="alert">{mensaje}</div>}
            </div>
        </Base>
    );
}
