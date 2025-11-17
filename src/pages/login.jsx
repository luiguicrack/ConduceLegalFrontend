import { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import "../styles/Auth.css";
import logo from "../assets/logo.png";

export default function Login() {
    const [form, setForm] = useState({ identificador: "", contraseña: "" });
    const [mensaje, setMensaje] = useState("");
    const [correoRecuperar, setCorreoRecuperar] = useState("");
    const [modoRecuperar, setModoRecuperar] = useState(false);
    const [mostrarModal, setMostrarModal] = useState(false);
    const navigate = useNavigate();

    const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const res = await axios.post("http://localhost:3000/api/auth/login", form);
            localStorage.setItem("token", res.data.data.token);
            localStorage.setItem("usuario", JSON.stringify(res.data.data.usuario));
            navigate("/dashboard");
        } catch (err) {
            setMensaje(err.response?.data?.message || "Error en el inicio de sesión");
            setMostrarModal(true);
        }
    };

    // 🔹 Solo muestra el mensaje "correo se enviará..." sin esperar respuesta
    const handleRecuperar = async (e) => {
        e.preventDefault();
        setMensaje("📨 El enlace de recuperación se enviará al correo registrado.");
        setMostrarModal(true);

        try {
            await axios.post("http://localhost:3000/api/auth/recuperar", {
                correo: correoRecuperar,
            });
            setCorreoRecuperar("");
        } catch (err) {
            // no mostramos mensaje de error, solo mantenemos el aviso general
        }
    };

    const cerrarModal = () => {
        setMostrarModal(false);
        setModoRecuperar(false);
    };

    return (
        <div className="auth-container">
            <div className="auth-card">
                <div className="auth-header">
                    <img src={logo} alt="Logo Conduce Legal" className="auth-logo" />
                </div>

                <div className="auth-body">
                    {!modoRecuperar ? (
                        <>
                            <h2>Iniciar Sesión</h2>
                            <form onSubmit={handleSubmit}>
                                <input
                                    name="identificador"
                                    placeholder="Usuario o Email"
                                    onChange={handleChange}
                                    required
                                />
                                <input
                                    name="contraseña"
                                    type="password"
                                    placeholder="Contraseña"
                                    onChange={handleChange}
                                    required
                                />
                                <button type="submit" className="btn-primary">
                                    Iniciar Sesión
                                </button>
                            </form>

                            <p className="switch-text">
                                ¿Olvidaste tu contraseña?{" "}
                                <span onClick={() => setModoRecuperar(true)}>Recupérala aquí</span>
                            </p>

                            <p className="switch-text">
                                ¿No tienes cuenta?{" "}
                                <span onClick={() => navigate("/register")}>Regístrate</span>
                            </p>
                        </>
                    ) : (
                        <>
                            <h2>Recuperar Contraseña</h2>
                            <form onSubmit={handleRecuperar}>
                                <input
                                    type="email"
                                    name="correo"
                                    placeholder="Ingresa tu correo registrado"
                                    value={correoRecuperar}
                                    onChange={(e) => setCorreoRecuperar(e.target.value)}
                                    required
                                />
                                <button type="submit" className="btn-primary">
                                    Enviar enlace de recuperación
                                </button>
                            </form>

                            <p className="switch-text">
                                ¿Recordaste tu contraseña?{" "}
                                <span onClick={() => setModoRecuperar(false)}>Volver al login</span>
                            </p>
                        </>
                    )}
                </div>
            </div>

            {/* 🔹 Modal flotante de mensaje */}
            {mostrarModal && (
                <div className="modal-overlay">
                    <div className="modal-content">
                        <h3>Recuperación de contraseña</h3>
                        <p>{mensaje}</p>
                        <button className="btn-primary" onClick={cerrarModal}>
                            Cerrar
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}
