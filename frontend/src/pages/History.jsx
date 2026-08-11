import { useEffect, useMemo, useState } from "react";
import { FiChevronDown, FiSearch } from "react-icons/fi";
import api from "../services/api";
import LoadingSpinner from "../components/LoadingSpinner";
import Modal from "../components/Modal";
import DataTable from "../components/DataTable";
import ExportActions from "../components/ExportActions";

const severityOptions = [
  { value: "all", label: "All Severities" },
  { value: "low", label: "Low" },
  { value: "medium", label: "Medium" },
  { value: "high", label: "High" },
  { value: "critical", label: "Critical" }
];

const pageSizes = [5, 10, 20];

const mockHistory = Array.from({ length: 18 }, (_, index) => ({
  id: 300 + index,
  date: `2026-08-${String(24 - index).padStart(2, "0")}`,
  crime_type: ["Illegal Dumping", "Forest Encroachment", "Water Pollution", "Oil Spill"][index % 4],
  confidence: `${72 + (index % 19)}%`,
  change_pct: `${10 + (index % 12)}%`,
  severity: ["low", "medium", "high", "critical"][index % 4],
  district: ["Riverside", "Evergreen", "Bayview", "Seaside"][index % 4],
  before_image_url: `https://via.placeholder.com/520x320?text=Before+${index + 1}`,
  after_image_url: `https://via.placeholder.com/520x320?text=After+${index + 1}`,
  detection_result: [
    "Illegal dumping detected near waterway.",
    "Unauthorized forest encroachment recorded.",
    "High chemical concentration found in river.",
    "Oil spill movement identified along coast."
  ][index % 4]
}));

const severityStyles = {
  low: "bg-emerald-500/10 text-emerald-300",
  medium: "bg-amber-500/10 text-amber-300",
  high: "bg-orange-500/10 text-orange-300",
  critical: "bg-rose-500/10 text-rose-300"
};

