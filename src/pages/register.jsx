import { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import "../styles/Auth.css";
import logo from "../assets/logo.png"; // 👈 usa el mismo logo del login

export default function Register() {
    const [form, setForm] = useState({
        nombre_usuario: "",
        correo: "",
        contraseña: "",
    });
    const [mensaje, setMensaje] = useState("");
    const navigate = useNavigate();

    const handleChange = (e) =>
        setForm({ ...form, [e.target.name]: e.target.value });

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const res = await axios.post("http://localhost:3000/api/auth/registro", form);
            setMensaje(res.data.message || "Registro exitoso ✅");

            setTimeout(() => {
                navigate("/login");
            }, 1500);
        } catch (err) {
            console.error("❌ Error en registro:", err);
            setMensaje(err.response?.data?.message || "Error al registrar usuario");
        }
    };

    return (
        <div className="auth-container">
            <div className="auth-card">
                {/* 🔹 Encabezado azul con logo (igual que en el Login) */}
                <div className="auth-header">
                    <img src={logo} alt="Logo Conduce Legal" className="auth-logo" />
                </div>

                {/* 🔹 Cuerpo del formulario */}
                <div className="auth-body">
                    <h2>Crear cuenta</h2>
                    <form onSubmit={handleSubmit}>
                        <input
                            name="nombre_usuario"
                            placeholder="Nombre de usuario"
                            value={form.nombre_usuario}
                            onChange={handleChange}
                            required
                        />
                        <input
                            name="correo"
                            type="email"
                            placeholder="Correo electrónico"
                            value={form.correo}
                            onChange={handleChange}
                            required
                        />
                        <input
                            name="contraseña"
                            type="password"
                            placeholder="Contraseña"
                            value={form.contraseña}
                            onChange={handleChange}
                            required
                        />
                        <button type="submit" className="btn-primary">
                            Registrarse
                        </button>
                        <button
                            type="button"
                            className="btn-secondary"
                            onClick={() => navigate("/login")}
                        >
                            Cancelar
                        </button>
                    </form>

                    <p className="switch-text">
                        ¿Ya tienes cuenta?{" "}
                        <span onClick={() => navigate("/login")}>Inicia sesión</span>
                    </p>

                    {mensaje && <div className="alert">{mensaje}</div>}
                </div>
            </div>
        </div>
    );
}