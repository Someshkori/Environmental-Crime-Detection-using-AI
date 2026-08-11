import { useEffect, useMemo, useState } from "react";
import { FiTrash2, FiInfo } from "react-icons/fi";
import api from "../services/api";
import PageHeader from "../components/PageHeader";
import SearchBar from "../components/SearchBar";
import FilterDropdown from "../components/FilterDropdown";
import StatusBadge from "../components/StatusBadge";
import SeverityBadge from "../components/SeverityBadge";
import LoadingSpinner from "../components/LoadingSpinner";
import Modal from "../components/Modal";

const statusOptions = [
  { value: "all", label: "All statuses" },
  { value: "open", label: "Open" },
  { value: "in_progress", label: "In Progress" },
  { value: "resolved", label: "Resolved" },
];

const pageSizes = [5, 10, 20];

export default function Alerts() {
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [sortKey, setSortKey] = useState("created_at");
  const [sortDirection, setSortDirection] = useState("desc");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [selectedAlert, setSelectedAlert] = useState(null);
  const [showModal, setShowModal] = useState(false);

  useEffect(() => {
    const loadAlerts = async () => {
      setLoading(true);
      setError("");

      try {
        const response = await api.get("/alerts");
        setAlerts(Array.isArray(response.data) ? response.data : []);
      } catch (err) {
        setError("Unable to load alerts. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    loadAlerts();
  }, []);

  const filteredAlerts = useMemo(() => {
    const query = search.trim().toLowerCase();

    return alerts
      .filter((alert) => {
        const matchesStatus = statusFilter === "all" || alert.status === statusFilter;
        const title = alert.title?.toLowerCase() || "";
        const location = alert.location?.toLowerCase() || "";
        const description = alert.description?.toLowerCase() || "";
        const matchesSearch =
          title.includes(query) || location.includes(query) || description.includes(query);
        return matchesStatus && matchesSearch;
      })
      .sort((a, b) => {
        const valueA = a[sortKey];
        const valueB = b[sortKey];

        if (sortKey === "created_at") {
          return sortDirection === "asc"
            ? new Date(valueA) - new Date(valueB)
            : new Date(valueB) - new Date(valueA);
        }

        if (typeof valueA === "string" && typeof valueB === "string") {
          return sortDirection === "asc"
            ? valueA.localeCompare(valueB)
            : valueB.localeCompare(valueA);
        }

        return sortDirection === "asc" ? (valueA || 0) - (valueB || 0) : (valueB || 0) - (valueA || 0);
      });
  }, [alerts, search, statusFilter, sortKey, sortDirection]);

  const pageCount = Math.max(1, Math.ceil(filteredAlerts.length / pageSize));
  const pageAlerts = filteredAlerts.slice((page - 1) * pageSize, page * pageSize);

  const handleSort = (key) => {
    if (sortKey === key) {
      setSortDirection((current) => (current === "asc" ? "desc" : "asc"));
    } else {
      setSortKey(key);
      setSortDirection("asc");
    }
  };

  const handleDelete = async (id) => {
    const confirmed = window.confirm("Delete this alert? This cannot be undone.");
    if (!confirmed) return;

    try {
      await api.delete(`/alerts/${id}`);
      setAlerts((prev) => prev.filter((item) => item.id !== id));
    } catch (err) {
      setError("Unable to delete alert. Please try again.");
    }
  };

  const openDetails = (alert) => {
    setSelectedAlert(alert);
    setShowModal(true);
  };

  return (
    <div className="space-y-8">
      <PageHeader
        title="Alerts"
        subtitle="Manage Incident Alerts"
        description="Search, filter, sort and review alerts from the detection system. Open any record for full details and remove resolved incidents."
      />

      <div className="grid gap-4 xl:grid-cols-[1.8fr_auto_auto]">
        <SearchBar
          value={search}
          onChange={(value) => {
            setSearch(value);
            setPage(1);
          }}
          placeholder="Search alerts"
        />

        <FilterDropdown
          label="Status filter"
          value={statusFilter}
          options={statusOptions}
          onChange={(value) => {
            setStatusFilter(value);
            setPage(1);
          }}
        />

        <FilterDropdown
          label="Rows"
          value={String(pageSize)}
          options={pageSizes.map((size) => ({ value: String(size), label: `${size} per page` }))}
          onChange={(value) => {
            setPageSize(Number(value));
            setPage(1);
          }}
        />
      </div>

      <div className="rounded-[32px] border border-white/10 bg-slate-950/80 p-6 shadow-glow">
        {loading ? (
          <div className="min-h-[260px] flex items-center justify-center text-slate-400">
            <LoadingSpinner />
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="min-w-full border-separate border-spacing-y-3 text-left text-sm text-slate-300">
                <thead>
                  <tr>
                    <th className="px-4 py-3 text-slate-500">Alert</th>
                    <th className="px-4 py-3 text-slate-500">Severity</th>
                    <th className="px-4 py-3 text-slate-500">Location</th>
                    <th className="px-4 py-3 text-slate-500">Status</th>
                    <th className="px-4 py-3 text-slate-500">Date</th>
                    <th className="px-4 py-3 text-slate-500">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {pageAlerts.length === 0 ? (
                    <tr>
                      <td colSpan="6" className="px-4 py-10 text-center text-slate-500">
                        No alerts match your filters.
                      </td>
                    </tr>
                  ) : (
                    pageAlerts.map((alert) => (
                      <tr key={alert.id} className="rounded-3xl border border-white/5 bg-slate-900/80 shadow-sm transition hover:bg-slate-900/90">
                        <td className="px-4 py-4 align-top">
                          <div className="font-medium text-white">{alert.title || alert.crime_type || "Untitled alert"}</div>
                          <div className="mt-1 text-xs text-slate-500">{alert.source || alert.location || "Sensor feed"}</div>
                        </td>
                        <td className="px-4 py-4 align-top">
                          <SeverityBadge severity={alert.severity} />
                        </td>
                        <td className="px-4 py-4 align-top">{alert.location || "Unknown"}</td>
                        <td className="px-4 py-4 align-top">
                          <StatusBadge status={alert.status} />
                        </td>
                        <td className="px-4 py-4 align-top">{alert.created_at ? new Date(alert.created_at).toLocaleString() : "N/A"}</td>
                        <td className="px-4 py-4 align-top">
                          <div className="flex flex-wrap gap-3">
                            <button
                              type="button"
                              onClick={() => openDetails(alert)}
                              className="inline-flex items-center gap-2 rounded-3xl border border-white/10 bg-slate-900/90 px-3 py-2 text-xs font-medium text-slate-200 transition hover:border-emerald-400/25 hover:text-white"
                            >
                              <FiInfo /> Details
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDelete(alert.id)}
                              className="inline-flex items-center gap-2 rounded-3xl border border-rose-500/10 bg-rose-500/5 px-3 py-2 text-xs font-medium text-rose-200 transition hover:bg-rose-500/10"
                            >
                              <FiTrash2 /> Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            <div className="mt-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-sm text-slate-400">
                Showing <span className="text-slate-100">{pageAlerts.length}</span> of <span className="text-white">{filteredAlerts.length}</span> alerts
              </p>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setPage((current) => Math.max(1, current - 1))}
                  disabled={page === 1}
                  className="rounded-3xl border border-white/10 bg-slate-900/80 px-4 py-2 text-sm text-slate-200 transition disabled:cursor-not-allowed disabled:opacity-40 hover:border-emerald-400/30"
                >
                  Previous
                </button>
                <span className="text-sm text-slate-400">
                  Page <span className="text-slate-100">{page}</span> of <span className="text-white">{pageCount}</span>
                </span>
                <button
                  type="button"
                  onClick={() => setPage((current) => Math.min(pageCount, current + 1))}
                  disabled={page === pageCount}
                  className="rounded-3xl border border-white/10 bg-slate-900/80 px-4 py-2 text-sm text-slate-200 transition disabled:cursor-not-allowed disabled:opacity-40 hover:border-emerald-400/30"
                >
                  Next
                </button>
              </div>
            </div>
          </>
        )}
      </div>

      <Modal open={showModal} title="Alert details" onClose={() => setShowModal(false)}>
        {selectedAlert ? (
          <div className="grid gap-4">
            <div className="grid gap-2">
              <p className="text-sm uppercase tracking-[0.35em] text-slate-500">Title</p>
              <p className="text-lg font-semibold text-white">{selectedAlert.title || selectedAlert.crime_type}</p>
            </div>

            <div className="grid gap-2 sm:grid-cols-2">
              <div className="rounded-3xl border border-white/10 bg-slate-900/80 p-4">
                <p className="text-xs uppercase tracking-[0.35em] text-slate-500">Status</p>
                <div className="mt-2">
                  <StatusBadge status={selectedAlert.status} />
                </div>
              </div>
              <div className="rounded-3xl border border-white/10 bg-slate-900/80 p-4">
                <p className="text-xs uppercase tracking-[0.35em] text-slate-500">Severity</p>
                <div className="mt-2">
                  <SeverityBadge severity={selectedAlert.severity} />
                </div>
              </div>
            </div>

            <div className="grid gap-3">
              <div className="rounded-3xl border border-white/10 bg-slate-900/80 p-4">
                <p className="text-xs uppercase tracking-[0.35em] text-slate-500">Location</p>
                <p className="mt-2 text-sm text-slate-200">{selectedAlert.location || "Unknown"}</p>
              </div>
              <div className="rounded-3xl border border-white/10 bg-slate-900/80 p-4">
                <p className="text-xs uppercase tracking-[0.35em] text-slate-500">Reported</p>
                <p className="mt-2 text-sm text-slate-200">{selectedAlert.created_at ? new Date(selectedAlert.created_at).toLocaleString() : "N/A"}</p>
              </div>
            </div>

            <div className="rounded-3xl border border-white/10 bg-slate-900/80 p-4">
              <p className="text-xs uppercase tracking-[0.35em] text-slate-500">Description</p>
              <p className="mt-2 text-sm leading-7 text-slate-300">
                {selectedAlert.description || "No description available."}
              </p>
            </div>

            {selectedAlert.image_url ? (
              <div className="rounded-3xl border border-white/10 bg-slate-900/80 p-4">
                <p className="text-xs uppercase tracking-[0.35em] text-slate-500">Evidence</p>
                <img src={selectedAlert.image_url} alt="Alert evidence" className="mt-3 w-full rounded-3xl object-cover" />
              </div>
            ) : null}
          </div>
        ) : (
          <p className="text-slate-400">No alert selected.</p>
        )}
      </Modal>
    </div>
  );
}
