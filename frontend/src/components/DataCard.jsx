import PropTypes from "prop-types";

export default function DataCard({ title, value, description, accent }) {
  return (
    <div className="rounded-[28px] border border-white/10 bg-slate-950/80 p-6 shadow-glow backdrop-blur-xl">
      <p className="text-sm font-medium uppercase tracking-[0.35em] text-slate-400">{title}</p>
      <p className={`mt-4 text-3xl font-semibold ${accent || "text-white"}`}>{value}</p>
      {description ? <p className="mt-3 text-sm text-slate-400">{description}</p> : null}
    </div>
  );
}

DataCard.propTypes = {
  title: PropTypes.string.isRequired,
  value: PropTypes.string.isRequired,
  description: PropTypes.string,
  accent: PropTypes.string,
};

DataCard.defaultProps = {
  description: "",
  accent: "text-white",
};
