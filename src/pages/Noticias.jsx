import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import Base from "../components/base";
import "../styles/Noticias.css";

export default function Noticias() {
    const [noticias, setNoticias] = useState([]);
    const [mensaje, setMensaje] = useState("");
    const [paginaActual, setPaginaActual] = useState(1);
    const noticiasPorPagina = 5;
    const navigate = useNavigate();

    const API_URL = "http://localhost:3000/api/noticias";

    useEffect(() => {
        const fetchNoticias = async () => {
            try {
                const res = await axios.get(API_URL);
                const noticiasArray = Array.isArray(res.data.data)
                    ? res.data.data
                    : Array.isArray(res.data)
                        ? res.data
                        : [];
                setNoticias(noticiasArray);
            } catch (error) {
                console.error(error);
                setMensaje("Error al cargar las noticias.");
            }
        };

        fetchNoticias();
    }, []);

    // --- PAGINACIÓN ---
    const indexUltima = paginaActual * noticiasPorPagina;
    const indexPrimera = indexUltima - noticiasPorPagina;
    const noticiasPagina = noticias.slice(indexPrimera, indexUltima);
    const totalPaginas = Math.ceil(noticias.length / noticiasPorPagina);

    const cambiarPagina = (num) => setPaginaActual(num);

    return (
        <Base>
            <div className="noticias-container">
                <div className="noticias-header">
                    <h2>Noticias Viales</h2>
                    <span className="noticias-verificada">Actualizado</span>
                </div>

                <p className="noticias-subtitulo">
                    Información sobre movilidad, tránsito y seguridad vial en tu zona.
                </p>

                <button className="btn-volver" onClick={() => navigate("/dashboard")}>
                    ← Volver al Dashboard
                </button>

                {mensaje && <p className="noticias-alerta">{mensaje}</p>}

                <div className="noticias-grid">
                    {Array.isArray(noticiasPagina) && noticiasPagina.length > 0 ? (
                        noticiasPagina.map((n) => (
                            <div key={n.id_noticia} className="noticias-card">
                                <span className="noticias-etiqueta">
                                    {n.nombre_estado || "General"}
                                </span>
                                <h3>{n.titulo_noticia}</h3>
                                <p className="noticias-contenido">
                                    {n.contenido_noticia?.slice(0, 150)}...
                                </p>
                                <div className="noticias-info">
                                    <span>
                                        Publicación: {n.fecha_publicacion?.substring(0, 10)}
                                    </span>
                                    <span>Fuente: {n.fuente || "Desconocida"}</span>
                                </div>
                                <Link
                                    to={`/noticia/${n.id_noticia}`}
                                    className="noticias-leer"
                                >
                                    Ver más →
                                </Link>
                            </div>
                        ))
                    ) : (
                        <p>No hay noticias disponibles.</p>
                    )}
                </div>

                {/* --- PAGINACIÓN --- */}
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
            </div>
        </Base>
    );
}
