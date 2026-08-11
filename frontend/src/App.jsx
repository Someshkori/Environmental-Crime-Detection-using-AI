import { Routes, Route, Navigate } from "react-router-dom";

import Login from "./pages/Login";

import DashboardLayout from "./layouts/DashboardLayout";

import Dashboard from "./pages/Dashboard";
import Analyze from "./pages/Analyze";
import Monitoring from "./pages/Monitoring";
import Alerts from "./pages/Alerts";
import History from "./pages/History";
import Reports from "./pages/Reports";
import Settings from "./pages/Settings";

import ProtectedRoute from "./components/ProtectedRoute";

function App() {
  return (
    <Routes>

      {/* =========================
          PUBLIC ROUTES
      ========================= */}

      <Route
        path="/login"
        element={<Login />}
      />


      {/* =========================
          PROTECTED APPLICATION
      ========================= */}

      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <DashboardLayout />
          </ProtectedRoute>
        }
      >

        {/* /dashboard */}
        <Route
          index
          element={<Dashboard />}
        />

        {/* /dashboard/analyze */}
        <Route
          path="analyze"
          element={<Analyze />}
        />

        {/* /dashboard/monitoring */}
        <Route
          path="monitoring"
          element={<Monitoring />}
        />

        {/* /dashboard/alerts */}
        <Route
          path="alerts"
          element={<Alerts />}
        />

        {/* /dashboard/history */}
        <Route
          path="history"
          element={<History />}
        />

        {/* /dashboard/reports */}
        <Route
          path="reports"
          element={<Reports />}
        />

        {/* /dashboard/settings */}
        <Route
          path="settings"
          element={<Settings />}
        />

      </Route>


      {/* =========================
          DEFAULT ROUTES
      ========================= */}

      <Route
        path="/"
        element={
          <Navigate
            to="/login"
            replace
          />
        }
      />

      <Route
        path="*"
        element={
          <Navigate
            to="/login"
            replace
          />
        }
      />

    </Routes>
  );
}

export default App;