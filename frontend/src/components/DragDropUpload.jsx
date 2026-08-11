import { useCallback, useRef, useState } from "react";
import { FiUploadCloud, FiTrash2 } from "react-icons/fi";

const allowedTypes = ["image/png", "image/jpeg", "image/jpg"];

export default function DragDropUpload({ label, file, preview, onFileChange, onRemove }) {
  const [dragActive, setDragActive] = useState(false);
  const inputRef = useRef(null);

  const handleFiles = useCallback(
    (files) => {
      const picked = files?.[0];
      if (!picked || !allowedTypes.includes(picked.type)) return;
      onFileChange(picked);
    },
    [onFileChange]
  );

  const handleDrop = (event) => {
    event.preventDefault();
    setDragActive(false);
    handleFiles(event.dataTransfer.files);
  };

  const handleChange = (event) => handleFiles(event.target.files);

  return (
    <div className="rounded-[28px] border border-white/10 bg-slate-950/80 p-5 shadow-glow transition hover:border-emerald-400/30">
      <div className="flex items-center justify-between gap-2">
        <div>
          <p className="text-sm uppercase tracking-[0.35em] text-emerald-400">{label}</p>
          <p className="mt-2 text-sm text-slate-400">PNG, JPG, JPEG. Drag & drop or click to choose.</p>
        </div>
        {file && (
          <button
            type="button"
            onClick={onRemove}
            className="inline-flex items-center gap-2 rounded-3xl bg-slate-900/70 px-4 py-2 text-sm text-slate-200 hover:bg-white/5 transition"
          >
            <FiTrash2 size={16} /> Remove
          </button>
        )}
      </div>

      <label
        onDragOver={(e) => {
          e.preventDefault();
          setDragActive(true);
        }}
        onDragLeave={(e) => {
          e.preventDefault();
          setDragActive(false);
        }}
        onDrop={handleDrop}
        className={`mt-4 flex min-h-[220px] flex-col items-center justify-center rounded-[24px] border-2 border-dashed p-6 text-center transition ${
          dragActive ? "border-emerald-400/60 bg-emerald-500/5" : "border-slate-800 bg-slate-900/50"
        }`}
      >
        <div className="pointer-events-none">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-500/10 text-emerald-300">
            <FiUploadCloud size={28} />
          </div>
          <p className="mt-4 text-lg font-semibold text-white">{file ? file.name : "Drag & drop your file"}</p>
          <p className="mt-2 text-sm text-slate-400">{file ? "Drop another file to replace it." : "Drop file here or browse to upload."}</p>
        </div>
        <input ref={inputRef} type="file" accept="image/png,image/jpeg,image/jpg" className="sr-only" onChange={handleChange} />
      </label>
    </div>
  );
}
