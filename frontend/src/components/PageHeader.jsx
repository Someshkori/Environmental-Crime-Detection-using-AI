import PropTypes from "prop-types";

export default function PageHeader({ title, subtitle, description, actions }) {
  return (
    <div className="rounded-[32px] border border-white/10 bg-slate-950/80 p-6 shadow-glow backdrop-blur-xl">
      <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
        <div>
          <p className="text-sm uppercase tracking-[0.35em] text-emerald-400">{title}</p>
          <h1 className="mt-2 text-3xl font-semibold text-white">{subtitle}</h1>
          {description ? <p className="mt-3 max-w-2xl text-slate-400">{description}</p> : null}
        </div>
        {actions ? <div className="flex flex-wrap gap-3">{actions}</div> : null}
      </div>
    </div>
  );
}

PageHeader.propTypes = {
  title: PropTypes.string.isRequired,
  subtitle: PropTypes.string.isRequired,
  description: PropTypes.string,
  actions: PropTypes.node,
};

PageHeader.defaultProps = {
  description: "",
  actions: null,
};
