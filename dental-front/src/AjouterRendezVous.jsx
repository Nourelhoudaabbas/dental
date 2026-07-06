import { useState } from "react";
import { useNavigate } from "react-router-dom";

function AjouterRendezVous() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    date: "",
    heure_debut: "",
    heure_fin: "",
    nom: "",
    age: "",
    tel: ""
  });
  const [error, setError] = useState("");

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setError("");

    if (!form.date || !form.heure_debut || !form.heure_fin || !form.nom || !form.age || !form.tel) {
      alert("Tous les champs sont obligatoires.");
      return;
    }

    const token = localStorage.getItem("auth_token");

    fetch("http://localhost:8000/api/ajouter-rendezvous", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${token}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ ...form, age: parseInt(form.age, 10) })
    })
      .then(async (r) => {
        const data = await r.json();
        if (!r.ok) throw new Error(data.message || "Erreur");
        return data;
      })
      .then(() => {
        navigate("/mes-rendez-vous");
      })
      .catch((e) => setError(e.message));
  };

  return (
    <div className="p-4">
      <div className="card shadow-sm">
        <div className="card-body p-4">
          <h2 className="mb-4">📅 Ajouter un rendez-vous</h2>

          {error && <div className="alert alert-danger py-2">{error}</div>}

          <form onSubmit={handleSubmit}>
            <div className="row g-3 mb-3">
              <div className="col-md-6">
                <label className="form-label">Nom du patient *</label>
                <input
                  name="nom"
                  className="form-control"
                  value={form.nom}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="col-md-3">
                <label className="form-label">Âge *</label>
                <input
                  name="age"
                  type="number"
                  className="form-control"
                  value={form.age}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="col-md-3">
                <label className="form-label">Téléphone *</label>
                <input
                  name="tel"
                  className="form-control"
                  value={form.tel}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            <div className="row g-3 mb-3">
              <div className="col-md-4">
                <label className="form-label">Date *</label>
                <input
                  name="date"
                  type="date"
                  className="form-control"
                  value={form.date}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="col-md-4">
                <label className="form-label">Heure de début *</label>
                <input
                  name="heure_debut"
                  type="time"
                  className="form-control"
                  value={form.heure_debut}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="col-md-4">
                <label className="form-label">Heure de fin *</label>
                <input
                  name="heure_fin"
                  type="time"
                  className="form-control"
                  value={form.heure_fin}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            <button type="submit" className="btn btn-success">
              ✅ Enregistrer
            </button>

            <button
              type="button"
              className="btn btn-secondary ms-2"
              onClick={() => navigate("/mes-rendez-vous")}
            >
              Annuler
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

export default AjouterRendezVous;
