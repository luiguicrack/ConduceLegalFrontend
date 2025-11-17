import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import html2canvas from "html2canvas";
import jsPDF from "jspdf";
import "../styles/ReporteConsejos.css";

export default function ReporteConsejos() {
    const [consejos, setConsejos] = useState([]);
    const [usuario, setUsuario] = useState("Desconocido");
    const pdfRef = useRef(null);
    const navigate = useNavigate();

    const API_URL = "http://localhost:3000/api/consejos";
    const token = localStorage.getItem("token");

    // Obtener usuario logueado
    useEffect(() => {
        const raw = localStorage.getItem("usuario");
        let user = null;
        try {
            user = raw ? JSON.parse(raw) : null;
        } catch {
            user = null;
        }

        const nombre =
            (user &&
                (user.nombre_usuario || user.name || user.username || user.email)) ||
            "Desconocido";

        setUsuario(nombre);
    }, []);

    // Cargar consejos desde el backend y ordenarlos
    useEffect(() => {
        const fetchConsejos = async () => {
            try {
                const res = await axios.get(API_URL, {
                    headers: { Authorization: `Bearer ${token}` },
                });
                const data = res.data?.data || res.data?.rows || res.data || [];
                const ordenados = Array.isArray(data)
                    ? data.sort((a, b) => a.id_consejo - b.id_consejo)
                    : [];
                setConsejos(ordenados);
            } catch (err) {
                console.error("Error al obtener consejos:", err);
            }
        };

        fetchConsejos();
    }, [token]);

    // 🔹 Generar PDF manteniendo estilo y 10 elementos por página
    const generarPDF = async () => {
        const pdf = new jsPDF("p", "mm", "a4");
        const pageWidth = pdf.internal.pageSize.getWidth();
        const margin = 10;
        const consejosPorPagina = 10;
        const totalPaginas = Math.ceil(consejos.length / consejosPorPagina);

        for (let i = 0; i < totalPaginas; i++) {
            const start = i * consejosPorPagina;
            const end = start + consejosPorPagina;
            const consejosPag = consejos.slice(start, end);

            // Crear una copia invisible del diseño actual para renderizar PDF
            const tempDiv = pdfRef.current.cloneNode(true);
            tempDiv.style.width = "1000px";
            tempDiv.style.position = "absolute";
            tempDiv.style.left = "-9999px";
            document.body.appendChild(tempDiv);

            // Reemplazar el contenido de la tabla solo con los 10 elementos de esa página
            const tbody = tempDiv.querySelector("tbody");
            tbody.innerHTML = consejosPag
                .map(
                    (c) => `
                    <tr>
                        <td>${c.id_consejo}</td>
                        <td>${c.titulo_consejo}</td>
                        <td>${c.descripcion}</td>
                        <td>${c.nombre_categoria || "Sin categoría"}</td>
                        <td>${c.nombre_estado || "Sin estado"}</td>
                    </tr>`
                )
                .join("");

            // Agregar número de página
            const header = document.createElement("p");
            header.style.textAlign = "center";
            header.style.marginTop = "10px";
            header.style.fontSize = "12px";
            header.innerHTML = `<strong>Página ${i + 1} de ${totalPaginas}</strong>`;
            tempDiv.appendChild(header);

            // Convertir ese bloque en imagen
            const canvas = await html2canvas(tempDiv, {
                scale: 2,
                useCORS: true,
                backgroundColor: "#fff",
            });
            const imgData = canvas.toDataURL("image/png");
            const imgWidth = pageWidth - margin * 2;
            const imgHeight = (canvas.height * imgWidth) / canvas.width;

            if (i > 0) pdf.addPage();
            pdf.addImage(imgData, "PNG", margin, 10, imgWidth, imgHeight);

            document.body.removeChild(tempDiv);
        }

        pdf.save(`Reporte_Consejos_${usuario}.pdf`);
    };

    return (
        <div className="reporte-wrapper">
            <div className="factura-container" ref={pdfRef}>
                {/* ENCABEZADO */}
                <header className="factura-header">
                    <div className="factura-logo">
                        <img src="/logo.png" alt="Logo" />
                    </div>

                    <div className="factura-info">
                        <h1>Reporte de Consejos</h1>
                        <p className="factura-descripcion">
                            Aquí se genera el presente reporte con los consejos almacenados
                            en el sistema.
                        </p>
                        <p>
                            <strong>Usuario:</strong> {usuario}
                        </p>
                        <p>
                            <strong>Fecha:</strong> {new Date().toLocaleString()}
                        </p>
                    </div>
                </header>

                <hr className="separador" />

                {/* TABLA DE CONSEJOS */}
                <table className="tabla-consejos">
                    <thead>
                        <tr>
                            <th>ID</th>
                            <th>Título</th>
                            <th>Descripción</th>
                            <th>Categoría</th>
                            <th>Estado</th>
                        </tr>
                    </thead>
                    <tbody>
                        {consejos.length > 0 ? (
                            consejos.map((c) => (
                                <tr key={c.id_consejo}>
                                    <td>{c.id_consejo}</td>
                                    <td>{c.titulo_consejo}</td>
                                    <td>{c.descripcion}</td>
                                    <td>{c.nombre_categoria || "Sin categoría"}</td>
                                    <td>{c.nombre_estado || "Sin estado"}</td>
                                </tr>
                            ))
                        ) : (
                            <tr>
                                <td colSpan="5">No hay consejos registrados.</td>
                            </tr>
                        )}
                    </tbody>
                </table>

                {/* PIE */}
                <div className="pie-factura">
                    <p>
                        <strong>
                            Generado automáticamente por el sistema Conduce Legal.
                        </strong>
                    </p>
                </div>
            </div>

            {/* BOTONES DE ACCIÓN */}
            <div className="botones-accion">
                <button className="btn-volver" onClick={() => navigate(-1)}>
                    ← Volver
                </button>
                <button className="btn-pdf" onClick={generarPDF}>
                    Generar PDF
                </button>
            </div>
        </div>
    );
}
