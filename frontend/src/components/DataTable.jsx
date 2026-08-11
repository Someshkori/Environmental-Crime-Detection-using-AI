import { FiChevronDown } from "react-icons/fi";

export default function DataTable({ headers, rows, onRowClick }) {
  return (
    <div className="overflow-x-auto">
      <table className="min-w-full border-separate border-spacing-y-3 text-left text-sm text-slate-300">
        <thead>
          <tr>
            {headers.map((header) => (
              <th key={header.key} className="px-4 py-3 text-slate-500">
                {header.onSort ? (
                  <button
                    type="button"
                    onClick={() => header.onSort(header.key)}
                    className="inline-flex items-center gap-2 text-left text-slate-500 transition hover:text-white"
                  >
                    {header.label}
                    <FiChevronDown
                      className={`h-4 w-4 transition ${header.sortDirection === "asc" ? "rotate-180" : ""}`}
                    />
                  </button>
                ) : (
                  header.label
                )}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr
              key={row.key}
              className="rounded-3xl border border-white/5 bg-slate-900/80 shadow-sm transition hover:bg-slate-900/90 cursor-pointer"
              onClick={() => onRowClick(row.item)}
            >
              {row.cells.map((cell, index) => (
                <td key={index} className="px-4 py-4 align-top">
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
