import { useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import "../styles/Gestion.css";
import Base from "../components/base";
import {
    FaUsers,
    FaLightbulb,
    FaBalanceScale,
    FaNewspaper,
    FaQuestionCircle,
    FaArrowLeft,
    FaFilePdf
} from "react-icons/fa";

export default function Gestion() {
    const navigate = useNavigate();
    const [rol, setRol] = useState(null);

    useEffect(() => {
        // Detectar el rol desde localStorage o token
        const detectarRol = () => {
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
                        return;
                    }
                }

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
                        return;
                    }
                }

                const token = localStorage.getItem("token");
                if (token) {
                    const parts = token.split(".");
                    if (parts.length === 3) {
                        const payload = JSON.parse(
                            atob(parts[1].replace(/-/g, "+").replace(/_/g, "/"))
                        );
                        const num = toNumber(
                            payload.id_rol ?? payload.rol ?? payload.user?.id_rol ?? payload.user?.rol
                        );
                        if (num !== null) {
                            setRol(num);
                            return;
                        }
                    }
                }
            } catch (error) {
                console.error("Error detectando rol:", error);
            }

            setRol(null);
        };

        detectarRol();
    }, []);

    useEffect(() => {
        if (rol === 2) {
            navigate("/dashboard");
        }
    }, [rol, navigate]);

    return (
        <Base>
            <div className="gestion-main">
                <div className="gestion-card">
                    <h2 className="gestion-title">Gestiones del Sistema</h2>
                    <p className="gestion-subtitle">
                        Selecciona una categoría de gestión:
                    </p>

                    <div className="gestion-buttons">
                        {/* 👤 Gestión de Usuarios */}
                        {(rol === 1) && (
                            <button
                                className="gestion-btn gestion-usuarios"
                                onClick={() => navigate("/gestion-usuarios")}
                            >
                                <FaUsers /> Gestión de Usuarios
                            </button>
                        )}

                        {/* 💡 Gestión de Consejos */}
                        {(rol === 1 || rol === 3) && (
                            <button
                                className="gestion-btn gestion-consejos"
                                onClick={() => navigate("/gestion-consejos")}
                            >
                                <FaLightbulb /> Gestión de Consejos
                            </button>
                        )}

                        {/* 📄 Reporte de Consejos */}
                        {(rol === 1 || rol === 3) && (
                            <button
                                className="gestion-btn gestion-reporte"
                                onClick={() => navigate("/reporte-consejos")}
                            >
                                <FaFilePdf /> Reporte de Consejos
                            </button>
                        )}

                        {/* ⚖ Gestión de Normas */}
                        {(rol === 1 || rol === 3) && (
                            <button
                                className="gestion-btn gestion-normas"
                                onClick={() => navigate("/gestion-normas")}
                            >
                                <FaBalanceScale /> Gestión de Normas
                            </button>
                        )}

                        {/* 📰 Gestión de Noticias */}
                        {(rol === 1 || rol === 3 || rol === 4) && (
                            <button
                                className="gestion-btn gestion-noticias"
                                onClick={() => navigate("/gestion-noticias")}
                            >
                                <FaNewspaper /> Gestión de Noticias
                            </button>
                        )}

                        {/* ❓ Gestión de Preguntas */}
                        {(rol === 1 || rol === 3 || rol === 4) && (
                            <button
                                className="gestion-btn gestion-preguntas"
                                onClick={() => navigate("/gestion-preguntas")}
                            >
                                <FaQuestionCircle /> Gestión de Preguntas
                            </button>
                        )}

                        {/* 🔙 Volver */}
                        <button
                            className="gestion-btn gestion-volver"
                            onClick={() => navigate("/dashboard")}
                        >
                            <FaArrowLeft /> Volver al Panel
                        </button>
                    </div>
                </div>
            </div>
        </Base>
    );
}
