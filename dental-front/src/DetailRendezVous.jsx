import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";

function DetailRendezVous() {
  const { id } = useParams();
  const [rdv, setRdv] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({
    nom: "", age: "", tel: "", date: "", heure_debut: "", heure_fin: ""
  });
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState("");

  const token = localStorage.getItem("auth_token");

  useEffect(() => {
    if (!token) return;
    fetch(`http://localhost:8000/api/rendezvous/${id}`, {
      method: "POST",
      headers: { "Authorization": `Bearer ${token}`, "Content-Type": "application/json" }
    })
      .then(async (r) => {
        if (!r.ok) throw new Error("Rendez-vous introuvable");
        return r.json();
      })
      .then((data) => {
        setRdv(data);
        const d = data.date_debut.split(" ");
        setForm({
          nom: data.nom || "",
          age: data.age || "",
          tel: data.tel || "",
          date: d[0] || "",
          heure_debut: d[1] ? d[1].substring(0, 5) : "",
          heure_fin: data.date_fin
            ? data.date_fin.split(" ")[1]?.substring(0, 5) || ""
            : ""
        });
        setLoading(false);
      })
      .catch((e) => {
        setError(e.message);
        setLoading(false);
      });
  }, [id, token]);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSave = (e) => {
    e.preventDefault();
    setSaving(true);
    setSuccess("");
    fetch(`http://localhost:8000/api/modifier-rendezvous/${id}`, {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${token}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify(form)
    })
      .then(async (r) => {
        if (!r.ok) throw new Error("Erreur lors de la modification");
        return r.json();
      })
      .then((data) => {
        setRdv(data.rendezvous);
        setSuccess("Rendez-vous modifié avec succès");
        setSaving(false);
        setEditing(false);
      })
      .catch((e) => {
        setError(e.message);
        setSaving(false);
      });
  };

  if (loading) return <p>Chargement...</p>;
  if (error) return <div className="alert alert-danger">{error}</div>;
  if (!rdv) return <p>Rendez-vous introuvable.</p>;

  return (
    <div>
      <Link to="/mes-rendez-vous" className="btn btn-outline-secondary btn-sm mb-3">
        ← Retour aux rendez-vous
      </Link>

      {success && <div className="alert alert-success">{success}</div>}

      <div className="card shadow-sm">
        <div className="card-header d-flex justify-content-between align-items-center">
          <h4 className="mb-0">📅 Rendez-vous — {rdv.nom}</h4>
          <button
            className="btn btn-sm btn-outline-primary"
            onClick={() => { setEditing(!editing); setSuccess(""); }}
          >
            {editing ? "✕ Annuler" : "✏️ Modifier"}
          </button>
        </div>
        <div className="card-body">
          {editing ? (
            <form onSubmit={handleSave}>
              <div className="mb-3">
                <label className="form-label">Nom</label>
                <input
                  className="form-control"
                  name="nom"
                  value={form.nom}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="mb-3">
                <label className="form-label">Âge</label>
                <input
                  className="form-control"
                  name="age"
                  type="number"
                  value={form.age}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="mb-3">
                <label className="form-label">Téléphone</label>
                <input
                  className="form-control"
                  name="tel"
                  value={form.tel}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="mb-3">
                <label className="form-label">Date</label>
                <input
                  className="form-control"
                  name="date"
                  type="date"
                  value={form.date}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="row mb-3">
                <div className="col">
                  <label className="form-label">Heure début</label>
                  <input
                    className="form-control"
                    name="heure_debut"
                    type="time"
                    value={form.heure_debut}
                    onChange={handleChange}
                    required
                  />
                </div>
                <div className="col">
                  <label className="form-label">Heure fin</label>
                  <input
                    className="form-control"
                    name="heure_fin"
                    type="time"
                    value={form.heure_fin}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>
              <button
                type="submit"
                className="btn btn-success"
                disabled={saving}
              >
                {saving ? "Enregistrement..." : "💾 Enregistrer"}
              </button>
            </form>
          ) : (
            <>
              <p><strong>👤 Nom :</strong> {rdv.nom}</p>
              <p><strong>🎂 Âge :</strong> {rdv.age} ans</p>
              <p><strong>📞 Téléphone :</strong> {rdv.tel}</p>
              <p><strong>📅 Date :</strong> {
                new Date(rdv.date_debut).toLocaleDateString("fr-FR", {
                  weekday: "long", year: "numeric", month: "long", day: "numeric"
                })
              }</p>
              <p><strong>⏰ Heure :</strong> {
                new Date(rdv.date_debut).toLocaleTimeString("fr-FR", {
                  hour: "2-digit", minute: "2-digit"
                })
              } — {
                new Date(rdv.date_fin).toLocaleTimeString("fr-FR", {
                  hour: "2-digit", minute: "2-digit"
                })
              }</p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export default DetailRendezVous;
