import { useState, useEffect } from "react";

function MesMessages() {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const token = localStorage.getItem("auth_token");
    if (!token) return;

    fetch("http://localhost:8000/api/mes-messages", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${token}`,
        "Content-Type": "application/json"
      }
    })
      .then(async (r) => {
        if (!r.ok) throw new Error("Erreur lors du chargement");
        return r.json();
      })
      .then((data) => {
        setMessages(data);
        setLoading(false);
      })
      .catch((e) => {
        setError(e.message);
        setLoading(false);
      });
  }, []);

  if (loading) return <p>Chargement...</p>;
  if (error) return <div className="alert alert-danger">{error}</div>;

  return (
    <div>
      <h2 className="mb-4">✉️ Mes messages</h2>

      {messages.length === 0 ? (
        <div className="card shadow-sm">
          <div className="card-body text-center py-5">
            <p className="text-muted mb-0">Aucun message pour le moment.</p>
          </div>
        </div>
      ) : (
        <div className="list-group">
          {messages.map((msg) => (
            <div key={msg.id} className="list-group-item list-group-item-action">
              <div className="d-flex justify-content-between">
                <strong>{msg.sender}</strong>
                <small className="text-muted">{msg.email_sender}</small>
              </div>
              <small className="text-muted">{msg.num_sender}</small>
              <p className="mt-2 mb-0">{msg.message}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default MesMessages;
