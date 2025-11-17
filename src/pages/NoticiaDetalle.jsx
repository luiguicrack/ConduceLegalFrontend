import { useParams, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import axios from "axios";
import Base from "../components/base";
import "../styles/Noticias.css"; // reutilizamos el mismo estilo

export default function NoticiaDetalle() {
    const { id } = useParams();
    const navigate = useNavigate();
    const [noticia, setNoticia] = useState(null);
    const [mensaje, setMensaje] = useState("");

    useEffect(() => {
        const fetchNoticia = async () => {
            try {
                // ✅ URL definida dentro del useEffect (sin warnings)
                const res = await axios.get(`http://localhost:3000/api/noticias/${id}`);
                const data = res.data.data || res.data;
                setNoticia(data);
            } catch (error) {
                console.error(error);
                setMensaje("Error al cargar la noticia.");
            }
        };

        fetchNoticia();
    }, [id]);

    if (mensaje) return <p>{mensaje}</p>;
    if (!noticia) return <p>Cargando noticia...</p>;

    return (
        <Base>
            <div className="noticia-detalle-container">
                <button className="btn-volver" onClick={() => navigate("/noticias")}>
                    ← Volver a Noticias
                </button>

                <div className="noticia-detalle-card">
                    <h2 className="noticia-detalle-titulo">{noticia.titulo_noticia}</h2>

                    <div className="noticia-detalle-info">
                        <p>
                            <strong>Publicación:</strong>{" "}
                            {noticia.fecha_publicacion?.substring(0, 10)}
                        </p>
                        <p>
                            <strong>Fuente:</strong> {noticia.fuente || "Desconocida"}
                        </p>
                        <p>
                            <strong>Estado:</strong> {noticia.nombre_estado || "N/A"}
                        </p>
                        <p>
                            <strong>Publicado por:</strong>{" "}
                            {noticia.nombre_usuario || "N/A"}
                        </p>
                    </div>

                    <div className="noticia-detalle-contenido">
                        <p>{noticia.contenido_noticia}</p>
                    </div>
                </div>
            </div>
        </Base>
    );
}