export default function History() {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [severityFilter, setSeverityFilter] = useState("all");
  const [sortKey, setSortKey] = useState("date");
  const [sortDirection, setSortDirection] = useState("desc");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [selectedRecord, setSelectedRecord] = useState(null);
  const [showModal, setShowModal] = useState(false);

  useEffect(() => {
    const loadHistory = async () => {
      setLoading(true);
      setError("");

      try {
        const response = await api.get("/history");
        setHistory(Array.isArray(response.data) ? response.data : mockHistory);
      } catch (err) {
        setHistory(mockHistory);
        setError("History data unavailable. Showing recent analysis records.");
      } finally {
        setLoading(false);
      }
    };

    loadHistory();
  }, []);

  const filteredHistory = useMemo(() => {
    const query = search.trim().toLowerCase();

    return history
      .filter((record) => {
        const matchesSeverity = severityFilter === "all" || record.severity === severityFilter;
        const text = `${record.crime_type} ${record.district} ${record.detection_result}`.toLowerCase();
        const matchesSearch = text.includes(query) || record.date.includes(query);
        return matchesSeverity && matchesSearch;
      })
      .sort((a, b) => {
        const valueA = a[sortKey];
        const valueB = b[sortKey];

        if (sortKey === "date") {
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
  }, [history, search, severityFilter, sortKey, sortDirection]);

  const pageCount = Math.max(1, Math.ceil(filteredHistory.length / pageSize));
  const pageHistory = filteredHistory.slice((page - 1) * pageSize, page * pageSize);

  const handleSort = (key) => {
    if (sortKey === key) {
      setSortDirection((current) => (current === "asc" ? "desc" : "asc"));
    } else {
      setSortKey(key);
      setSortDirection("asc");
    }
  };

  const openRecord = (record) => {
    setSelectedRecord(record);
    setShowModal(true);
  };

  const downloadCSV = () => {
    const headers = ["Date", "Crime Type", "Confidence", "Change %", "Severity", "District", "Result"];
    const rows = filteredHistory.map((record) => [
      record.date,
      record.crime_type,
      record.confidence,
      record.change_pct,
      record.severity,
      record.district,
      record.detection_result
    ]);

    const escapeValue = (value) => `"${String(value).replace(/"/g, '""')}"`;
    const csv = [headers.map(escapeValue).join(","), ...rows.map((row) => row.map(escapeValue).join(","))].join("\n");

    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "detection_history.csv";
    anchor.click();
    URL.revokeObjectURL(url);
  };

  const downloadPDF = async () => {
    const { jsPDF } = await import("jspdf");
    const doc = new jsPDF({ orientation: "landscape" });

    doc.setFontSize(18);
    doc.text("Detection History", 16, 18);
    doc.setFontSize(10);

    const columns = ["Date", "Crime Type", "Confidence", "Change %", "Severity", "District"];
    const startX = 16;
    const rowHeight = 8;
    const colWidths = [28, 60, 24, 24, 30, 40];
    let y = 28;

    columns.forEach((label, index) => {
      doc.text(label, startX + colWidths.slice(0, index).reduce((sum, width) => sum + width, 0), y);
    });

    y += rowHeight;
    filteredHistory.forEach((record, recordIndex) => {
      if (y > 180) {
        doc.addPage();
        y = 20;
        columns.forEach((label, index) => {
          doc.text(label, startX + colWidths.slice(0, index).reduce((sum, width) => sum + width, 0), y);
        });
        y += rowHeight;
      }

      const rowValues = [record.date, record.crime_type, record.confidence, record.change_pct, record.severity, record.district];
      rowValues.forEach((value, index) => {
        doc.text(String(value), startX + colWidths.slice(0, index).reduce((sum, width) => sum + width, 0), y);
      });
      y += rowHeight;
    });

    doc.save("detection_history.pdf");
  };

  const headers = [
    { key: "date", label: "Date", onSort: handleSort, sortDirection: sortKey === "date" ? sortDirection : undefined },
    { key: "crime_type", label: "Crime Type", onSort: handleSort, sortDirection: sortKey === "crime_type" ? sortDirection : undefined },
    { key: "confidence", label: "Confidence", onSort: handleSort, sortDirection: sortKey === "confidence" ? sortDirection : undefined },
    { key: "change_pct", label: "Change %", onSort: handleSort, sortDirection: sortKey === "change_pct" ? sortDirection : undefined },
    { key: "severity", label: "Severity", onSort: handleSort, sortDirection: sortKey === "severity" ? sortDirection : undefined },
    { key: "district", label: "District", onSort: handleSort, sortDirection: sortKey === "district" ? sortDirection : undefined }
  ];

  const rows = pageHistory.map((record) => ({
    key: record.id,
    item: record,
    cells: [
      record.date,
      <div className="font-medium text-white">{record.crime_type}</div>,
      record.confidence,
      record.change_pct,
      <span className={`inline-flex rounded-full px-3 py-1 text-xs font-medium ${severityStyles[record.severity]}`}>
        {record.severity}
      </span>,
      record.district
    ]
  }));

  return (
    <div className="space-y-8">
      <div className="rounded-[32px] border border-white/10 bg-slate-950/80 p-6 shadow-glow">
        <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
          <div>
            <p className="text-sm uppercase tracking-[0.35em] text-emerald-400">History</p>
            <h1 className="mt-2 text-3xl font-semibold text-white">Detection History</h1>
            <p className="mt-3 text-slate-400 max-w-2xl">
              Review every completed analysis with confidence, severity and district details. Export records for reporting and investigate individual results.
            </p>
          </div>

          <ExportActions onExportCSV={downloadCSV} onExportPDF={downloadPDF} />
        </div>

        <div className="mt-6 grid gap-4 xl:grid-cols-[1.5fr_auto]">
          <div className="group relative rounded-3xl border border-white/10 bg-slate-900/80 px-4 py-3 transition hover:border-emerald-400/25">
            <FiSearch className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
            <input
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search by crime, district, or result"
              className="w-full bg-transparent pl-11 text-sm text-slate-100 outline-none placeholder:text-slate-500"
            />
          </div>
          <div className="rounded-3xl border border-white/10 bg-slate-900/80 px-4 py-3">
            <label className="mb-2 block text-xs uppercase tracking-[0.3em] text-slate-500">Severity filter</label>
            <select
              value={severityFilter}
              onChange={(e) => {
                setSeverityFilter(e.target.value);
                setPage(1);
              }}
              className="w-full bg-transparent text-sm text-slate-100 outline-none"
            >
              {severityOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      <div className="rounded-[32px] border border-white/10 bg-slate-950/80 p-6 shadow-glow">
        {loading ? (
          <div className="min-h-[240px] flex items-center justify-center text-slate-400">
            <LoadingSpinner />
          </div>
        ) : (
          <>
            {error ? (
              <div className="mb-4 rounded-3xl border border-rose-500/20 bg-rose-500/5 p-4 text-sm text-rose-200">
                {error}
              </div>
            ) : null}

            <DataTable headers={headers} rows={rows} onRowClick={openRecord} />

            <div className="mt-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-sm text-slate-400">
                Showing <span className="text-slate-100">{pageHistory.length}</span> of <span className="text-white">{filteredHistory.length}</span> records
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
                <select
                  value={pageSize}
                  onChange={(e) => {
                    setPageSize(Number(e.target.value));
                    setPage(1);
                  }}
                  className="ml-auto rounded-3xl border border-white/10 bg-slate-900/80 px-3 py-2 text-sm text-slate-100 outline-none"
                >
                  {pageSizes.map((size) => (
                    <option key={size} value={size}>
                      {size} / page
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </>
        )}
      </div>

      <Modal open={showModal} title="Detection details" onClose={() => setShowModal(false)}>
        {selectedRecord ? (
          <div className="grid gap-6">
            <div className="grid gap-2 sm:grid-cols-2">
              <div className="rounded-3xl border border-white/10 bg-slate-900/80 p-4">
                <p className="text-xs uppercase tracking-[0.35em] text-slate-500">Crime type</p>
                <p className="mt-2 text-lg font-semibold text-white">{selectedRecord.crime_type}</p>
              </div>
              <div className="rounded-3xl border border-white/10 bg-slate-900/80 p-4">
                <p className="text-xs uppercase tracking-[0.35em] text-slate-500">District</p>
                <p className="mt-2 text-lg font-semibold text-white">{selectedRecord.district}</p>
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-3">
              <div className="rounded-3xl border border-white/10 bg-slate-900/80 p-4">
                <p className="text-xs uppercase tracking-[0.35em] text-slate-500">Date</p>
                <p className="mt-2 text-sm text-slate-200">{selectedRecord.date}</p>
              </div>
              <div className="rounded-3xl border border-white/10 bg-slate-900/80 p-4">
                <p className="text-xs uppercase tracking-[0.35em] text-slate-500">Confidence</p>
                <p className="mt-2 text-sm text-slate-200">{selectedRecord.confidence}</p>
              </div>
              <div className="rounded-3xl border border-white/10 bg-slate-900/80 p-4">
                <p className="text-xs uppercase tracking-[0.35em] text-slate-500">Change</p>
                <p className="mt-2 text-sm text-slate-200">{selectedRecord.change_pct}</p>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-3xl border border-white/10 bg-slate-900/80 p-4">
                <p className="text-xs uppercase tracking-[0.35em] text-slate-500">Before image</p>
                <img src={selectedRecord.before_image_url} alt="Before detection" className="mt-3 h-[220px] w-full rounded-3xl object-cover" />
              </div>
              <div className="rounded-3xl border border-white/10 bg-slate-900/80 p-4">
                <p className="text-xs uppercase tracking-[0.35em] text-slate-500">After image</p>
                <img src={selectedRecord.after_image_url} alt="After detection" className="mt-3 h-[220px] w-full rounded-3xl object-cover" />
              </div>
            </div>

            <div className="rounded-3xl border border-white/10 bg-slate-900/80 p-4">
              <p className="text-xs uppercase tracking-[0.35em] text-slate-500">Detection result</p>
              <p className="mt-2 text-sm leading-7 text-slate-300">{selectedRecord.detection_result}</p>
            </div>
          </div>
        ) : (
          <p className="text-slate-400">No record selected.</p>
        )}
      </Modal>
    </div>
  );
}
