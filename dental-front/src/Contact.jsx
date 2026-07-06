import { useState, useEffect } from "react";

function Contact() {
  // ─── ÉTATS DU FORMULAIRE ───
  const [nom, setNom] = useState("");
  const [email, setEmail] = useState("");
  const [telephone, setTelephone] = useState("");
  const [message, setMessage] = useState("");

  // Liste des dentistes chargée depuis l'API + dentiste sélectionné
  const [dentistes, setDentistes] = useState([]);
  const [selectedDentiste, setSelectedDentiste] = useState("");

  // false = affiche le formulaire, true = affiche la confirmation
  const [submitted, setSubmitted] = useState(false);

  // ─── EFFET : CHARGER LES DENTISTES AU MONTAGE ───
  // Le tableau [] vide en 2e paramètre = exécuté une seule fois
  // quand le composant apparaît à l'écran
  useEffect(() => {
    fetch("http://localhost:8000/api/dentistes")
      .then((r) => r.json())
      .then((d) => setDentistes(d))
      .catch((e) => console.log(e));
  }, []);

  // ─── SOUMISSION ───
  const handleSubmit = (e) => {
    // Empêche le rechargement de la page
    e.preventDefault();

    // Vérification des champs obligatoires
    if (!nom || !email || !telephone || !selectedDentiste || !message) {
      alert("Veuillez remplir tous les champs.");
      return;
    }

    // Envoyer les données au backend via POST /api/messages
    fetch("http://localhost:8000/api/messages", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        sender: nom,
        email_sender: email,
        num_sender: telephone,
        id_dentiste: Number(selectedDentiste),
        message: message
      })
    })
      .then((r) => {
        if (!r.ok) throw new Error("Erreur lors de l'envoi");
        return r.json();
      })
      .then(() => setSubmitted(true))
      .catch((e) => alert("Erreur : " + e.message));
  };

  // ─── AFFICHAGE : ÉCRAN DE CONFIRMATION ───
  if (submitted) {
    return (
      <div className="p-4">
        <div className="card shadow-sm p-4 text-center">
          <h2 className="text-success">Message envoyé !</h2>
          <p className="mt-3"><strong>Nom :</strong> {nom}</p>
          <p><strong>Email :</strong> {email}</p>
          <p><strong>Téléphone :</strong> {telephone}</p>
          <p>
            <strong>Dentiste :</strong>{" "}
            {dentistes.find((d) => String(d.id) === selectedDentiste)?.nom}
          </p>
          <p><strong>Message :</strong> {message}</p>

          <button
            className="btn btn-primary mt-3"
            onClick={() => {
              setSubmitted(false);
              setNom("");
              setEmail("");
              setTelephone("");
              setSelectedDentiste("");
              setMessage("");
            }}
          >
            Nouveau message
          </button>
        </div>
      </div>
    );
  }

  // ─── AFFICHAGE : FORMULAIRE DE CONTACT ───
  return (
    <div className="p-4">
      <div className="card shadow-sm">
        <div className="card-body p-4">
          <h2 className="mb-4">Contactez-nous</h2>

          <form onSubmit={handleSubmit}>
            {/* ── NOM ── */}
            <div className="mb-3">
              <label className="form-label">Nom complet *</label>
              <input
                type="text"
                className="form-control"
                placeholder="Ex: Oucif Selma"
                value={nom}
                onChange={(e) => setNom(e.target.value)}
                required
              />
            </div>

            {/* ── EMAIL ── */}
            <div className="mb-3">
              <label className="form-label">Email *</label>
              <input
                type="email"
                className="form-control"
                placeholder="Ex: patient@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            {/* ── TÉLÉPHONE ── */}
            <div className="mb-3">
              <label className="form-label">Téléphone *</label>
              <input
                type="tel"
                className="form-control"
                placeholder="Ex: 0555 12 34 56"
                value={telephone}
                onChange={(e) => setTelephone(e.target.value)}
                required
              />
            </div>

            {/* ── SÉLECTION DENTISTE ── */}
            <div className="mb-3">
              <label className="form-label">Dentiste *</label>
              <select
                className="form-select"
                value={selectedDentiste}
                onChange={(e) => setSelectedDentiste(e.target.value)}
                required
              >
                <option value="">-- Choisir un dentiste --</option>
                {dentistes.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.nom}
                  </option>
                ))}
              </select>
            </div>

            {/* ── MESSAGE ── */}
            <div className="mb-3">
              <label className="form-label">Message *</label>
              <textarea
                className="form-control"
                rows="5"
                placeholder="Écrivez votre message ici..."
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                required
              />
            </div>

            {/* ── BOUTON ENVOYER ── */}
            <button type="submit" className="btn btn-primary w-100">
              Envoyer
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

export default Contact;
