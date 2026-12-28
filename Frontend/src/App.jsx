
import { Routes, Route } from "react-router-dom";
import HomePage from "./Pages/homepage.jsx";
import Features from "./Pages/Features.jsx";
import HowItWorks from "./Pages/About.jsx";
import Login from "./Pages/login.jsx";
import QRScanPage from "./Pages/scanner.jsx";
import Dashboard from "./Pages/Dashboard.jsx";

function App() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/features" element={<Features />} />
      <Route path="/how-it-works" element={<HowItWorks />} />
      <Route path="/get-started" element={<Login />} />

      {/* Public QR scanner */}
      <Route path="/scan/:publicToken" element={<QRScanPage />} />

      <Route path="/dashboard" element={<Dashboard />} />
    </Routes>
  );
}

export default App;
