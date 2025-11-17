﻿import { useEffect, useState, useCallback } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import Base from "../components/base";
import "../styles/GestionNormas.css";
import { FaArrowLeft } from "react-icons/fa";

export default function GestionNormas() {
    const [normas, setNormas] = useState([]);
    const [normasFiltradas, setNormasFiltradas] = useState([]);
    const [categorias, setCategorias] = useState([]);
    const [tiposNorma, setTiposNorma] = useState([]);
    const [mensaje, setMensaje] = useState("");
    const [editando, setEditando] = useState(null);
    const [busqueda, setBusqueda] = useState("");
    const [paginaActual, setPaginaActual] = useState(1);
    const ITEMS_POR_PAGINA = 5;

    const navigate = useNavigate();

    const API_URL = "http://localhost:3000/api/gestion/normas";
    const API_CATEGORIAS = "http://localhost:3000/api/categorias";
    const API_TIPOS = "http://localhost:3000/api/categoria_norma";
    const token = localStorage.getItem("token");

    // 🔹 Obtener todas las normas
    const obtenerNormas = useCallback(async () => {
        try {
            const res = await axios.get(API_URL, {
                headers: { Authorization: `Bearer ${token}` },
            });
            const data = res.data?.data || res.data?.rows || res.data || [];
            const ordenadas = Array.isArray(data)
                ? data.sort((a, b) => a.id_norma - b.id_norma)
                : [];
            setNormas(ordenadas);
            setNormasFiltradas(ordenadas);
        } catch (error) {
            console.error("Error al cargar normas:", error);
            setMensaje("No se pudieron cargar las normas ❌");
        }
    }, [API_URL, token]);

    // 🔹 Obtener catálogos
    const obtenerCatalogos = useCallback(async () => {
        try {
            const [resCat, resTipo] = await Promise.all([
                axios.get(API_CATEGORIAS, { headers: { Authorization: `Bearer ${token}` } }),
                axios.get(API_TIPOS, { headers: { Authorization: `Bearer ${token}` } }),
            ]);
            setCategorias(resCat.data || []);
            setTiposNorma(resTipo.data || []);
        } catch (error) {
            console.error("Error al cargar catálogos:", error);
        }
    }, [token]);

    useEffect(() => {
        obtenerNormas();
        obtenerCatalogos();
    }, [obtenerNormas, obtenerCatalogos]);

    // 🗑️ Eliminar norma
    const eliminarNorma = async (id) => {
        if (!window.confirm("¿Seguro que desea eliminar esta norma?")) return;
        try {
            await axios.delete(`${API_URL}/${id}`, {
                headers: { Authorization: `Bearer ${token}` },
            });
            setNormas((prev) => prev.filter((n) => n.id_norma !== id));
            setNormasFiltradas((prev) => prev.filter((n) => n.id_norma !== id));
            setMensaje("Norma eliminada correctamente ✅");
        } catch (error) {
            console.error("Error al eliminar norma:", error);
            setMensaje("Error al eliminar la norma ❌");
        }
    };

    // 💾 Guardar cambios
    const guardarCambios = async (norma) => {
        try {
            await axios.put(`${API_URL}/${norma.id_norma}`, norma, {
                headers: { Authorization: `Bearer ${token}` },
            });
            setNormas((prev) =>
                prev.map((n) => (n.id_norma === norma.id_norma ? norma : n))
            );
            setNormasFiltradas((prev) =>
                prev.map((n) => (n.id_norma === norma.id_norma ? norma : n))
            );
            setEditando(null);
            setMensaje("Norma actualizada correctamente ✅");
        } catch (error) {
            console.error("Error al actualizar:", error);
            setMensaje("Error al actualizar la norma ❌");
        }
    };

    // 📅 Formato de fecha
    const formatearFecha = (fecha) => {
        if (!fecha) return "—";
        return new Date(fecha).toLocaleDateString("es-ES", {
            year: "numeric",
            month: "long",
            day: "numeric",
        });
    };

    const getNombreCategoria = (id) => {
        const cat = categorias.find((c) => c.id_categoria === id);
        return cat ? cat.nombre_categoria : "—";
    };

    const getNombreTipo = (id) => {
        const tipo = tiposNorma.find((t) => t.id_Cnorma === id);
        return tipo ? tipo.nombre_cnorma : "—";
    };

    // 🔎 --- FILTRO DE BÚSQUEDA POR ID ---
    const buscarNorma = () => {
        if (!busqueda.trim()) {
            setNormasFiltradas(normas);
            return;
        }
        const idBuscado = parseInt(busqueda);
        if (isNaN(idBuscado)) {
            setMensaje("Ingrese un ID válido 🔢");
            return;
        }
        const resultado = normas.filter((n) => n.id_norma === idBuscado);
        setNormasFiltradas(resultado);
        setPaginaActual(1);
    };

    const verTodo = () => {
        setBusqueda("");
        setNormasFiltradas(normas);
        setPaginaActual(1);
    };

    // 📄 Paginación
    const totalPaginas = Math.ceil(normasFiltradas.length / ITEMS_POR_PAGINA);
    const indiceUltimo = paginaActual * ITEMS_POR_PAGINA;
    const indicePrimero = indiceUltimo - ITEMS_POR_PAGINA;
    const normasPaginadas = normasFiltradas.slice(indicePrimero, indiceUltimo);

    const cambiarPagina = (nuevaPagina) => {
        if (nuevaPagina < 1 || nuevaPagina > totalPaginas) return;
        setPaginaActual(nuevaPagina);
    };

    return (
        <Base>
            <div className="gestion-normas-container">
                <div className="header-section">
                    <button className="btn-volver" onClick={() => navigate("/gestion")}>
                        <FaArrowLeft style={{ marginRight: "8px" }} /> Volver
                    </button>

                    <h2 className="gestion-title">Gestión de Normas</h2>

                    <button
                        className="btn-agregar"
                        onClick={() => navigate("/gestion-normas/nueva")}
                    >
                        + Nueva Norma
                    </button>
                </div>

                {/* 🔍 Barra de búsqueda */}
                <div className="search-container">
                    <input
                        type="number"
                        placeholder="Buscar por ID de norma..."
                        value={busqueda}
                        onChange={(e) => setBusqueda(e.target.value)}
                        className="search-input"
                    />
                    <button onClick={buscarNorma} className="search-button">
                        Buscar
                    </button>
                    <button onClick={verTodo} className="reset-button">
                        Ver Todo
                    </button>
                </div>

                {mensaje && <div className="alert">{mensaje}</div>}

                {normasFiltradas.length === 0 ? (
                    <p className="no-data">No hay normas registradas</p>
                ) : (
                    <>
                        <table className="tabla-normas">
                            <thead>
                                <tr>
                                    <th>ID</th>
                                    <th>Número</th>
                                    <th>Título</th>
                                    <th>Categoría</th>
                                    <th>Tipo Norma</th>
                                    <th>Fuente</th>
                                    <th>Fecha Emisión</th>
                                    <th>Acciones</th>
                                </tr>
                            </thead>
                            <tbody>
                                {normasPaginadas.map((n, index) => (
                                    <tr key={n.id_norma}>
                                        <td>{n.id_norma}</td>
                                        {editando === n.id_norma ? (
                                            <>
                                                <td>
                                                    <input
                                                        className="input-editar"
                                                        value={n.numero_norma}
                                                        onChange={(e) =>
                                                            setNormasFiltradas((prev) =>
                                                                prev.map((x) =>
                                                                    x.id_norma === n.id_norma
                                                                        ? { ...x, numero_norma: e.target.value }
                                                                        : x
                                                                )
                                                            )
                                                        }
                                                    />
                                                </td>
                                                <td>
                                                    <input
                                                        className="input-editar"
                                                        value={n.titulo_norma}
                                                        onChange={(e) =>
                                                            setNormasFiltradas((prev) =>
                                                                prev.map((x) =>
                                                                    x.id_norma === n.id_norma
                                                                        ? { ...x, titulo_norma: e.target.value }
                                                                        : x
                                                                )
                                                            )
                                                        }
                                                    />
                                                </td>
                                                <td>
                                                    <select
                                                        className="input-editar"
                                                        value={n.id_categoria || ""}
                                                        onChange={(e) =>
                                                            setNormasFiltradas((prev) =>
                                                                prev.map((x) =>
                                                                    x.id_norma === n.id_norma
                                                                        ? { ...x, id_categoria: parseInt(e.target.value) }
                                                                        : x
                                                                )
                                                            )
                                                        }
                                                    >
                                                        <option value="">Seleccione...</option>
                                                        {categorias.map((c) => (
                                                            <option key={c.id_categoria} value={c.id_categoria}>
                                                                {c.nombre_categoria}
                                                            </option>
                                                        ))}
                                                    </select>
                                                </td>
                                                <td>
                                                    <select
                                                        className="input-editar"
                                                        value={n.id_Cnorma || ""}
                                                        onChange={(e) =>
                                                            setNormasFiltradas((prev) =>
                                                                prev.map((x) =>
                                                                    x.id_norma === n.id_norma
                                                                        ? { ...x, id_Cnorma: parseInt(e.target.value) }
                                                                        : x
                                                                )
                                                            )
                                                        }
                                                    >
                                                        <option value="">Seleccione...</option>
                                                        {tiposNorma.map((t) => (
                                                            <option key={t.id_Cnorma} value={t.id_Cnorma}>
                                                                {t.nombre_cnorma}
                                                            </option>
                                                        ))}
                                                    </select>
                                                </td>
                                                <td>
                                                    <input
                                                        className="input-editar"
                                                        value={n.fuente || ""}
                                                        onChange={(e) =>
                                                            setNormasFiltradas((prev) =>
                                                                prev.map((x) =>
                                                                    x.id_norma === n.id_norma
                                                                        ? { ...x, fuente: e.target.value }
                                                                        : x
                                                                )
                                                            )
                                                        }
                                                    />
                                                </td>
                                                <td>{formatearFecha(n.fecha_emicion)}</td>
                                                <td>
                                                    <button
                                                        className="btn-guardar"
                                                        onClick={() => guardarCambios(n)}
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
                                                <td>{n.numero_norma}</td>
                                                <td>{n.titulo_norma}</td>
                                                <td>{getNombreCategoria(n.id_categoria)}</td>
                                                <td>{getNombreTipo(n.id_Cnorma)}</td>
                                                <td>{n.fuente}</td>
                                                <td>{formatearFecha(n.fecha_emicion)}</td>
                                                <td>
                                                    <button
                                                        className="btn-editar"
                                                        onClick={() => setEditando(n.id_norma)}
                                                    >
                                                        Editar
                                                    </button>
                                                    <button
                                                        className="btn-eliminar"
                                                        onClick={() => eliminarNorma(n.id_norma)}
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
