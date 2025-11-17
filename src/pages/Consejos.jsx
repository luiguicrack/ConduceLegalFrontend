import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import Base from "../components/base";
import "../styles/Consejos.css";

export default function Consejos() {
    const [consejos, setConsejos] = useState([]);
    const [categoriaSeleccionada, setCategoriaSeleccionada] = useState("");
    const [mensaje, setMensaje] = useState("");
    const [paginaActual, setPaginaActual] = useState(1);
    const consejosPorPagina = 8; // 🔹 Consejos por página
    const navigate = useNavigate();

    const API_URL = "http://localhost:3000/api/consejos";

    useEffect(() => {
        const fetchConsejos = async () => {
            try {
                const res = await axios.get(API_URL);

                const consejosArray = Array.isArray(res.data.data)
                    ? res.data.data
                    : Array.isArray(res.data)
                        ? res.data
                        : [];

                setConsejos(consejosArray);
            } catch (error) {
                console.error(error);
                setMensaje("Error al cargar los consejos.");
            }
        };

        fetchConsejos();
    }, []);

    // 🔹 Filtrado por categoría
    const consejosFiltrados = categoriaSeleccionada
        ? consejos.filter((c) => c.nombre_categoria === categoriaSeleccionada)
        : consejos;

    // 🔹 Cálculo de paginación
    const totalPaginas = Math.ceil(consejosFiltrados.length / consejosPorPagina);
    const indiceInicio = (paginaActual - 1) * consejosPorPagina;
    const indiceFin = indiceInicio + consejosPorPagina;
    const consejosPaginados = consejosFiltrados.slice(indiceInicio, indiceFin);

    // 🔹 Cambiar de página
    const siguientePagina = () => {
        if (paginaActual < totalPaginas) setPaginaActual(paginaActual + 1);
    };

    const paginaAnterior = () => {
        if (paginaActual > 1) setPaginaActual(paginaActual - 1);
    };

    // 🔹 Reiniciar página al cambiar categoría
    useEffect(() => {
        setPaginaActual(1);
    }, [categoriaSeleccionada]);

    return (
        <Base>
            <div className="consejos-container">
                <h2>🚗 Consejos Viales</h2>
                <p>Recomendaciones y buenas prácticas para conducir de forma segura y responsable.</p>

                {/* Botón volver */}
                <button className="btn-volver" onClick={() => navigate("/dashboard")}>
                    ← Volver al Dashboard
                </button>

                {/* Filtro por categoría */}
                <div className="consejos-filtros">
                    <label>Filtrar por categoría: </label>
                    <select
                        value={categoriaSeleccionada}
                        onChange={(e) => setCategoriaSeleccionada(e.target.value)}
                    >
                        <option value="">Todas</option>
                        <option value="Carro">Carro</option>
                        <option value="Moto">Moto</option>
                    </select>
                </div>

                {mensaje && <p className="consejos-alerta">{mensaje}</p>}

                <div className="consejos-grid">
                    {consejosPaginados.length > 0 ? (
                        consejosPaginados.map((c) => (
                            <div key={c.id_consejo} className="consejos-card">
                                <div className="consejos-etiqueta">
                                    {c.nombre_categoria || "General"}
                                </div>
                                <h3>
                                    {c.numero_consejo ? `#${c.numero_consejo} - ` : ""}
                                    {c.titulo_consejo}
                                </h3>
                                <p>{c.descripcion}</p>
                                <p className="consejos-fuente">
                                    Norma relacionada: {c.titulo_norma || "N/A"} | Estado:{" "}
                                    {c.nombre_estado || "N/A"}
                                </p>
                                <p className="consejos-fecha">
                                    Fecha: {c.fecha_creacion?.substring(0, 10)}
                                </p>
                            </div>
                        ))
                    ) : (
                        <p>No hay consejos disponibles.</p>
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
