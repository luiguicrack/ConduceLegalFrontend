import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import Base from "../components/base";
import "../styles/GestionConsejos.css";

export default function AgregarConsejo() {
    const [form, setForm] = useState({
        numero_consejo: "",
        titulo_consejo: "",
        descripcion: "",
        id_categoria: "",
        id_estado: "",
        id_norma: "",
    });

    const [categorias, setCategorias] = useState([]);
    const [estados, setEstados] = useState([]);
    const [normas, setNormas] = useState([]);
    const [mensaje, setMensaje] = useState("");
    const navigate = useNavigate();
    const token = localStorage.getItem("token");

    const API_URL = "http://localhost:3000/api/consejos";
    const API_CAT = "http://localhost:3000/api/categorias";
    const API_EST = "http://localhost:3000/api/estados";
    const API_NORM = "http://localhost:3000/api/gestion/normas";

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [resCat, resEst, resNorm] = await Promise.all([
                    axios.get(API_CAT, { headers: { Authorization: `Bearer ${token}` } }),
                    axios.get(API_EST, { headers: { Authorization: `Bearer ${token}` } }),
                    axios.get(API_NORM, { headers: { Authorization: `Bearer ${token}` } }),
                ]);

                setCategorias(resCat.data || []);
                setEstados(resEst.data || []);
                setNormas(resNorm.data || []);
            } catch (error) {
                console.error("Error al cargar catálogos:", error);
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
            setMensaje("Consejo agregado correctamente ✅");
            setTimeout(() => navigate("/gestion-consejos"), 1000);
        } catch (error) {
            console.error("Error al guardar consejo:", error);
            setMensaje("Error al guardar el consejo ❌");
        }
    };

    return (
        <Base>
            <div className="formulario-container">
                <div className="header-section">
                    <button className="btn-volver" onClick={() => navigate("/gestion-consejos")}>
                        ⬅️ Volver
                    </button>
                    <h2 className="gestion-title">Añadir Nuevo Consejo</h2>
                </div>

                <form className="form-agregar" onSubmit={handleSubmit}>
                    <input
                        name="numero_consejo"
                        placeholder="Número del consejo"
                        value={form.numero_consejo}
                        onChange={handleChange}
                        required
                    />

                    <input
                        name="titulo_consejo"
                        placeholder="Título del consejo"
                        value={form.titulo_consejo}
                        onChange={handleChange}
                        required
                    />

                    <textarea
                        name="descripcion"
                        placeholder="Descripción"
                        value={form.descripcion}
                        onChange={handleChange}
                        required
                    />

                    <select
                        name="id_categoria"
                        value={form.id_categoria}
                        onChange={handleChange}
                        required
                    >
                        <option value="">Seleccione una categoría</option>
                        {categorias.map((cat) => (
                            <option key={cat.id_categoria} value={cat.id_categoria}>
                                {cat.nombre_categoria}
                            </option>
                        ))}
                    </select>

                    <select
                        name="id_estado"
                        value={form.id_estado}
                        onChange={handleChange}
                        required
                    >
                        <option value="">Seleccione un estado</option>
                        {estados.map((est) => (
                            <option key={est.id_estado} value={est.id_estado}>
                                {est.nombre_estado}
                            </option>
                        ))}
                    </select>

                    <select
                        name="id_norma"
                        value={form.id_norma}
                        onChange={handleChange}
                        required
                    >
                        <option value="">Seleccione una norma</option>
                        {normas.map((n) => (
                            <option key={n.id_norma} value={n.id_norma}>
                                {n.titulo_norma}
                            </option>
                        ))}
                    </select>

                    <button type="submit" className="btn-agregar">
                        Guardar Consejo
                    </button>
                </form>

                {mensaje && <div className="alert">{mensaje}</div>}
            </div>
        </Base>
    );
}