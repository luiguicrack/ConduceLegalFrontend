import { BrowserRouter, Routes, Route } from "react-router-dom";

// 🔹 Páginas principales
import Login from "./pages/login";
import Register from "./pages/register";
import Dashboard from "./pages/Dashboard";
import Logout from "./pages/Logout";
import Leyes from "./pages/Leyes";
import Noticias from "./pages/Noticias";
import Preguntas from "./pages/Preguntas"; // ✅ Página principal de preguntas
import Consejos from "./pages/Consejos";
import NoticiaDetalle from "./pages/NoticiaDetalle";

// 🔹 Páginas de gestión
import Gestion from "./pages/Gestion";
import GestionUsuarios from "./pages/GestionUsuarios";
import GestionConsejos from "./pages/GestionConsejos";
import AgregarConsejo from "./pages/AgregarConsejo";
import GestionNormas from "./pages/GestionNormas";
import AgregarNorma from "./pages/AgregarNorma";
import GestionNoticias from "./pages/GestionNoticias";
import AgregarNoticia from "./pages/AgregarNoticia";
import GestionPreguntas from "./pages/GestionPreguntas";
import AgregarPregunta from "./pages/AgregarPregunta";

// 🔹 Reporte
import ReporteConsejos from "./pages/ReporteConsejos"; 

// 🔹 Protección de rutas privadas
import PrivateRoute from "./components/PrivateRoute";

export default function App() {
    return (
        <BrowserRouter>
            <Routes>
                {/* 🔸 Autenticación */}
                <Route path="/" element={<Login />} />
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />

                {/* 🔸 Panel principal */}
                <Route
                    path="/dashboard"
                    element={
                        <PrivateRoute>
                            <Dashboard />
                        </PrivateRoute>
                    }
                />

                {/* 🔸 Vistas principales */}
                <Route
                    path="/leyes"
                    element={
                        <PrivateRoute>
                            <Leyes />
                        </PrivateRoute>
                    }
                />
                <Route
                    path="/noticias"
                    element={
                        <PrivateRoute>
                            <Noticias />
                        </PrivateRoute>
                    }
                />
                <Route
                    path="/noticia/:id"
                    element={
                        <PrivateRoute>
                            <NoticiaDetalle />
                        </PrivateRoute>
                    }
                />
                <Route
                    path="/consejos"
                    element={
                        <PrivateRoute>
                            <Consejos />
                        </PrivateRoute>
                    }
                />

                {/* 🔸 NUEVA RUTA: Página principal de Preguntas */}
                <Route
                    path="/preguntas"
                    element={
                        <PrivateRoute>
                            <Preguntas />
                        </PrivateRoute>
                    }
                />

                {/* 🔸 Gestión general */}
                <Route
                    path="/gestion"
                    element={
                        <PrivateRoute>
                            <Gestion />
                        </PrivateRoute>
                    }
                />

                {/* 🔸 Gestión de usuarios */}
                <Route
                    path="/gestion-usuarios"
                    element={
                        <PrivateRoute>
                            <GestionUsuarios />
                        </PrivateRoute>
                    }
                />

                {/* 🔸 Gestión de consejos */}
                <Route
                    path="/gestion-consejos"
                    element={
                        <PrivateRoute>
                            <GestionConsejos />
                        </PrivateRoute>
                    }
                />
                <Route
                    path="/gestion-consejos/nuevo"
                    element={
                        <PrivateRoute>
                            <AgregarConsejo />
                        </PrivateRoute>
                    }
                />

                {/* 🔸 Reporte de Consejos */}
                <Route
                    path="/reporte-consejos"
                    element={
                        <PrivateRoute>
                            <ReporteConsejos />
                        </PrivateRoute>
                    }
                />

                {/* 🔸 Gestión de normas */}
                <Route
                    path="/gestion-normas"
                    element={
                        <PrivateRoute>
                            <GestionNormas />
                        </PrivateRoute>
                    }
                />
                <Route
                    path="/gestion-normas/nueva"
                    element={
                        <PrivateRoute>
                            <AgregarNorma />
                        </PrivateRoute>
                    }
                />

                {/* 🔸 Gestión de noticias */}
                <Route
                    path="/gestion-noticias"
                    element={
                        <PrivateRoute>
                            <GestionNoticias />
                        </PrivateRoute>
                    }
                />
                <Route
                    path="/gestion-noticias/nueva"
                    element={
                        <PrivateRoute>
                            <AgregarNoticia />
                        </PrivateRoute>
                    }
                />

                {/* 🔸 Gestión de preguntas */}
                <Route
                    path="/gestion-preguntas"
                    element={
                        <PrivateRoute>
                            <GestionPreguntas />
                        </PrivateRoute>
                    }
                />
                <Route
                    path="/agregar-pregunta"
                    element={
                        <PrivateRoute>
                            <AgregarPregunta />
                        </PrivateRoute>
                    }
                />

                {/* 🔸 Cerrar sesión */}
                <Route
                    path="/logout"
                    element={
                        <PrivateRoute>
                            <Logout />
                        </PrivateRoute>
                    }
                />
            </Routes>
        </BrowserRouter>
    );
}
