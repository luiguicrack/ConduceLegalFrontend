import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import Base from "../components/base";
import "../styles/Leyes.css";

export default function Leyes() {
    const [leyes, setLeyes] = useState([]);
    const [categoriaSeleccionada, setCategoriaSeleccionada] = useState("");
    const [mensaje, setMensaje] = useState("");
    const [paginaActual, setPaginaActual] = useState(1);
    const leyesPorPagina = 8; // 🔹 Número de registros por página

    const navigate = useNavigate();
    const API_URL = "http://localhost:3000/api/leyes";

    useEffect(() => {
        const fetchLeyes = async () => {
            try {
                const res = await axios.get(API_URL);
                const leyesArray = Array.isArray(res.data.data)
                    ? res.data.data
                    : Array.isArray(res.data)
                        ? res.data
                        : [];
                setLeyes(leyesArray);
            } catch (error) {
                console.error(error);
                setMensaje("Error al cargar las leyes.");
            }
        };
        fetchLeyes();
    }, []);

    // 🔹 Obtener categorías únicas
    const categorias = Array.from(new Set(leyes.map(l => l.nombre_categoria))).filter(Boolean);

    // 🔹 Filtrado por categoría
    const leyesFiltradas = categoriaSeleccionada
        ? leyes.filter(l => l.nombre_categoria === categoriaSeleccionada)
        : leyes;

    // 🔹 Calcular datos para paginación
    const totalPaginas = Math.ceil(leyesFiltradas.length / leyesPorPagina);
    const indiceInicio = (paginaActual - 1) * leyesPorPagina;
    const indiceFin = indiceInicio + leyesPorPagina;
    const leyesPaginadas = leyesFiltradas.slice(indiceInicio, indiceFin);

    // 🔹 Funciones para cambiar página
    const siguientePagina = () => {
        if (paginaActual < totalPaginas) setPaginaActual(paginaActual + 1);
    };

    const paginaAnterior = () => {
        if (paginaActual > 1) setPaginaActual(paginaActual - 1);
    };

    // 🔹 Reiniciar a página 1 al cambiar categoría
    useEffect(() => {
        setPaginaActual(1);
    }, [categoriaSeleccionada]);

    return (
        <Base>
            <div className="leyes-container">
                <h2>📚 Leyes y Normativas</h2>
                <p>Consulta las leyes más recientes sobre tránsito y seguridad vial.</p>

                {/* Botón volver */}
                <button className="btn-volver" onClick={() => navigate("/dashboard")}>
                    ← Volver al Dashboard
                </button>

                {/* Filtro por categoría */}
                <div className="leyes-filtros">
                    <label>Filtrar por categoría: </label>
                    <select
                        value={categoriaSeleccionada}
                        onChange={(e) => setCategoriaSeleccionada(e.target.value)}
                    >
                        <option value="">Todas</option>
                        {categorias.map((cat, idx) => (
                            <option key={idx} value={cat}>
                                {cat}
                            </option>
                        ))}
                    </select>
                </div>

                {mensaje && <p className="leyes-alerta">{mensaje}</p>}

                <div className="leyes-grid">
                    {leyesPaginadas.length > 0 ? (
                        leyesPaginadas.map((l) => (
                            <div key={l.id_norma} className="leyes-card">
                                <div className="leyes-etiqueta">
                                    {l.nombre_categoria || "General"}
                                </div>
                                <h3>
                                    {l.numero_norma ? `#${l.numero_norma} - ` : ""}
                                    {l.titulo_norma}
                                </h3>
                                <p>{l.descripcion}</p>
                                <p className="leyes-fuente">
                                    Fuente: {l.fuente || "Fuente oficial"} | Estado:{" "}
                                    {l.nombre_estado || "N/A"}
                                </p>
                                <p className="leyes-fecha">
                                    Fecha de emisión: {l.fecha_emicion?.substring(0, 10)}
                                </p>
                                <p className="leyes-tipo">
                                    Tipo de norma: {l.tipo_norma || "N/A"}
                                </p>
                            </div>
                        ))
                    ) : (
                        <p>No hay leyes disponibles.</p>
                    )}
                </div>

                {/* 🔹 Controles de paginación */}
                {totalPaginas > 1 && (
                    <div className="paginacion">
                        <button
                            className="btn-pagina"
                            onClick={paginaAnterior}
                            disabled={paginaActual === 1}
                        >
                            ← Anterior
                        </button>
                        <span>
                            Página {paginaActual} de {totalPaginas}
                        </span>
                        <button
                            className="btn-pagina"
                            onClick={siguientePagina}
                            disabled={paginaActual === totalPaginas}
                        >
                            Siguiente →
                        </button>
                    </div>
                )}
            </div>
        </Base>
    );
}
