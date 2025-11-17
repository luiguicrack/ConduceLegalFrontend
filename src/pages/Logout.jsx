import "../styles/logout.css";

export default function Logout() {
  const handleConfirmLogout = () => {
    localStorage.clear();
    window.location.href = "/login"; // redirige al login
  };

  const handleCancel = () => {
    window.location.href = "/dashboard"; // vuelve al dashboard
  };

  return (
    <div className="logout-container">
      <div className="logout-card">
        <div className="logout-icon">
          <svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" fill="#0066cc" viewBox="0 0 24 24">
            <path d="M17 8V6a5 5 0 0 0-10 0v2H5v14h14V8h-2Zm-8-2a3 3 0 0 1 6 0v2H9V6Zm8 4v10H7V10h10Z"/>
          </svg>
        </div>
        <h2>Cerrar Sesión</h2>
        <p>
          ¿Está seguro de que desea cerrar su sesión? Esta acción protegerá su
          información personal y lo dirigirá a la página de inicio de sesión.
        </p>
        <div className="logout-actions">
          <button className="btn-danger" onClick={handleConfirmLogout}>
            Sí, Cerrar Sesión
          </button>
          <button className="btn-secondary" onClick={handleCancel}>
            Cancelar
          </button>
        </div>
      </div>
    </div>
  );
}
