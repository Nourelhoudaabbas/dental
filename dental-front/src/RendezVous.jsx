import { useState, useEffect } from "react";

// ─── CONSTANTES ───
// Le cabinet ouvre à 08:00 et ferme à 16:00
// Chaque créneau de rendez-vous dure 30 minutes
const WORK_START = 8;
const WORK_END = 16;
const SLOT_DURATION = 30;

// ─── FONCTION UTILITAIRE : Date → "YYYY-MM-JJ" ───
// Convertit un objet Date JavaScript en chaîne au format "2026-06-13"
// Utilisée pour :
//   - comparer des dates (dans calcAvailableTimes)
//   - définir l'attribut min du <input type="date">
function toDateStr(d) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

// ─── FONCTION POUR NETTOYER LES DATES DE L'API ───
// Laravel envoie les dates au format UTC avec le suffixe "Z" (ex: "2026-06-20T11:00:00.000000Z")
// new Date("...Z") les interprète en UTC → décalage avec l'heure locale
// On supprime le suffixe pour que JS les traite en heure locale
// Comme ça, la comparaison avec les créneaux (en heure locale) est cohérente
function parseLocalDate(str) {
  return new Date(str.replace(/\.\d+Z$/, ''));
}

// ─── FONCTION DE CALCUL DES CRÉNEAUX DISPONIBLES ───
// Prend une date (string "YYYY-MM-JJ") et la liste de tous les booked slots
// Retourne un tableau de strings des heures disponibles (ex: ["08:00", "08:30", ...])
//
// PRINCIPE :
//   - La table disponibilite contient les créneaux déjà réservés (booked)
//   - On génère TOUS les créneaux possibles de 08:00 à 16:00 par pas de 30min
//   - On retire ceux qui chevauchent des booked slots
//   - Ce qui reste = créneaux disponibles
//
// Test de chevauchement :
//   Un slot [slotStart, slotEnd] chevauche un booking [bs, be] si :
//   slotStart < be ET slotEnd > bs
function calcAvailableTimes(date, bookedSlots) {
  // Étape 1 : Filtrer les booked slots pour ne garder que ceux de la date choisie
  const dayBookings = bookedSlots.filter((s) => {
    const sd = parseLocalDate(s.date_debut);
    return toDateStr(sd) === date;
  });

  // Étape 2 : Générer tous les slots de 30min et tester chacun
  const slots = [];
  for (let h = WORK_START; h < WORK_END; h++) {
    for (let m = 0; m < 60; m += SLOT_DURATION) {
      // Format HH:MM (ex: "08:00", "08:30", "09:00"...)
      const time = `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;

      // Créer les objets Date pour le début et la fin du slot
      const slotStart = new Date(`${date}T${time}:00`);
      const slotEnd = new Date(slotStart.getTime() + SLOT_DURATION * 60000);

      // Étape 3 : Vérifier si ce slot chevauche un booking existant
      const isBooked = dayBookings.some((b) => {
        const bs = parseLocalDate(b.date_debut);
        const be = parseLocalDate(b.date_fin);
        // Condition de chevauchement standard entre 2 intervalles
        return slotStart < be && slotEnd > bs;
      });

      // Étape 4 : Si pas de chevauchement, le créneau est libre
      if (!isBooked) {
        slots.push(time);
      }
    }
  }
  return slots;
}

// ─── COMPOSANT PRINCIPAL ───
function RendezVous() {
  // ─── ÉTATS DU FORMULAIRE ───
  // Chaque useState crée une variable réactive :
  //   [valeur, fonctionPourLaModifier] = useState(valeurInitiale)
  // Quand la valeur change, React re-rend automatiquement le composant

  // Informations du patient
  const [nom, setNom] = useState("");
  const [age, setAge] = useState("");
  const [tel, setTel] = useState("");
  const [description, setDescription] = useState("");
  const [sending, setSending] = useState(false);

  // Spécialités (liste + choix)
  const [specialites, setSpecialites] = useState([]);
  const [selectedSpecialite, setSelectedSpecialite] = useState("");

  // Dentistes filtrés par spécialité (liste + choix)
  const [dentistes, setDentistes] = useState([]);
  const [selectedDentiste, setSelectedDentiste] = useState("");

  // Créneaux réservés du dentiste choisi + date/heure sélectionnées
  const [bookedSlots, setBookedSlots] = useState([]);
  const [selectedDate, setSelectedDate] = useState("");
  const [availableTimes, setAvailableTimes] = useState([]);
  const [selectedTime, setSelectedTime] = useState("");

  // État de soumission (false = formulaire, true = récapitulatif)
  const [submitted, setSubmitted] = useState(false);

  // ─── EFFET 1 : Charger les spécialités au démarrage ───
  // Le tableau vide [] en 2e paramètre = exécuté UNE SEULE FOIS
  // quand le composant apparaît à l'écran
  useEffect(() => {
    fetch("http://localhost:8000/api/specialites")
      .then((r) => r.json())
      .then((d) => setSpecialites(d))
      .catch((e) => console.log(e));
  }, []);

  // ─── EFFET 2 : Réagir au changement de spécialité ───
  // Se déclenche à chaque fois que selectedSpecialite change
  // [selectedSpecialite] = dépendance du useEffect
  useEffect(() => {
    // Si l'utilisateur revient à l'option vide "-- Choisir --"
    if (!selectedSpecialite) {
      setDentistes([]);
      setSelectedDentiste("");
      return;
    }
    // Appeler l'API pour obtenir les dentistes de cette spécialité
    fetch(`http://localhost:8000/api/dentistes-par-specialite/${selectedSpecialite}`)
      .then((r) => r.json())
      .then((d) => setDentistes(d))
      .catch((e) => console.log(e));

    // Réinitialiser tous les champs dépendants (en cascade)
    setSelectedDentiste("");
    setBookedSlots([]);
    setSelectedDate("");
    setAvailableTimes([]);
    setSelectedTime("");
  }, [selectedSpecialite]);

  // ─── EFFET 3 : Réagir au changement de dentiste ───
  // Se déclenche quand selectedDentiste change
  useEffect(() => {
    if (!selectedDentiste) {
      setBookedSlots([]);
      setSelectedDate("");
      setAvailableTimes([]);
      setSelectedTime("");
      return;
    }
    // Récupérer tous les créneaux déjà réservés de ce dentiste
    fetch(`http://localhost:8000/api/disponibilites/${selectedDentiste}`)
      .then((r) => r.json())
      .then((d) => setBookedSlots(d))
      .catch((e) => console.log(e));

    // Réinitialiser la date et l'heure
    setSelectedDate("");
    setAvailableTimes([]);
    setSelectedTime("");
  }, [selectedDentiste]);

  // ─── EFFET 4 : Réagir au changement de date ───
  // Se déclenche quand selectedDate OU bookedSlots change
  // bookedSlots est dans les dépendances car le calcul en dépend
  useEffect(() => {
    if (!selectedDate) {
      setAvailableTimes([]);
      setSelectedTime("");
      return;
    }
    // Calculer les créneaux disponibles pour cette date
    const times = calcAvailableTimes(selectedDate, bookedSlots);
    setAvailableTimes(times);
    setSelectedTime("");
  }, [selectedDate, bookedSlots]);

  // ─── VALEURS DÉRIVÉES ───
  // Aujourd'hui au format YYYY-MM-JJ (pour l'attribut min du calendrier)
  const today = toDateStr(new Date());

  // Si le dentiste n'a AUCUN booked slot dans la table
  // cela signifie que TOUTES les dates et heures sont disponibles
  const allDatesAvailable =
    bookedSlots.length === 0 && selectedDentiste;

  // ─── SOUMISSION DU FORMULAIRE ───
  const handleSubmit = (e) => {
    e.preventDefault();

    if (!nom || !age || !tel || !selectedSpecialite || !selectedDentiste || !selectedDate || !selectedTime) {
      alert("Veuillez remplir tous les champs obligatoires.");
      return;
    }

    setSending(true);

    fetch("http://localhost:8000/api/prendre-rendezvous", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id_dentiste: parseInt(selectedDentiste, 10),
        nom,
        age: parseInt(age, 10),
        tel,
        date: selectedDate,
        heure: selectedTime
      })
    })
      .then(async (r) => {
        const data = await r.json();
        if (!r.ok) throw new Error(data.message || "Erreur");
        return data;
      })
      .then(() => setSubmitted(true))
      .catch((err) => {
        alert("Erreur : " + err.message);
        setSending(false);
      });
  };

  // ─── AFFICHAGE : ÉCRAN DE CONFIRMATION ───
  // Quand submitted = true, on montre le récapitulatif au lieu du formulaire
  if (submitted) {
    return (
      <div className="p-4">
        <div className="card shadow-sm p-4 text-center">
          <h2 className="text-success">Rendez-vous confirmé !</h2>
          <p className="mt-3">
            <strong>Patient :</strong> {nom} ({age} ans)
          </p>
          <p>
            <strong>Date :</strong> {selectedDate} à {selectedTime}
          </p>
          <p>
            <strong>Dentiste :</strong>{" "}
            {dentistes.find((d) => String(d.id) === selectedDentiste)?.nom}
          </p>
          {description && (
            <p>
              <strong>Note :</strong> {description}
            </p>
          )}
          {/* Bouton pour recommencer un nouveau rendez-vous */}
          <button
            className="btn btn-primary mt-3"
            onClick={() => {
              setSubmitted(false);
              setNom("");
              setAge("");
              setTel("");
              setDescription("");
              setSelectedSpecialite("");
              setSelectedDentiste("");
              setSelectedDate("");
              setSelectedTime("");
              setSending(false);
            }}
          >
            Nouveau rendez-vous
          </button>
        </div>
      </div>
    );
  }

  // ─── AFFICHAGE : FORMULAIRE DE PRISE DE RENDEZ-VOUS ───
  return (
    <div className="p-4">
      <div className="card shadow-sm">
        <div className="card-body p-4">
          <h2 className="mb-4">Prendre un rendez-vous</h2>

          {/* onSubmit est appelé quand l'utilisateur clique sur le bouton submit
              ou appuie sur Entrée dans un champ */}
          <form onSubmit={handleSubmit}>
            {/* ── Champ NOM & PRÉNOM ── */}
            <div className="mb-3">
              <label className="form-label">Nom & Prénom *</label>
              <input
                type="text"
                className="form-control"
                placeholder="Ex: Oucif Selma"
                value={nom}
                // onChange = appelé à chaque frappe clavier
                // e.target.value = le texte saisi
                onChange={(e) => setNom(e.target.value)}
                required
              />
            </div>

            {/* ── Champ ÂGE ── */}
            <div className="mb-3">
              <label className="form-label">Âge *</label>
              <input
                type="number"
                className="form-control"
                placeholder="Ex: 25"
                min="0"
                max="150"
                value={age}
                onChange={(e) => setAge(e.target.value)}
                required
              />
            </div>

            {/* ── Champ TÉLÉPHONE ── */}
            <div className="mb-3">
              <label className="form-label">Téléphone *</label>
              <input
                type="text"
                className="form-control"
                placeholder="Ex: 0555 12 34 56"
                value={tel}
                onChange={(e) => setTel(e.target.value)}
                required
              />
            </div>

            {/* ── Liste déroulante SPÉCIALITÉ ── */}
            {/* Quand l'utilisateur change la valeur → selectedSpecialite change
                → useEffect 2 se déclenche → charge les dentistes */}
            <div className="mb-3">
              <label className="form-label">Spécialité *</label>
              <select
                className="form-select"
                value={selectedSpecialite}
                onChange={(e) => setSelectedSpecialite(e.target.value)}
                required
              >
                <option value="">-- Choisir une spécialité --</option>
                {specialites.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.libelle}
                  </option>
                ))}
              </select>
            </div>

            {/* ── Liste déroulante DENTISTE ── */}
            {/* N'apparaît QUE si des dentistes ont été chargés (specialité choisie)
                Quand l'utilisateur change → selectedDentiste change
                → useEffect 3 se déclenche → charge les booked slots */}
            {dentistes.length > 0 && (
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
            )}

            {/* ── Calendrier DATE ── */}
            {/* N'apparaît QUE si un dentiste est choisi
                min={today} empêche de choisir une date dans le passé
                Quand l'utilisateur change → selectedDate change
                → useEffect 4 se déclenche → calcule les heures disponibles */}
            {selectedDentiste && (
              <div className="mb-3">
                <label className="form-label">Date *</label>
                <input
                  type="date"
                  className="form-control"
                  min={today}
                  value={selectedDate}
                  onChange={(e) => setSelectedDate(e.target.value)}
                  required
                />
                {allDatesAvailable && (
                  <small className="text-muted">
                    Toutes les dates sont disponibles.
                  </small>
                )}
              </div>
            )}

            {/* ── Sélection HORAIRE ── */}
            {/* N'apparaît QUE si une date est choisie
                Affiche soit :
                  - un message "aucun créneau" si tout est réservé
                  - des boutons pour chaque créneau disponible
                Le bouton sélectionné devient vert (btn-success) */}
            {selectedDate && (
              <div className="mb-3">
                <label className="form-label">Horaire *</label>
                {availableTimes.length === 0 ? (
                  <div className="alert alert-warning py-2">
                    Aucun créneau disponible pour cette date. Veuillez choisir une autre date.
                  </div>
                ) : (
                  <div className="d-flex flex-wrap gap-2">
                    {availableTimes.map((t) => (
                      <button
                        type="button"
                        key={t}
                        className={`btn btn-sm ${
                          selectedTime === t
                            ? "btn-success"
                            : "btn-outline-primary"
                        }`}
                        onClick={() => setSelectedTime(t)}
                      >
                        {t}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* ── Champ DESCRIPTION (facultatif) ── */}
            <div className="mb-3">
              <label className="form-label">Description (facultatif)</label>
              <textarea
                className="form-control"
                rows="3"
                placeholder="Motif de la visite, précisions..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </div>

            {/* ── Bouton CONFIRMER ── */}
            {/* Désactivé tant qu'aucun horaire n'est sélectionné
                Empêche de soumettre sans avoir tout rempli */}
            <button
              type="submit"
              className="btn btn-primary w-100"
              disabled={!selectedTime || sending}
            >
              {sending ? "Envoi en cours..." : "Confirmer le rendez-vous"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

export default RendezVous;
