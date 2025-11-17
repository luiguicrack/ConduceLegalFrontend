import { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import Base from "../components/base";
import "../styles/GestionNoticias.css";
import { FaArrowLeft } from "react-icons/fa";

export default function GestionNoticias() {
    const [noticias, setNoticias] = useState([]);
    const [mensaje, setMensaje] = useState("");
    const [loading, setLoading] = useState(true);
    const [editando, setEditando] = useState(null);
    const [form, setForm] = useState({
        titulo_noticia: "",
        contenido_noticia: "",
        fuente: "",
        id_estado: "",
    });
    const [estados, setEstados] = useState([]);
    const [busqueda, setBusqueda] = useState("");
    const [paginaActual, setPaginaActual] = useState(1);
    const ITEMS_POR_PAGINA = 5;

    const navigate = useNavigate();
    const API_URL = "http://localhost:3000/api/noticias";
    const ESTADOS_URL = "http://localhost:3000/api/estados";

    // 🔹 Cargar noticias y estados
    useEffect(() => {
        obtenerDatos();
    }, []);

    const obtenerDatos = async () => {
        const token = localStorage.getItem("token");
        try {
            setLoading(true);
            const resNoticias = await axios.get(API_URL, {
                headers: { Authorization: `Bearer ${token}` },
            });

            let dataNoticias = Array.isArray(resNoticias.data)
                ? resNoticias.data
                : resNoticias.data?.noticias || resNoticias.data?.data || [];

            dataNoticias.sort((a, b) => a.id_noticia - b.id_noticia);
            setNoticias(dataNoticias);

            const resEstados = await axios.get(ESTADOS_URL, {
                headers: { Authorization: `Bearer ${token}` },
            });

            const dataEstados = Array.isArray(resEstados.data)
                ? resEstados.data
                : resEstados.data?.estados || [];

            setEstados(dataEstados);
        } catch (error) {
            console.error("Error al cargar noticias:", error);
            setMensaje("Error al cargar noticias o estados");
        } finally {
            setLoading(false);
        }
    };

    // 🔎 Buscar por ID
    const buscarPorId = async () => {
        const token = localStorage.getItem("token");
        if (!busqueda.trim()) return setMensaje("Ingrese un ID para buscar");

        try {
            setLoading(true);
            const res = await axios.get(`${API_URL}/${busqueda}`, {
                headers: { Authorization: `Bearer ${token}` },
            });

            const noticia = res.data?.noticia || res.data?.data || res.data;
            if (noticia && noticia.id_noticia) {
                setNoticias([noticia]);
                setMensaje("");
                setPaginaActual(1);
            } else {
                setNoticias([]);
                setMensaje("No se encontró ninguna noticia con ese ID");
            }
        } catch {
            setMensaje("No se encontró ninguna noticia con ese ID");
            setNoticias([]);
        } finally {
            setLoading(false);
        }
    };

    // 🔁 Ver todo
    const verTodo = () => {
        setBusqueda("");
        obtenerDatos();
        setMensaje("");
    };

    // 🗑️ Eliminar noticia
    const eliminarNoticia = async (id) => {
        const token = localStorage.getItem("token");
        if (!window.confirm("¿Seguro que deseas eliminar esta noticia?")) return;

        try {
            await axios.delete(`${API_URL}/${id}`, {
                headers: { Authorization: `Bearer ${token}` },
            });
            setMensaje("Noticia eliminada correctamente");
            await obtenerDatos();
        } catch {
            setMensaje("No se pudo eliminar la noticia");
        }
    };

    // 💾 Guardar cambios
    const guardarCambios = async (id) => {
        const token = localStorage.getItem("token");
        try {
            await axios.put(`${API_URL}/${id}`, form, {
                headers: { Authorization: `Bearer ${token}` },
            });

            setMensaje("Noticia actualizada correctamente");
            setEditando(null);
            setForm({ titulo_noticia: "", contenido_noticia: "", fuente: "", id_estado: "" });
            await obtenerDatos();
        } catch {
            setMensaje("No se pudo actualizar la noticia");
        }
    };

    // 🔹 Paginación
    const totalPaginas = Math.ceil(noticias.length / ITEMS_POR_PAGINA);
    const indiceUltimo = paginaActual * ITEMS_POR_PAGINA;
    const indicePrimero = indiceUltimo - ITEMS_POR_PAGINA;
    const noticiasPaginadas = noticias.slice(indicePrimero, indiceUltimo);

    const cambiarPagina = (nuevaPagina) => {
        if (nuevaPagina < 1 || nuevaPagina > totalPaginas) return;
        setPaginaActual(nuevaPagina);
    };

    return (
        <Base>
            <div className="gestion-noticias-container">
                <div className="header-section">
                    <button className="btn-volver" onClick={() => navigate("/gestion")}>
                        <FaArrowLeft style={{ marginRight: "8px" }} /> Volver
                    </button>

                    <h2 className="gestion-title">Gestión de Noticias</h2>

                    <button
                        className="btn-agregar"
                        onClick={() => navigate("/gestion-noticias/nueva")}
                    >
                        + Nueva Noticia
                    </button>
                </div>

                {/* 🔍 Buscador */}
                <div className="buscador-container">
                    <input
                        type="number"
                        placeholder="Buscar por ID de Noticia..."
                        className="input-buscar"
                        value={busqueda}
                        onChange={(e) => setBusqueda(e.target.value)}
                    />
                    <button className="btn-buscar" onClick={buscarPorId}>
                        Buscar
                    </button>
                    <button className="btn-ver-todo" onClick={verTodo}>
                        Ver Todo
                    </button>
                </div>

                {/* 🧾 Tabla */}
                {loading ? (
                    <p className="no-data">Cargando noticias...</p>
                ) : noticias.length === 0 ? (
                    <p className="no-data">No hay noticias registradas</p>
                ) : (
                    <>
                        <table className="tabla">
                            <thead>
                                <tr>
                                    <th>ID</th>
                                    <th>Título</th>
                                    <th>Contenido</th>
                                    <th>Fecha Publicación</th>
                                    <th>Fuente</th>
                                    <th>Estado</th>
                                    <th>Acciones</th>
                                </tr>
                            </thead>
                            <tbody>
                                {noticiasPaginadas.map((n) => (
                                    <tr key={n.id_noticia}>
                                        <td>{n.id_noticia}</td>

                                        {editando === n.id_noticia ? (
                                            <>
                                                <td>
                                                    <input
                                                        className="input-editar"
                                                        value={form.titulo_noticia}
                                                        onChange={(e) =>
                                                            setForm({ ...form, titulo_noticia: e.target.value })
                                                        }
                                                    />
                                                </td>
                                                <td>
                                                    <textarea
                                                        className="input-editar"
                                                        value={form.contenido_noticia}
                                                        onChange={(e) =>
                                                            setForm({ ...form, contenido_noticia: e.target.value })
                                                        }
                                                    />
                                                </td>
                                                <td>{n.fecha_publicacion?.substring(0, 10) || "—"}</td>
                                                <td>
                                                    <input
                                                        className="input-editar"
                                                        value={form.fuente}
                                                        onChange={(e) =>
                                                            setForm({ ...form, fuente: e.target.value })
                                                        }
                                                    />
                                                </td>
                                                <td>
                                                    <select
                                                        className="input-editar"
                                                        value={form.id_estado}
                                                        onChange={(e) =>
                                                            setForm({ ...form, id_estado: e.target.value })
                                                        }
                                                    >
                                                        <option value="">Seleccione un estado</option>
                                                        {estados.map((e) => (
                                                            <option key={e.id_estado} value={e.id_estado}>
                                                                {e.nombre_estado}
                                                            </option>
                                                        ))}
                                                    </select>
                                                </td>
                                                <td>
                                                    <button className="btn-guardar" onClick={() => guardarCambios(n.id_noticia)}>
                                                        Guardar
                                                    </button>
                                                    <button className="btn-cancelar" onClick={() => setEditando(null)}>
                                                        Cancelar
                                                    </button>
                                                </td>
                                            </>
                                        ) : (
                                            <>
                                                <td>{n.titulo_noticia}</td>
                                                <td className="texto-limitado">{n.contenido_noticia}</td>
                                                <td>{n.fecha_publicacion?.substring(0, 10) || "—"}</td>
                                                <td>{n.fuente || "—"}</td>
                                                <td>{n.nombre_estado || "Sin estado"}</td>
                                                <td>
                                                    <button
                                                        className="btn-editar"
                                                        onClick={() => {
                                                            setEditando(n.id_noticia);
                                                            setForm({
                                                                titulo_noticia: n.titulo_noticia,
                                                                contenido_noticia: n.contenido_noticia,
                                                                fuente: n.fuente,
                                                                id_estado: n.id_estado || "",
                                                            });
                                                        }}
                                                    >
                                                        Editar
                                                    </button>
                                                    <button
                                                        className="btn-eliminar"
                                                        onClick={() => eliminarNoticia(n.id_noticia)}
                                                    >
                                                        Eliminar
                                                    </button>
                                                </td>
                                            </>
                                        )}
                                    </tr>
                                ))}
                            </tbody>
                        </table>

                        {/* 📄 Paginación */}
                                <div className="paginacion">
                                    <button
                                        className="btn-secondary"
                                        onClick={() => cambiarPagina(paginaActual - 1)}
                                        disabled={paginaActual === 1}
                                    >
                                        Anterior
                                    </button>
                                    <span>
                                        Página {paginaActual} de {totalPaginas}
                                    </span>
                                    <button
                                        className="btn-secondary"
                                        onClick={() => cambiarPagina(paginaActual + 1)}
                                        disabled={paginaActual === totalPaginas}
                                    >
                                        Siguiente
                                    </button>
                                </div>
                    </>
                )}
            </div>
        </Base>
    );
}
