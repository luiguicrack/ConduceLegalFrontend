import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import Base from "../components/base";
import "../styles/Preguntas.css";

export default function Preguntas() {
    const [preguntas, setPreguntas] = useState([]);
    const [mensaje, setMensaje] = useState("");
    const [paginaActual, setPaginaActual] = useState(1);
    const preguntasPorPagina = 5;
    const navigate = useNavigate();

    const API_URL = "http://localhost:3000/api/preguntas";

    useEffect(() => {
        const fetchPreguntas = async () => {
            try {
                const res = await axios.get(API_URL);
                const preguntasArray = Array.isArray(res.data.data)
                    ? res.data.data
                    : Array.isArray(res.data)
                        ? res.data
                        : [];

                setPreguntas(preguntasArray);
            } catch (error) {
                console.error(error);
                setMensaje("Error al cargar las preguntas frecuentes.");
            }
        };

        fetchPreguntas();
    }, []);

    // ==== Paginación ====
    const totalPaginas = Math.ceil(preguntas.length / preguntasPorPagina);
    const indexUltima = paginaActual * preguntasPorPagina;
    const indexPrimera = indexUltima - preguntasPorPagina;
    const preguntasActuales = preguntas.slice(indexPrimera, indexUltima);

    const cambiarPagina = (nuevaPagina) => {
        if (nuevaPagina >= 1 && nuevaPagina <= totalPaginas) {
            setPaginaActual(nuevaPagina);
        }
    };

    return (
        <Base>
            <div className="faq-container">
                {/* ===== ENCABEZADO ===== */}
                <div className="faq-header">
                    <h2>❓ Preguntas Frecuentes</h2>
                    <p>Encuentra respuestas a tus dudas más comunes sobre tránsito y seguridad vial.</p>

                    <div className="faq-buttons">
                        <button
                            className="btn-agregar"
                            onClick={() => navigate("/agregar-pregunta")}
                        >
                            ➕ Añadir Pregunta
                        </button>

                        <button
                            className="btn-volver"
                            onClick={() => navigate("/dashboard")}
                        >
                            ← Volver al Dashboard
                        </button>
                    </div>
                </div>

                {/* ===== MENSAJE DE ALERTA ===== */}
                {mensaje && <p className="faq-alerta">{mensaje}</p>}

                {/* ===== LISTADO DE PREGUNTAS ===== */}
                <div className="faq-list">
                    {Array.isArray(preguntas) && preguntas.length > 0 ? (
                        preguntasActuales.map((p) => (
                            <div key={p.id_pregunta} className="faq-card">
                                <h3 className="faq-pregunta">
                                    {p.titulo_pregunta || "Pregunta sin título"}
                                </h3>
                                <p className="faq-respuesta">
                                    {p.respuesta || "No se ha proporcionado una respuesta."}
                                </p>
                            </div>
                        ))
                    ) : (
                        <p className="faq-vacio">No hay preguntas disponibles.</p>
                    )}
                </div>

                {/* ===== PAGINACIÓN ===== */}
                {preguntas.length > preguntasPorPagina && (
                    <div className="faq-paginacion">
                        <button
                            onClick={() => cambiarPagina(paginaActual - 1)}
                            disabled={paginaActual === 1}
                        >
                            ◀ Anterior
                        </button>
                        <span>
                            Página {paginaActual} de {totalPaginas}
                        </span>
                        <button
                            onClick={() => cambiarPagina(paginaActual + 1)}
                            disabled={paginaActual === totalPaginas}
                        >
                            Siguiente ▶
                        </button>
                    </div>
                )}
            </div>
        </Base>
    );
}
