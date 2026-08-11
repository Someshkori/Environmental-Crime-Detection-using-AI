import PropTypes from "prop-types";

const severityStyles = {
  low: "bg-emerald-500/10 text-emerald-300",
  medium: "bg-amber-500/10 text-amber-300",
  high: "bg-orange-500/10 text-orange-300",
  critical: "bg-rose-500/10 text-rose-300",
  unknown: "bg-slate-500/10 text-slate-300",
};

export default function SeverityBadge({ severity }) {
  const normalized = severity?.toLowerCase() || "unknown";
  return (
    <span className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${severityStyles[normalized] || severityStyles.unknown}`}>
      {severity?.replace(/_/g, " ") || "Unknown"}
    </span>
  );
}

SeverityBadge.propTypes = {
  severity: PropTypes.string,
};
