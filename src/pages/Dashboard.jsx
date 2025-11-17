import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import "../styles/Dashboard.css";
import Base from "../components/base";

export default function Dashboard() {
    const navigate = useNavigate();
    const [busqueda, setBusqueda] = useState("");
    const [resultados, setResultados] = useState([]);
    const [mensaje, setMensaje] = useState("");
    const [rol, setRol] = useState(undefined);
    const [rolFuente, setRolFuente] = useState(null);

    // 📄 Paginación
    const [paginaActual, setPaginaActual] = useState(1);
    const resultadosPorPagina = 5;

    const API_URL = "http://localhost:3000/api/auth/buscar";
    const token = localStorage.getItem("token");
    const mostrarDebug = false;

    // 🧩 Detección del rol
    useEffect(() => {
        const toNumber = (v) => {
            if (typeof v === "number") return v;
            if (!v && v !== 0) return null;
            const s = String(v).trim();
            if (!s) return null;
            const n = Number(s);
            return Number.isNaN(n) ? null : n;
        };

        try {
            const raw = localStorage.getItem("rol");
            if (raw) {
                let parsed;
                try {
                    parsed = JSON.parse(raw);
                } catch {
                    parsed = raw;
                }
                const num = toNumber(parsed?.id_rol ?? parsed?.rol ?? parsed);
                if (num !== null) {
                    setRol(num);
                    setRolFuente("localStorage:rol");
                    return;
                }
            }
        } catch { }

        try {
            const posibles = ["usuario", "user", "perfil"];
            for (const key of posibles) {
                const raw = localStorage.getItem(key);
                if (!raw) continue;
                let parsed;
                try {
                    parsed = JSON.parse(raw);
                } catch {
                    parsed = raw;
                }
                const num = toNumber(parsed?.id_rol ?? parsed?.rol ?? parsed);
                if (num !== null) {
                    setRol(num);
                    setRolFuente(`localStorage:${key}`);
                    return;
                }
            }
        } catch { }

        try {
            if (token) {
                const parts = token.split(".");
                if (parts.length === 3) {
                    const payload = JSON.parse(atob(parts[1].replace(/-/g, "+").replace(/_/g, "/")));
                    const num = toNumber(payload.id_rol ?? payload.rol ?? payload.user?.id_rol ?? payload.user?.rol);
                    if (num !== null) {
                        setRol(num);
                        setRolFuente("token");
                        return;
                    }
                }
            }
        } catch { }

        setRol(null);
        setRolFuente("no-detectado");
    }, [token]);

    // 🔎 Buscar
    const buscar = async () => {
        if (!busqueda.trim()) {
            setMensaje("Por favor ingresa una palabra clave para buscar.");
            setResultados([]);
            return;
        }

        try {
            const res = await axios.get(`${API_URL}?palabra=${encodeURIComponent(busqueda)}`, {
                headers: { Authorization: `Bearer ${token}` },
            });

            const data = res.data?.data || res.data;
            if (Array.isArray(data) && data.length > 0) {
                setResultados(data);
                setMensaje("");
                setPaginaActual(1);
            } else {
                setResultados([]);
                setMensaje("No se encontraron resultados para tu búsqueda.");
            }
        } catch (error) {
            console.error("Error en la búsqueda:", error);
            setMensaje("Hubo un problema al realizar la búsqueda.");
        }
    };

    const limpiarBusqueda = () => {
        setBusqueda("");
        setResultados([]);
        setMensaje("");
        setPaginaActual(1);
    };

    // 👁️ Control de visibilidad
    // Rol 1: todas las gestiones
    // Rol 2: no puede ver ninguna
    // Rol 3 y 4: pueden ver la card de gestión (tienen acceso parcial)
    const puedeVerGestiones = rol === 1 || rol === 3 || rol === 4;

    // 📊 Paginación
    const indexOfLast = paginaActual * resultadosPorPagina;
    const indexOfFirst = indexOfLast - resultadosPorPagina;
    const resultadosActuales = resultados.slice(indexOfFirst, indexOfLast);
    const totalPaginas = Math.ceil(resultados.length / resultadosPorPagina);

    return (
        <Base>
            <div className="dashboard">
                {/* Encabezado */}
                <div className="welcome-card">
                    <h2>Bienvenido a Conduce Legal</h2>
                    <p>
                        Este es tu panel principal, donde puedes consultar leyes, noticias y consejos útiles
                        sobre tránsito y normativas legales. Tu experiencia se adapta según tu rol dentro del sistema.
                    </p>

                    {mostrarDebug && (
                        <div style={{ marginTop: "8px", fontSize: "13px", color: "#666" }}>
                            <strong>Debug rol:</strong>{" "}
                            {rol === undefined ? "determinando..." : rol === null ? "no detectado" : rol}{" "}
                            <em>({rolFuente})</em>
                        </div>
                    )}
                </div>

                {/* 🔍 Buscador */}
                <div className="buscador-general">
                    <input
                        type="text"
                        placeholder="Buscar en leyes, noticias o consejos..."
                        value={busqueda}
                        onChange={(e) => setBusqueda(e.target.value)}
                        className="input-busqueda-general"
                    />
                    <button className="btn-buscar-general" onClick={buscar}>
                        Buscar
                    </button>
                    {busqueda && (
                        <button className="btn-limpiar" onClick={limpiarBusqueda}>
                            Limpiar
                        </button>
                    )}
                </div>

                {mensaje && <div className="alert">{mensaje}</div>}

                {/* 📄 Resultados */}
                {resultados.length > 0 && (
                    <div className="resultados-container">
                        <h3>Resultados de búsqueda</h3>
                        <table className="tabla-resultados">
                            <thead>
                                <tr>
                                    <th>Título</th>
                                    <th>Descripción</th>
                                    <th>Tipo</th>
                                </tr>
                            </thead>
                            <tbody>
                                {resultadosActuales.map((r) => (
                                    <tr key={`${r.tipo}-${r.id}`}>
                                        <td>{r.titulo}</td>
                                        <td>{r.descripcion || "Sin descripción"}</td>
                                        <td>{r.tipo}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>

                        {/* 🔢 Paginación */}
                        <div className="paginacion">
                            <button
                                className="paginacion-btn"
                                disabled={paginaActual === 1}
                                onClick={() => setPaginaActual(paginaActual - 1)}
                            >
                                ⬅ Anterior
                            </button>

                            {[...Array(totalPaginas)].map((_, i) => (
                                <button
                                    key={i}
                                    className={`paginacion-num ${paginaActual === i + 1 ? "activo" : ""}`}
                                    onClick={() => setPaginaActual(i + 1)}
                                >
                                    {i + 1}
                                </button>
                            ))}

                            <button
                                className="paginacion-btn"
                                disabled={paginaActual === totalPaginas}
                                onClick={() => setPaginaActual(paginaActual + 1)}
                            >
                                Siguiente ➡
                            </button>
                        </div>
                    </div>
                )}

                {/* 🔗 Accesos rápidos */}
                <div className="cards-grid">
                    <div className="card" onClick={() => navigate("/leyes")}>
                        <h3>Consulta de Leyes</h3>
                        <p>Explora el Código Nacional de Tránsito y otras leyes vigentes aplicables.</p>
                    </div>

                    <div className="card" onClick={() => navigate("/noticias")}>
                        <h3>Noticias</h3>
                        <p>Entérate de las últimas actualizaciones legales y normativas del tránsito en Colombia.</p>
                    </div>

                    <div className="card" onClick={() => navigate("/consejos")}>
                        <h3>Consejos</h3>
                        <p>Encuentra recomendaciones útiles para conductores, motociclistas y peatones.</p>
                    </div>

                    <div className="card" onClick={() => navigate("/Preguntas")}>
                        <h3>Preguntas</h3>
                        <p>Consulta y agrega preguntas frecuentes relacionadas con el sistema.</p>
                    </div>

                    {/* 🔒 Card de gestión solo visible para roles 1, 3 y 4 */}
                    {puedeVerGestiones && (
                        <div className="card" onClick={() => navigate("/gestion")}>
                            <h3>Gestiones</h3>
                            <p>Administra usuarios, roles y funcionalidades internas del sistema.</p>
                        </div>
                    )}
                </div>

                {/* 📩 Información adicional */}
                <div className="info-extra">
                    <h3>Soporte y contacto</h3>
                    <p>
                        Si tienes dudas, inconvenientes o deseas sugerir una mejora, comunícate con el equipo de{" "}
                        <strong>Conduce Legal</strong>:
                    </p>
                    <p style={{ fontWeight: "bold", color: "#0077cc", fontSize: "15px" }}>
                        conducelegal194@gmail.com
                    </p>
                    <p style={{ fontSize: "13px", color: "#555" }}>
                        Atención disponible de lunes a viernes de 8:00 a.m. a 6:00 p.m.
                    </p>

                    <div style={{ marginTop: "15px", textAlign: "center" }}>
                        <a
                            href="https://forms.gle/cLPedwcmRiQGadxKA"
                            target="_blank"
                            rel="noopener noreferrer"
                            style={{
                                display: "inline-block",
                                backgroundColor: "#0077cc",
                                color: "#fff",
                                padding: "10px 20px",
                                borderRadius: "8px",
                                textDecoration: "none",
                                fontWeight: "bold",
                                transition: "background-color 0.3s ease",
                            }}
                            onMouseOver={(e) => (e.target.style.backgroundColor = "#005fa3")}
                            onMouseOut={(e) => (e.target.style.backgroundColor = "#0077cc")}
                        >
                            👉 Responde nuestra encuesta
                        </a>
                    </div>
                </div>
            </div>
        </Base>
    );
}
