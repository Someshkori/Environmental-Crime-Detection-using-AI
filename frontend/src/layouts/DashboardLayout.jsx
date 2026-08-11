import { Outlet } from "react-router-dom";
import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";

export default function DashboardLayout() {
  return (
    <div className="min-h-screen bg-slate-950 text-white">
      <div className="container mx-auto px-4 py-5 xl:px-8">
        <div className="grid gap-6 xl:grid-cols-[280px_1fr]">
          <Sidebar />
          <div className="space-y-6">
            <Navbar />
            <Outlet />
          </div>
        </div>
      </div>
    </div>
  );
}
