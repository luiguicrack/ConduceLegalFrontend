import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Base from "../components/base";
import "../styles/GestionPreguntas.css";
import { FaSearch, FaTrash, FaArrowLeft } from "react-icons/fa";

export default function GestionPreguntas() {
    const navigate = useNavigate();
    const [preguntas, setPreguntas] = useState([]);
    const [preguntasOriginal, setPreguntasOriginal] = useState([]);
    const [busqueda, setBusqueda] = useState("");
    const [cargando, setCargando] = useState(true);
    const [paginaActual, setPaginaActual] = useState(1);
    const preguntasPorPagina = 5;

    const API_URL = "http://localhost:3000/api/faq/preguntas";

    useEffect(() => {
        cargarPreguntas();
    }, []);

    const cargarPreguntas = async () => {
        setCargando(true);
        try {
            const res = await fetch(API_URL);
            const data = await res.json();

            if (Array.isArray(data.data)) {
                const ordenadas = [...data.data].sort((a, b) => a.id_pregunta - b.id_pregunta);
                setPreguntas(ordenadas);
                setPreguntasOriginal(ordenadas);
            } else {
                setPreguntas([]);
            }
        } catch (err) {
            console.error("Error al obtener preguntas:", err);
            setPreguntas([]);
        } finally {
            setCargando(false);
        }
    };

    const buscarPorId = (e) => {
        e.preventDefault();

        if (!busqueda.trim()) {
            setPreguntas(preguntasOriginal);
            return;
        }

        const idBuscado = parseInt(busqueda.trim());
        if (isNaN(idBuscado)) {
            alert("Por favor ingresa un número de ID válido.");
            return;
        }

        const resultado = preguntasOriginal.filter((p) => p.id_pregunta === idBuscado);
        setPreguntas(resultado);
        setPaginaActual(1);
    };

    const eliminarPregunta = async (id) => {
        if (!window.confirm("¿Estás seguro de eliminar esta pregunta?")) return;

        try {
            const res = await fetch(`${API_URL}/${id}`, {
                method: "DELETE",
                headers: { "Content-Type": "application/json" },
            });

            if (res.ok) {
                alert("Pregunta eliminada correctamente");
                cargarPreguntas();
            } else {
                alert("Error al eliminar la pregunta");
            }
        } catch (err) {
            console.error("Error al eliminar pregunta:", err);
        }
    };

    // ===== Paginación =====
    const indexUltima = paginaActual * preguntasPorPagina;
    const indexPrimera = indexUltima - preguntasPorPagina;
    const preguntasActuales = preguntas.slice(indexPrimera, indexUltima);
    const totalPaginas = Math.ceil(preguntas.length / preguntasPorPagina);

    const cambiarPagina = (nuevaPagina) => {
        if (nuevaPagina >= 1 && nuevaPagina <= totalPaginas) {
            setPaginaActual(nuevaPagina);
        }
    };

    return (
        <Base>
            <div className="gestion-preguntas-container">
                {/* ===== ENCABEZADO ===== */}
                <div className="header-section">
                    <h2 className="gestion-title">Gestión de Preguntas Frecuentes</h2>

                    <button className="btn-volver" onClick={() => navigate("/gestion")}>
                        <FaArrowLeft /> Volver
                    </button>
                </div>

                {/* ===== BUSCADOR ===== */}
                <form className="search-container" onSubmit={buscarPorId}>
                    <input
                        type="number"
                        placeholder="Buscar por ID..."
                        className="search-input"
                        value={busqueda}
                        onChange={(e) => setBusqueda(e.target.value)}
                    />
                    <button type="submit" className="search-button">
                        <FaSearch /> Buscar
                    </button>
                    <button
                        type="button"
                        className="reset-button"
                        onClick={() => {
                            setBusqueda("");
                            setPreguntas(preguntasOriginal);
                        }}
                    >
                        Restablecer
                    </button>
                </form>

                {/* ===== TABLA ===== */}
                {cargando ? (
                    <p className="alert">Cargando preguntas...</p>
                ) : preguntas.length === 0 ? (
                    <p className="alert">No hay preguntas disponibles.</p>
                ) : (
                    <>
                        <table className="tabla-preguntas">
                            <thead>
                                <tr>
                                    <th>ID</th>
                                    <th>Pregunta</th>
                                    <th>Respuesta</th>
                                    <th>Fecha</th>
                                    <th>Acciones</th>
                                </tr>
                            </thead>
                            <tbody>
                                {preguntasActuales.map((p) => (
                                    <tr key={p.id_pregunta}>
                                        <td>{p.id_pregunta}</td>
                                        <td className="texto-limitado">{p.pregunta}</td>
                                        <td className="texto-limitado">{p.respuesta}</td>
                                        <td>{new Date(p.fecha_creacion).toLocaleDateString()}</td>
                                        <td>
                                            <button
                                                className="btn-eliminar"
                                                onClick={() => eliminarPregunta(p.id_pregunta)}
                                            >
                                                <FaTrash />
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>

                        {/* ===== PAGINACIÓN ===== */}
                        {totalPaginas > 1 && (
                            <div className="paginacion">
                                <button
                                    onClick={() => cambiarPagina(paginaActual - 1)}
                                    disabled={paginaActual === 1}
                                >
                                    Anterior
                                </button>
                                <span>
                                    Página {paginaActual} de {totalPaginas}
                                </span>
                                <button
                                    onClick={() => cambiarPagina(paginaActual + 1)}
                                    disabled={paginaActual === totalPaginas}
                                >
                                    Siguiente
                                </button>
                            </div>
                        )}
                    </>
                )}
            </div>
        </Base>
    );
}
