import { useNavigate } from "react-router-dom";
import "../styles/base.css";

export default function Base({ children }) {
    const navigate = useNavigate();
    const raw = localStorage.getItem("usuario");
    let usuario = null;

    try {
        usuario = raw ? JSON.parse(raw) : null;
    } catch {
        usuario = null;
    }

    const nombre =
        (usuario && (usuario.nombre_usuario || usuario.name || usuario.username || usuario.email)) ||
        "Usuario";

    const getInitials = (fullName) => {
        if (!fullName) return "U";
        const parts = fullName.trim().split(/\s+/);
        if (parts.length === 1) return parts[0].charAt(0).toUpperCase();
        return (parts[0].charAt(0) + parts[parts.length - 1].charAt(0)).toUpperCase();
    };

    const goDashboard = () => {
        navigate("/dashboard");
    };

    return (
        <div className="base">
            {/* 🔹 Encabezado */}
            <header className="header">
                <div className="header-left">
                    <img
                        src="logo.png"
                        alt="Conduce Legal"
                        className="logo-image"
                        onClick={goDashboard}
                    />
                </div>

                <div className="header-right">
                    <div className="user-info">
                        <div className="avatar" title={nombre}>
                            {getInitials(nombre)}
                        </div>
                        <div className="user-text">
                            <div className="user-name">{nombre}</div>
                            <a href="/logout" className="logout-link">
                                Cerrar Sesión
                            </a>
                        </div>
                    </div>
                </div>
            </header>

            {/* 🧩 Contenido principal */}
            <main className="main-content">{children}</main>

            {/* ⚖️ Pie de página */}
            <footer className="footer">
                <p>
                    © {new Date().getFullYear()} <span className="brand">Conduce Legal</span> — Todos los derechos reservados.
                </p>
                
            </footer>
        </div>
    );
}
