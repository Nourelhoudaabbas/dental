import { useState } from "react";
import { Link } from "react-router-dom";

function DashboardDentiste({ dentiste }) {

  return (
    <div>
      <div className="card shadow-sm mb-4">
        <div className="card-body">
          <h2>Bienvenue, {dentiste?.nom} !</h2>
          <p className="text-muted">{dentiste?.description}</p>
        </div>
      </div>

      <div className="row g-3">
        <div className="col-md-4">
          <Link to="/mes-rendez-vous" className="text-decoration-none">
            <div className="card shadow-sm h-100 border-0">
              <div className="card-body text-center py-5">
                <h1>📅</h1>
                <h5 className="mt-3">Mes rendez-vous</h5>
                <p className="text-muted small">Voir tous mes rendez-vous</p>
              </div>
            </div>
          </Link>
        </div>
        <div className="col-md-4">
          <Link to="/mes-patients" className="text-decoration-none">
            <div className="card shadow-sm h-100 border-0">
              <div className="card-body text-center py-5">
                <h1>👥</h1>
                <h5 className="mt-3">Mes patients</h5>
                <p className="text-muted small">Liste de mes patients</p>
              </div>
            </div>
          </Link>
        </div>
        <div className="col-md-4">
          <Link to="/mes-messages" className="text-decoration-none">
            <div className="card shadow-sm h-100 border-0">
              <div className="card-body text-center py-5">
                <h1>✉️</h1>
                <h5 className="mt-3">Mes messages</h5>
                <p className="text-muted small">Messages reçus des patients</p>
              </div>
            </div>
          </Link>
        </div>
      </div>
    </div>
  );
}

export default DashboardDentiste;
