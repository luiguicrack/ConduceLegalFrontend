import { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import Base from "../components/base";
import "../styles/AgregarPregunta.css";

export default function AgregarPregunta() {
    const [form, setForm] = useState({
        titulo_pregunta: "",
        respuesta: "",
    });
    const [mensaje, setMensaje] = useState("");
    const navigate = useNavigate();

    const handleChange = (e) => {
        setForm({ ...form, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            const token = localStorage.getItem("token");

            // 🔹 Forzar que siempre use el id_usuario = 1
            const payload = {
                titulo_pregunta: form.titulo_pregunta,
                respuesta: form.respuesta,
                id_usuario: 1, // ✅ Valor fijo
            };

            await axios.post(
                "http://localhost:3000/api/faq/preguntas",
                payload,
                {
                    headers: { Authorization: `Bearer ${token}` },
                }
            );

            setMensaje("✅ Pregunta agregada correctamente");
            setForm({ titulo_pregunta: "", respuesta: "" });

            setTimeout(() => navigate("/preguntas"), 1500);
        } catch (err) {
            console.error(err);
            setMensaje(
                err.response?.data?.message ||
                "❌ Error al agregar la pregunta. Intenta nuevamente."
            );
        }
    };

    return (
        <Base>
            <div className="agregar-contenedor">
                <h2> Añadir Nueva Pregunta</h2>

                <form className="agregar-formulario" onSubmit={handleSubmit}>
                    <label>Título de la pregunta:</label>
                    <input
                        type="text"
                        name="titulo_pregunta"
                        value={form.titulo_pregunta}
                        onChange={handleChange}
                        placeholder="Ejemplo: ¿Cómo puedo renovar mi licencia?"
                        required
                    />

                    <label>Respuesta:</label>
                    <textarea
                        name="respuesta"
                        value={form.respuesta}
                        onChange={handleChange}
                        placeholder="Escribe aquí la respuesta detallada..."
                        rows="5"
                        required
                    ></textarea>

                    <button type="submit" className="btn-guardar">
                        Guardar Pregunta
                    </button>
                    <button
                        type="button"
                        className="btn-volver"
                        onClick={() => navigate("/preguntas")}
                    >
                        ← Volver
                    </button>
                </form>

                {mensaje && <p className="mensaje">{mensaje}</p>}
            </div>
        </Base>
    );
}
