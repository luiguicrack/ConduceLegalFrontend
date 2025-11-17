import { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import Base from "../components/base";
import "../styles/GestionConsejos.css";
import { FaArrowLeft, FaPlus } from "react-icons/fa";

export default function GestionConsejos() {
    const [consejos, setConsejos] = useState([]);
    const [categorias, setCategorias] = useState([]);
    const [estados, setEstados] = useState([]);
    const [normas, setNormas] = useState([]);
    const [filtro, setFiltro] = useState("");
    const [mensaje, setMensaje] = useState("");
    const [loading, setLoading] = useState(true);
    const [editando, setEditando] = useState(null);
    const [form, setForm] = useState({
        numero_consejo: "",
        titulo_consejo: "",
        descripcion: "",
        id_categoria: "",
        id_estado: "",
        id_norma: "",
    });

    const [paginaActual, setPaginaActual] = useState(1);
    const ITEMS_POR_PAGINA = 5;
    const navigate = useNavigate();
    const token = localStorage.getItem("token");

    const API_URL = "http://localhost:3000/api/consejos";
    const API_CATEGORIAS = "http://localhost:3000/api/categorias";
    const API_ESTADOS = "http://localhost:3000/api/estados";
    const API_NORMAS = "http://localhost:3000/api/gestion/normas";

    const ordenarConsejos = (lista) => [...lista].sort((a, b) => a.id_consejo - b.id_consejo);

    const cargarDatos = async () => {
        try {
            const headers = { Authorization: `Bearer ${token}` };
            const [resConsejos, resCategorias, resEstados, resNormas] = await Promise.all([
                axios.get(API_URL, { headers }),
                axios.get(API_CATEGORIAS, { headers }),
                axios.get(API_ESTADOS, { headers }),
                axios.get(API_NORMAS, { headers }),
            ]);

            const dataConsejos =
                resConsejos.data?.data || resConsejos.data?.rows || resConsejos.data || [];
            const dataCategorias = resCategorias.data?.data || resCategorias.data || [];
            const dataEstados = resEstados.data?.data || resEstados.data || [];
            const dataNormas = resNormas.data?.data || resNormas.data || [];

            if (Array.isArray(dataConsejos)) {
                setConsejos(ordenarConsejos(dataConsejos));
            }
            setCategorias(dataCategorias);
            setEstados(dataEstados);
            setNormas(dataNormas);
            setMensaje("");
        } catch (error) {
            console.error("❌ Error al cargar datos:", error);
            setMensaje("No se pudieron cargar los datos del servidor");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        cargarDatos();
    }, [token]);

    const eliminarConsejo = async (id) => {
        if (!window.confirm("¿Seguro que deseas eliminar este consejo?")) return;
        try {
            await axios.delete(`${API_URL}/${id}`, {
                headers: { Authorization: `Bearer ${token}` },
            });
            await cargarDatos();
            setMensaje("Consejo eliminado correctamente ✅");
        } catch (error) {
            console.error("Error al eliminar consejo:", error);
            setMensaje("No se pudo eliminar el consejo ❌");
        }
    };

    const editarConsejo = async (id) => {
        try {
            const headers = { Authorization: `Bearer ${token}` };
            const res = await axios.get(`${API_URL}/${id}`, { headers });
            const consejo = res.data.data || res.data;
            setEditando(id);
            setForm({
                numero_consejo: consejo.numero_consejo || "",
                titulo_consejo: consejo.titulo_consejo || "",
                descripcion: consejo.descripcion || "",
                id_categoria: consejo.id_categoria || "",
                id_estado: consejo.id_estado || "",
                id_norma: consejo.id_norma || "",
            });
        } catch (error) {
            console.error("Error al obtener consejo:", error);
            setMensaje("No se encontró el consejo con ese ID ❌");
        }
    };

    const guardarCambios = async (id) => {
        try {
            await axios.put(`${API_URL}/${id}`, form, {
                headers: { Authorization: `Bearer ${token}` },
            });
            setEditando(null);
            setMensaje("Consejo actualizado correctamente ✅");
            await cargarDatos();
        } catch (error) {
            console.error("Error al actualizar consejo:", error);
            setMensaje("No se pudo actualizar el consejo ❌");
        }
    };

    // 🔍 Funciones de búsqueda
    const handleBuscar = () => {
        setPaginaActual(1);
    };

    const listarTodos = () => {
        setFiltro("");
        setPaginaActual(1);
    };

    // 🔍 Filtrado y paginación
    const consejosFiltrados = consejos.filter((c) =>
        c.id_consejo?.toString().includes(filtro)
    );
    const totalPaginas = Math.ceil(consejosFiltrados.length / ITEMS_POR_PAGINA);
    const indiceUltimo = paginaActual * ITEMS_POR_PAGINA;
    const indicePrimero = indiceUltimo - ITEMS_POR_PAGINA;
    const consejosPaginados = consejosFiltrados.slice(indicePrimero, indiceUltimo);

    const cambiarPagina = (nuevaPagina) => {
        if (nuevaPagina < 1 || nuevaPagina > totalPaginas) return;
        setPaginaActual(nuevaPagina);
    };

    return (
        <Base>
            <div className="gestion-consejos-container">
                <div className="header-section">
                    <button className="btn-volver" onClick={() => navigate("/gestion")}>
                        <FaArrowLeft style={{ marginRight: "8px" }} /> Volver
                    </button>
                    <h2 className="gestion-title">Gestión de Consejos</h2>
                    <button
                        className="btn-agregar"
                        onClick={() => navigate("/gestion-consejos/nuevo")}
                    >
                        <FaPlus style={{ marginRight: "5px" }} /> Nuevo Consejo
                    </button>
                </div>

                {/* 🔍 Buscador */}
                <div className="busqueda-section">
                    <div className="busqueda-input-wrapper">
                        <input
                            type="text"
                            placeholder="Buscar por ID del consejo..."
                            value={filtro}
                            onChange={(e) => setFiltro(e.target.value)}
                            className="input-busqueda"
                        />
                    </div>
                    <button onClick={handleBuscar} className="btn-buscar">
                        Buscar
                    </button>
                    <button onClick={listarTodos} className="btn-listar">
                        Ver Todo
                    </button>
                </div>

                {mensaje && <div className="alert">{mensaje}</div>}

                {loading ? (
                    <p className="no-data">Cargando consejos...</p>
                ) : consejos.length === 0 ? (
                    <p className="no-data">No hay consejos registrados</p>
                ) : (
                    <>
                        <table className="tabla-consejos">
                            <thead>
                                <tr>
                                    <th>ID</th>
                                    <th>Título</th>
                                    <th>Descripción</th>
                                    <th>Categoría</th>
                                    <th>Estado</th>
                                    <th>Norma</th>
                                    <th>Acciones</th>
                                </tr>
                            </thead>
                            <tbody>
                                {consejosPaginados.map((c) => (
                                    <tr key={c.id_consejo}>
                                        {editando === c.id_consejo ? (
                                            <>
                                                <td>{c.id_consejo}</td>
                                                <td>
                                                    <input
                                                        className="input-editar"
                                                        value={form.titulo_consejo}
                                                        onChange={(e) =>
                                                            setForm({
                                                                ...form,
                                                                titulo_consejo: e.target.value,
                                                            })
                                                        }
                                                    />
                                                </td>
                                                <td>
                                                    <textarea
                                                        className="input-editar"
                                                        value={form.descripcion}
                                                        onChange={(e) =>
                                                            setForm({
                                                                ...form,
                                                                descripcion: e.target.value,
                                                            })
                                                        }
                                                    />
                                                </td>
                                                <td>
                                                    <select
                                                        className="input-editar"
                                                        value={form.id_categoria}
                                                        onChange={(e) =>
                                                            setForm({
                                                                ...form,
                                                                id_categoria: e.target.value,
                                                            })
                                                        }
                                                    >
                                                        <option value="">Seleccione...</option>
                                                        {categorias.map((cat) => (
                                                            <option
                                                                key={cat.id_categoria}
                                                                value={cat.id_categoria}
                                                            >
                                                                {cat.nombre_categoria}
                                                            </option>
                                                        ))}
                                                    </select>
                                                </td>
                                                <td>
                                                    <select
                                                        className="input-editar"
                                                        value={form.id_estado}
                                                        onChange={(e) =>
                                                            setForm({
                                                                ...form,
                                                                id_estado: e.target.value,
                                                            })
                                                        }
                                                    >
                                                        <option value="">Seleccione...</option>
                                                        {estados.map((est) => (
                                                            <option
                                                                key={est.id_estado}
                                                                value={est.id_estado}
                                                            >
                                                                {est.nombre_estado}
                                                            </option>
                                                        ))}
                                                    </select>
                                                </td>
                                                <td>
                                                    <select
                                                        className="input-editar"
                                                        value={form.id_norma}
                                                        onChange={(e) =>
                                                            setForm({
                                                                ...form,
                                                                id_norma: e.target.value,
                                                            })
                                                        }
                                                    >
                                                        <option value="">Seleccione...</option>
                                                        {normas.map((n) => (
                                                            <option
                                                                key={n.id_norma}
                                                                value={n.id_norma}
                                                            >
                                                                {n.titulo_norma}
                                                            </option>
                                                        ))}
                                                    </select>
                                                </td>
                                                <td>
                                                    <button
                                                        className="btn-guardar"
                                                        onClick={() => guardarCambios(c.id_consejo)}
                                                    >
                                                        Guardar
                                                    </button>
                                                    <button
                                                        className="btn-cancelar"
                                                        onClick={() => setEditando(null)}
                                                    >
                                                        Cancelar
                                                    </button>
                                                </td>
                                            </>
                                        ) : (
                                            <>
                                                <td>{c.id_consejo}</td>
                                                <td>{c.titulo_consejo}</td>
                                                <td className="texto-limitado">{c.descripcion}</td>
                                                <td>{c.nombre_categoria || "—"}</td>
                                                <td>{c.nombre_estado || "—"}</td>
                                                <td>{c.titulo_norma || "—"}</td>
                                                <td>
                                                    <button
                                                        className="btn-editar"
                                                        onClick={() => editarConsejo(c.id_consejo)}
                                                    >
                                                        Editar
                                                    </button>
                                                    <button
                                                        className="btn-eliminar"
                                                        onClick={() => eliminarConsejo(c.id_consejo)}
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

                        {/* 🔹 Paginación */}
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
