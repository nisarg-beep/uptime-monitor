import { useState } from "react";
import api, { errorMessage } from "../api";
import usePolling from "../hooks/usePolling";

const fetchStats = () => api.get("/stats").then((r) => r.data);

export default function Dashboard() {
  const { data, error, loading, reload } = usePolling(fetchStats);
  const [form, setForm] = useState({ name: "", url: "" });
  const [formError, setFormError] = useState("");

  const addService = async (e) => {
    e.preventDefault();
    try {
      await api.post("/services", form);
      setForm({ name: "", url: "" });
      setFormError("");
      reload();
    } catch (err) {
      setFormError(errorMessage(err));
    }
  };

  const removeService = async (id) => {
    if (!window.confirm("Delete this service and its history?")) return;
    try {
      await api.delete(`/services/${id}`);
      reload();
    } catch (err) {
      setFormError(errorMessage(err));
    }
  };

  return (
    <div>
      <h1>Services</h1>

      <form onSubmit={addService} className="add-form">
        <input
          placeholder="Name"
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
        />
        <input
          placeholder="https://example.com"
          value={form.url}
          onChange={(e) => setForm({ ...form, url: e.target.value })}
        />
        <button type="submit">Add service</button>
      </form>
      {formError && <p className="error">{formError}</p>}

      {loading && <p>Loading...</p>}
      {error && <p className="error">Could not load data: {error}</p>}

      {data && (
        <>
          <p>Open incidents: {data.overall.openIncidents}</p>
          {data.services.length === 0 && <p>No services yet. Add one above.</p>}
          <div className="grid">
            {data.services.map((s) => (
              <div key={s.serviceId} className={`card ${s.status}`}>
                <h3>{s.name}</h3>
                <p className="url">{s.url}</p>
                <p>Status: <strong>{s.status}</strong></p>
                <p>Uptime ({data.windowHours}h): {s.uptimePercent ?? "n/a"}%</p>
                <p>Avg response: {s.avgResponseTimeMs ?? "n/a"} ms</p>
                <button onClick={() => removeService(s.serviceId)}>Delete</button>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}