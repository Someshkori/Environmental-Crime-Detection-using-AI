import PropTypes from "prop-types";

const typeStyles = {
  success: "bg-emerald-500/95 text-white",
  error: "bg-rose-500/95 text-white",
  info: "bg-sky-500/95 text-white",
  warning: "bg-amber-500/95 text-slate-950",
};

export default function Toast({ message, type }) {
  if (!message) return null;

  return (
    <div className="pointer-events-none fixed right-4 top-4 z-50 flex min-w-[280px] items-center rounded-3xl px-5 py-4 shadow-2xl shadow-slate-950/25 transition-all duration-300">
      <div className={`rounded-3xl px-4 py-3 ${typeStyles[type] || typeStyles.info}`}>
        <p className="text-sm font-semibold">{message}</p>
      </div>
    </div>
  );
}

Toast.propTypes = {
  message: PropTypes.string,
  type: PropTypes.oneOf(["success", "error", "warning", "info"]),
};
