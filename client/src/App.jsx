import { BrowserRouter, NavLink, Route, Routes } from "react-router-dom";
import Dashboard from "./pages/Dashboard";
import Incidents from "./pages/Incidents";

export default function App() {
  return (
    <BrowserRouter>
      <nav>
        <NavLink to="/">Dashboard</NavLink>
        <NavLink to="/incidents">Incidents</NavLink>
      </nav>
      <main>
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/incidents" element={<Incidents />} />
        </Routes>
      </main>
    </BrowserRouter>
  );
}