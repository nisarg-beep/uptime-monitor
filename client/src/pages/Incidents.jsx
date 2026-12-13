import { useCallback, useState } from "react";
import api, { errorMessage } from "../api";
import usePolling from "../hooks/usePolling";

const fmt = (d) => new Date(d).toLocaleString();

function IncidentCard({ incident, onChange }) {
  const [note, setNote] = useState("");
  const [error, setError] = useState("");

  const run = async (request) => {
    try {
      await request();
      setError("");
      onChange();
    } catch (err) {
      setError(errorMessage(err));
    }
  };

  const acknowledge = () =>
    run(() => api.patch(`/incidents/${incident._id}/acknowledge`));

  const addNote = (e) => {
    e.preventDefault();
    run(async () => {
      await api.post(`/incidents/${incident._id}/notes`, { message: note });
      setNote("");
    });
  };

  return (
    <div className={`card incident ${incident.status}`}>
      <div className="incident-head">
        <h3>{incident.service?.name ?? "Unknown service"}</h3>
        <span className={`badge ${incident.status}`}>{incident.status}</span>
      </div>
      <p className="url">{incident.service?.url}</p>
      <p>Opened: {fmt(incident.openedAt)}</p>
      {incident.resolvedAt && <p>Resolved: {fmt(incident.resolvedAt)}</p>}

      <ul className="timeline">
        {incident.timeline.map((t, i) => (
          <li key={i}>
            <span className="time">{fmt(t.at)}</span> {t.message}
          </li>
        ))}
      </ul>

      {incident.status === "open" && (
        <button onClick={acknowledge}>Acknowledge</button>
      )}

      <form onSubmit={addNote} className="add-form">
        <input
          placeholder="Add a note"
          value={note}
          onChange={(e) => setNote(e.target.value)}
        />
        <button type="submit">Add</button>
      </form>
      {error && <p className="error">{error}</p>}
    </div>
  );
}

export default function Incidents() {
  const [status, setStatus] = useState("");

  const fetchIncidents = useCallback(
    () =>
      api
        .get("/incidents", { params: status ? { status } : {} })
        .then((r) => r.data),
    [status]
  );

  const { data, error, loading, reload } = usePolling(fetchIncidents);

  return (
    <div>
      <h1>Incidents</h1>

      <select value={status} onChange={(e) => setStatus(e.target.value)}>
        <option value="">All</option>
        <option value="open">Open</option>
        <option value="acknowledged">Acknowledged</option>
        <option value="resolved">Resolved</option>
      </select>

      {loading && <p>Loading...</p>}
      {error && <p className="error">Could not load data: {error}</p>}
      {data && data.length === 0 && <p>No incidents.</p>}

      <div className="grid">
        {data?.map((i) => (
          <IncidentCard key={i._id} incident={i} onChange={reload} />
        ))}
      </div>
    </div>
  );
}