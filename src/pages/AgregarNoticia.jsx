import { useState, useEffect } from "react";
import axios from "axios";
import Base from "../components/base";
import { useNavigate } from "react-router-dom";
import "../styles/AgregarNoticia.css";

export default function AgregarNoticia() {
    const [formData, setFormData] = useState({
        titulo_noticia: "",
        contenido_noticia: "",
        fecha_publicacion: "",
        fuente: "",
        id_estado: "",
    });

    const [estados, setEstados] = useState([]);
    const [mensaje, setMensaje] = useState("");
    const navigate = useNavigate();

    const API_URL = "http://localhost:3000/api/noticias";
    const ESTADOS_URL = "http://localhost:3000/api/estados";

    // Cargar estados al iniciar
    useEffect(() => {
        const token = localStorage.getItem("token"); // definido dentro del useEffect
        const obtenerEstados = async () => {
            try {
                const res = await axios.get(ESTADOS_URL, {
                    headers: token ? { Authorization: `Bearer ${token}` } : {},
                });
                const data = Array.isArray(res.data)
                    ? res.data
                    : res.data?.data || res.data?.estados || [];
                setEstados(data);
            } catch (error) {
                console.error("Error al obtener estados:", error);
            }
        };
        obtenerEstados();
    }, []); // ya no necesita token como dependencia

    // Controlar cambios en el formulario
    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value,
        });
    };

    // Enviar nueva noticia al backend
    const handleSubmit = async (e) => {
        e.preventDefault();
        const token = localStorage.getItem("token"); // también aquí dentro
        try {
            const payload = {
                titulo: formData.titulo_noticia,
                descripcion: formData.contenido_noticia,
                fecha_publicacion: formData.fecha_publicacion,
                fuente: formData.fuente,
                id_estado: parseInt(formData.id_estado, 10),
            };

            await axios.post(API_URL, payload, {
                headers: token ? { Authorization: `Bearer ${token}` } : {},
            });

            setMensaje("✅ Noticia creada correctamente");
            setTimeout(() => navigate("/gestion-noticias"), 1500);
        } catch (error) {
            console.error("Error al crear noticia:", error);
            setMensaje("❌ Error al crear noticia");
        }
    };

    return (
        <Base>
            <div className="gestion-container">
                <div className="header-section">
                    <button
                        className="btn-volver"
                        onClick={() => navigate("/gestion-noticias")}
                    >
                        ⬅️ Volver
                    </button>
                    <h2 className="gestion-title">Agregar Nueva Noticia</h2>
                </div>

                {mensaje && <div className="alert">{mensaje}</div>}

                <form className="formulario" onSubmit={handleSubmit}>
                    <label>Título</label>
                    <input
                        type="text"
                        name="titulo_noticia"
                        value={formData.titulo_noticia}
                        onChange={handleChange}
                        required
                    />

                    <label>Contenido</label>
                    <textarea
                        name="contenido_noticia"
                        value={formData.contenido_noticia}
                        onChange={handleChange}
                        required
                    />

                    <label>Fecha de publicación</label>
                    <input
                        type="date"
                        name="fecha_publicacion"
                        value={formData.fecha_publicacion}
                        onChange={handleChange}
                        required
                    />

                    <label>Fuente</label>
                    <input
                        type="text"
                        name="fuente"
                        value={formData.fuente}
                        onChange={handleChange}
                        required
                    />

                    <label>Estado</label>
                    <select
                        name="id_estado"
                        value={formData.id_estado}
                        onChange={handleChange}
                        required
                    >
                        <option value="">Seleccione un estado</option>
                        {estados.map((e) => (
                            <option key={e.id_estado} value={e.id_estado}>
                                {e.nombre_estado}
                            </option>
                        ))}
                    </select>

                    <div className="botones-form">
                        <button type="submit" className="btn-primary">
                            Guardar
                        </button>
                    </div>
                </form>
            </div>
        </Base>
    );
}
