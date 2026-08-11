import PropTypes from "prop-types";
import { FiSearch } from "react-icons/fi";

export default function SearchBar({ value, onChange, placeholder }) {
  return (
    <label className="group relative block rounded-3xl border border-white/10 bg-slate-900/80 px-4 py-3 transition hover:border-emerald-400/25">
      <FiSearch className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
      <input
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full bg-transparent pl-11 text-sm text-slate-100 outline-none placeholder:text-slate-500"
      />
    </label>
  );
}

SearchBar.propTypes = {
  value: PropTypes.string.isRequired,
  onChange: PropTypes.func.isRequired,
  placeholder: PropTypes.string,
};

SearchBar.defaultProps = {
  placeholder: "Search",
};
