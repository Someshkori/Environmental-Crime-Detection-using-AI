import PropTypes from "prop-types";

const statusStyles = {
  open: "bg-emerald-500/10 text-emerald-300",
  in_progress: "bg-sky-500/10 text-sky-300",
  resolved: "bg-slate-500/10 text-slate-300",
  active: "bg-emerald-500/10 text-emerald-300",
  unknown: "bg-slate-500/10 text-slate-300",
};

export default function StatusBadge({ status }) {
  const normalized = status?.toLowerCase().replace(/\s+/g, "_") || "unknown";
  return (
    <span className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${statusStyles[normalized] || statusStyles.unknown}`}>
      {status?.replace(/_/g, " ") || "Unknown"}
    </span>
  );
}

StatusBadge.propTypes = {
  status: PropTypes.string,
};
