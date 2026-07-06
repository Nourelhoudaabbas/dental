import "bootstrap/dist/css/bootstrap.min.css";
import { useEffect, useState } from "react";
import { Routes, Route, Link, useNavigate } from "react-router-dom";
import RendezVous from "./RendezVous";
import Contact from "./Contact";
import EDentistes from "./EDentistes";
import DashboardDentiste from "./DashboardDentiste";
import MesPatients from "./MesPatients";
import MesMessages from "./MesMessages";
import MesRendezVous from "./MesRendezVous";
import AjouterPatient from "./AjouterPatient";
import AjouterRendezVous from "./AjouterRendezVous";
import DossierPatient from "./DossierPatient";
import DetailPatient from "./DetailPatient";
import DetailRendezVous from "./DetailRendezVous";

function Accueil() {
  const [dentistes, setDentistes] = useState([]);
  const [openCards, setOpenCards] = useState({});

  const toggleReadMore = (id) => {
    setOpenCards(prev => ({
      ...prev,
      [id]: !prev[id]
    }));
  };

  useEffect(() => {
    fetch("http://localhost:8000/api/dentistes")
      .then(res => res.json())
      .then(data => setDentistes(data))
      .catch(err => console.log(err));
  }, []);

  return (
    <>
      <div className="card shadow-sm mb-4">
        <div className="card-body">
          <h1 style={{ color: "rgb(63, 202, 138)" }}>
            DentalCare 🦷
          </h1>
          <p>
            La clinique DentalCare fondée en 2015 propose des soins modernes et
            innovants pour garantir confort et qualité.
          </p>
        </div>
      </div>

      <div className="card shadow-sm mb-4">
        <div className="card-body">
          <h4>🏥 À propos</h4>
          <p>
            DentalCare est spécialisée dans les soins dentaires modernes et indolores.
          </p>
          <div className="d-flex flex-wrap gap-2 mt-3">
            <span className="badge bg-primary">✨ Qualité des soins</span>
            <span className="badge bg-info text-dark">🦷 Technologies modernes</span>
            <span className="badge bg-warning text-dark">⚡ Prise en charge rapide</span>
            <span className="badge bg-danger">❤️ Confort patient</span>
            <span className="badge bg-success">👨‍⚕️ Équipe expérimentée</span>
            <span className="badge bg-secondary">🧼 Hygiène stricte</span>
            <span className="badge bg-dark">📅 Suivi personnalisé</span>
          </div>
        </div>
      </div>

      <h4 className="mb-3">Nos Spécialités</h4>
      <div className="row g-3 mb-4">
        <div className="col-md-3">
          <div className="card h-100 shadow-sm">
            <div className="card-body">
              <h5>🦷 Implantologie</h5>
              <p>Remplacement des dents manquantes.</p>
            </div>
          </div>
        </div>
        <div className="col-md-3">
          <div className="card h-100 shadow-sm">
            <div className="card-body">
              <h5>😁 Orthodontie</h5>
              <p>Alignement des dents.</p>
            </div>
          </div>
        </div>
        <div className="col-md-3">
          <div className="card h-100 shadow-sm">
            <div className="card-body">
              <h5>🧼 Hygiène</h5>
              <p>Nettoyage professionnel.</p>
            </div>
          </div>
        </div>
        <div className="col-md-3">
          <div className="card h-100 shadow-sm">
            <div className="card-body">
              <h5>⚕️ Chirurgie</h5>
              <p>Interventions avancées.</p>
            </div>
          </div>
        </div>
      </div>

      <h4 className="mb-3">Nos Dentistes</h4>
      <div className="row g-3">
        {dentistes.length === 0 ? (
          <p>Chargement...</p>
        ) : (
          dentistes.map((doc) => (
            <div className="col-md-4" key={doc.id}>
              <div className="card shadow-sm h-100">
                <div className="card-body">
                  <h5>🦷 {doc.nom}</h5>
                  <p>
                    {openCards[doc.id]
                      ? doc.description
                      : doc.description?.substring(0, 80) + "..."}
                  </p>
                  <button
                    className="btn btn-link p-0"
                    onClick={() => toggleReadMore(doc.id)}
                  >
                    {openCards[doc.id] ? "Lire moins" : "Lire plus"}
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </>
  );
}

function App() {
  const navigate = useNavigate();

  // Lecture synchrone du localStorage pour éviter le clignotement au refresh
  const [isLoggedIn, setIsLoggedIn] = useState(() => !!localStorage.getItem("auth_token"));
  const [dentiste, setDentiste] = useState(() => {
    const d = localStorage.getItem("auth_dentiste");
    return d ? JSON.parse(d) : null;
  });

  const handleLogin = (token, user, dentisteData) => {
    localStorage.setItem("auth_token", token);
    localStorage.setItem("auth_user", JSON.stringify(user));
    localStorage.setItem("auth_dentiste", JSON.stringify(dentisteData));
    setIsLoggedIn(true);
    setDentiste(dentisteData);
    navigate("/");
  };

  const handleLogout = () => {
    localStorage.removeItem("auth_token");
    localStorage.removeItem("auth_user");
    localStorage.removeItem("auth_dentiste");
    setIsLoggedIn(false);
    setDentiste(null);
    navigate("/");
  };

  return (
    <div className="d-flex min-vh-100 bg-light">
      <style>{`
        .card-hover { transition: transform 0.2s, box-shadow 0.2s; cursor: pointer; }
        .card-hover:hover { transform: translateY(-3px); box-shadow: 0 6px 20px rgba(0,0,0,0.12) !important; }
      `}</style>

      <aside
        className="text-white p-3 position-fixed h-100"
        style={{
          width: "240px",
          backgroundColor: "rgb(63, 202, 138)"
        }}
      >
        <h4 className="mb-4">🦷 DentalCare</h4>
        <nav className="nav flex-column gap-2">
          <Link className="nav-link text-white" to="/">📊 Dashboard</Link>

          {isLoggedIn ? (
            <>
              <Link className="nav-link text-white" to="/mes-rendez-vous">📅 Mes rendez-vous</Link>
              <Link className="nav-link text-white" to="/mes-patients">👥 Mes patients</Link>
              <Link className="nav-link text-white" to="/mes-messages">✉️ Mes messages</Link>
              <hr className="border-white" />
              <button
                className="btn btn-outline-light btn-sm mt-2"
                onClick={handleLogout}
              >
                🚪 Déconnexion
              </button>
            </>
          ) : (
            <>
              <Link className="nav-link text-white" to="/rendez-vous">📅 Rendez-vous</Link>
              <Link className="nav-link text-white" to="/contact">📞 Contactez nous</Link>
              <Link className="nav-link text-white fw-bold" to="/edentistes">🦷 E-dentistes</Link>
            </>
          )}
        </nav>
      </aside>

      <main className="flex-grow-1 p-4" style={{ marginLeft: "240px" }}>
        <Routes>
          <Route
            path="/"
            element={isLoggedIn ? <DashboardDentiste dentiste={dentiste} /> : <Accueil />}
          />
          <Route path="/rendez-vous" element={<RendezVous />} />
          <Route path="/contact" element={<Contact />} />
          <Route
            path="/edentistes"
            element={<EDentistes onLogin={handleLogin} />}
          />
          {isLoggedIn && (
            <>
              <Route path="/mes-rendez-vous" element={<MesRendezVous />} />
              <Route path="/mes-patients" element={<MesPatients />} />
              <Route path="/ajouter-patient" element={<AjouterPatient />} />
              <Route path="/detail-patient/:id" element={<DetailPatient />} />
              <Route path="/dossier-patient/:id" element={<DossierPatient />} />
              <Route path="/detail-rendez-vous/:id" element={<DetailRendezVous />} />
              <Route path="/ajouter-rendez-vous" element={<AjouterRendezVous />} />
              <Route path="/mes-messages" element={<MesMessages />} />
            </>
          )}
        </Routes>
      </main>
    </div>
  );
}

export default App;
