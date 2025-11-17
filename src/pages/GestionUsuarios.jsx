import { useEffect, useState, useCallback } from "react";
import axios from "axios";
import Base from "../components/base";
import "../styles/GestionUsuarios.css";
import { FaArrowLeft } from "react-icons/fa";

export default function GestionUsuarios() {
    const [usuarios, setUsuarios] = useState([]);
    const [todosUsuarios, setTodosUsuarios] = useState([]);
    const [mensaje, setMensaje] = useState("");
    const [editando, setEditando] = useState(null);
    const [busqueda, setBusqueda] = useState("");
    const [modoBusqueda, setModoBusqueda] = useState(false);
    const [paginaActual, setPaginaActual] = useState(1);

    const ITEMS_POR_PAGINA = 5; // 👈 cantidad de usuarios por página

    const API_URL = "http://localhost:3000/api/auth/usuarios";
    const token = localStorage.getItem("token");

    // 🔹 Obtener todos los usuarios
    const obtenerUsuarios = useCallback(async () => {
        try {
            const res = await axios.get(API_URL, {
                headers: { Authorization: `Bearer ${token}` },
            });
            const data = res.data?.data || res.data;
            if (Array.isArray(data)) {
                setUsuarios(data);
                setTodosUsuarios(data);
                setMensaje("");
                setModoBusqueda(false);
                setPaginaActual(1);
            } else {
                setMensaje("El servidor no devolvió una lista válida de usuarios.");
            }
        } catch (error) {
            console.error("Error al obtener usuarios:", error);
            setMensaje("No se pudo obtener la lista de usuarios.");
        }
    }, [token]);

    useEffect(() => {
        obtenerUsuarios();
    }, [obtenerUsuarios]);

    // 🔹 Buscar usuario por ID o nombre
    const buscarUsuario = async () => {
        if (!busqueda.trim()) {
            setMensaje("Ingrese un ID o nombre de usuario válido.");
            return;
        }

        if (!isNaN(busqueda)) {
            try {
                const res = await axios.get(`${API_URL}/${busqueda}`, {
                    headers: { Authorization: `Bearer ${token}` },
                });
                const data = res.data?.data || res.data;
                if (data) {
                    setUsuarios([data]);
                    setModoBusqueda(true);
                    setMensaje(`Mostrando usuario con ID ${busqueda}.`);
                    setPaginaActual(1);
                } else {
                    setUsuarios([]);
                    setMensaje("Usuario no encontrado.");
                }
            } catch (error) {
                console.error("Error al buscar usuario:", error);
                setMensaje("No se encontró el usuario.");
            }
        } else {
            const filtrados = todosUsuarios.filter((u) =>
                u.nombre_usuario.toLowerCase().includes(busqueda.toLowerCase())
            );
            if (filtrados.length > 0) {
                setUsuarios(filtrados);
                setModoBusqueda(true);
                setMensaje(`Resultados para "${busqueda}"`);
                setPaginaActual(1);
            } else {
                setUsuarios([]);
                setMensaje("No se encontraron usuarios con ese nombre.");
            }
        }
    };

    // 🔹 Obtener nombre del rol
    const obtenerNombreRol = (id_rol) => {
        switch (parseInt(id_rol)) {
            case 1: return "admin";
            case 2: return "conductor";
            case 3: return "analista";
            case 4: return "consultor_legal";
            default: return "Sin rol";
        }
    };

    // 🔹 Eliminar usuario
    const eliminarUsuario = async (id) => {
        if (!window.confirm("¿Seguro que deseas eliminar este usuario?")) return;
        try {
            await axios.delete(`${API_URL}/${id}`, {
                headers: { Authorization: `Bearer ${token}` },
            });
            setUsuarios((prev) => prev.filter((u) => u.id_usuarios !== id));
            setMensaje("Usuario eliminado correctamente.");
        } catch (error) {
            console.error("Error al eliminar:", error);
            setMensaje("No se pudo eliminar el usuario.");
        }
    };

    // 🔹 Guardar cambios
    const guardarCambios = async (usuario) => {
        try {
            const { id_usuarios, nombre_usuario, correo, id_rol } = usuario;
            await axios.put(
                `${API_URL}/${id_usuarios}`,
                { nombre_usuario, correo, id_rol },
                { headers: { Authorization: `Bearer ${token}` } }
            );

            const nombre_rol = obtenerNombreRol(id_rol);

            setUsuarios((prev) =>
                prev.map((u) =>
                    u.id_usuarios === id_usuarios ? { ...usuario, nombre_rol } : u
                )
            );
            setEditando(null);
            setMensaje("Usuario actualizado correctamente.");
        } catch (error) {
            console.error("Error al actualizar:", error);
            setMensaje("No se pudo actualizar el usuario.");
        }
    };

    // 🔹 Paginación
    const totalPaginas = Math.ceil(usuarios.length / ITEMS_POR_PAGINA);
    const indiceUltimo = paginaActual * ITEMS_POR_PAGINA;
    const indicePrimero = indiceUltimo - ITEMS_POR_PAGINA;
    const usuariosPaginados = usuarios.slice(indicePrimero, indiceUltimo);

    const cambiarPagina = (nuevaPagina) => {
        if (nuevaPagina < 1 || nuevaPagina > totalPaginas) return;
        setPaginaActual(nuevaPagina);
    };

    return (
        <Base>
            <div className="gestion-container">
                <div className="header-section">
                    <button className="btn-volver" onClick={() => window.history.back()}>
                        <FaArrowLeft style={{ marginRight: "8px" }} /> Volver
                    </button>
                    <h2 className="gestion-title">Gestión de Usuarios</h2>
                </div>

                <div className="busqueda-section">
                    <input
                        type="text"
                        placeholder="Buscar por ID o nombre..."
                        className="input-busqueda"
                        value={busqueda}
                        onChange={(e) => setBusqueda(e.target.value)}
                    />
                    <button className="btn-buscar" onClick={buscarUsuario}>
                        Buscar
                    </button>
                    {modoBusqueda && (
                        <button className="btn-listar" onClick={obtenerUsuarios}>
                            Ver todos
                        </button>
                    )}
                </div>

                {mensaje && <div className="alert">{mensaje}</div>}

                <table className="usuarios-tabla">
                    <thead>
                        <tr>
                            <th>ID</th>
                            <th>Usuario</th>
                            <th>Correo</th>
                            <th>Rol</th>
                            <th>Acciones</th>
                        </tr>
                    </thead>
                    <tbody>
                        {usuariosPaginados.length > 0 ? (
                            usuariosPaginados.map((u) => (
                                <tr key={u.id_usuarios}>
                                    <td>{u.id_usuarios}</td>

                                    {editando === u.id_usuarios ? (
                                        <>
                                            <td>
                                                <input
                                                    type="text"
                                                    className="input-editar"
                                                    value={u.nombre_usuario}
                                                    onChange={(e) =>
                                                        setUsuarios((prev) =>
                                                            prev.map((usr) =>
                                                                usr.id_usuarios === u.id_usuarios
                                                                    ? { ...usr, nombre_usuario: e.target.value }
                                                                    : usr
                                                            )
                                                        )
                                                    }
                                                />
                                            </td>

                                            <td>
                                                <input
                                                    type="text"
                                                    className="input-editar"
                                                    value={u.correo || ""}
                                                    onChange={(e) =>
                                                        setUsuarios((prev) =>
                                                            prev.map((usr) =>
                                                                usr.id_usuarios === u.id_usuarios
                                                                    ? { ...usr, correo: e.target.value }
                                                                    : usr
                                                            )
                                                        )
                                                    }
                                                />
                                            </td>

                                            <td>
                                                <select
                                                    className="select-rol"
                                                    value={u.id_rol}
                                                    onChange={(e) =>
                                                        setUsuarios((prev) =>
                                                            prev.map((usr) =>
                                                                usr.id_usuarios === u.id_usuarios
                                                                    ? {
                                                                        ...usr,
                                                                        id_rol: parseInt(e.target.value),
                                                                        nombre_rol: obtenerNombreRol(e.target.value),
                                                                    }
                                                                    : usr
                                                            )
                                                        )
                                                    }
                                                >
                                                    <option value="1">admin</option>
                                                    <option value="2">conductor</option>
                                                    <option value="3">analista</option>
                                                    <option value="4">consultor_legal</option>
                                                </select>
                                            </td>

                                            <td>
                                                <button className="btn-guardar" onClick={() => guardarCambios(u)}>
                                                    Guardar
                                                </button>
                                                <button className="btn-cancelar" onClick={() => setEditando(null)}>
                                                    Cancelar
                                                </button>
                                            </td>
                                        </>
                                    ) : (
                                        <>
                                            <td>{u.nombre_usuario}</td>
                                            <td>{u.correo || "Sin correo"}</td>
                                            <td>{u.nombre_rol || obtenerNombreRol(u.id_rol)}</td>
                                            <td>
                                                <button className="btn-editar" onClick={() => setEditando(u.id_usuarios)}>
                                                    Editar
                                                </button>
                                                <button className="btn-eliminar" onClick={() => eliminarUsuario(u.id_usuarios)}>
                                                    Eliminar
                                                </button>
                                            </td>
                                        </>
                                    )}
                                </tr>
                            ))
                        ) : (
                            <tr>
                                <td colSpan="5" className="no-data">
                                    No hay usuarios registrados
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>

                {/* 📄 Paginación */}
                {usuarios.length > 0 && (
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
                )}
            </div>
        </Base>
    );
}
