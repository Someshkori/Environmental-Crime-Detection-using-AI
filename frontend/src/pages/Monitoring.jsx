import { useState } from "react";
import { motion } from "framer-motion";
import {
  FiUploadCloud,
  FiImage,
  FiAlertTriangle,
  FiCheckCircle,
  FiRefreshCcw,
  FiActivity,
} from "react-icons/fi";
import api from "../services/api";

export default function Monitoring() {
  const [beforeFile, setBeforeFile] = useState(null);
  const [afterFile, setAfterFile] = useState(null);

  const [beforePreview, setBeforePreview] = useState(null);
  const [afterPreview, setAfterPreview] = useState(null);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState(null);

  const handleFileChange = (file, type) => {
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setError("Please select a valid image file.");
      return;
    }

    setError("");

    const preview = URL.createObjectURL(file);

    if (type === "before") {
      setBeforeFile(file);
      setBeforePreview(preview);
    } else {
      setAfterFile(file);
      setAfterPreview(preview);
    }

    setResult(null);
  };

  const handleAnalyze = async () => {
    if (!beforeFile || !afterFile) {
      setError("Please upload both Before and After satellite images.");
      return;
    }

    setError("");
    setResult(null);
    setLoading(true);

    try {
      const formData = new FormData();

      formData.append("before_image", beforeFile);
      formData.append("after_image", afterFile);

      const response = await api.post(
        "/monitoring/analyze",
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        }
      );

      console.log("MONITORING RESULT:", response.data);

      setResult(response.data);
    } catch (err) {
      console.error("MONITORING ERROR:", err);

      if (err.response) {
        setError(
          err.response.data?.detail ||
            "Environmental analysis failed."
        );
      } else if (err.request) {
        setError(
          "Cannot connect to the backend. Make sure FastAPI is running."
        );
      } else {
        setError(
          err.message ||
            "Something went wrong during analysis."
        );
      }
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    if (beforePreview) {
      URL.revokeObjectURL(beforePreview);
    }

    if (afterPreview) {
      URL.revokeObjectURL(afterPreview);
    }

    setBeforeFile(null);
    setAfterFile(null);

    setBeforePreview(null);
    setAfterPreview(null);

    setResult(null);
    setError("");
  };

  const detection = result?.detection_result;
  const alert = result?.alert;

  return (
    <div className="space-y-8">

      {/* =========================
          PAGE HEADER
      ========================== */}

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="rounded-[32px] border border-white/10 bg-slate-950/80 p-8 shadow-glow"
      >
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">

          <div>
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-500/10 text-emerald-400">
                <FiActivity size={24} />
              </div>

              <div>
                <p className="text-sm uppercase tracking-[0.35em] text-emerald-400">
                  Environmental Monitoring
                </p>

                <h1 className="mt-1 text-3xl font-semibold text-white">
                  Satellite Change Detection
                </h1>
              </div>
            </div>

            <p className="mt-5 max-w-3xl text-slate-400">
              Upload two satellite images of the same area from
              different dates. The AI system will compare them and
              detect possible environmental changes or crimes.
            </p>
          </div>

          <div className="flex gap-3">

            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center justify-center gap-2 rounded-3xl border border-white/10 bg-slate-900 px-5 py-3 text-sm font-semibold text-slate-300 transition hover:bg-slate-800"
            >
              <FiRefreshCcw />

              Reset
            </button>

            <button
              type="button"
              onClick={handleAnalyze}
              disabled={loading || !beforeFile || !afterFile}
              className="inline-flex items-center justify-center gap-2 rounded-3xl bg-gradient-to-r from-emerald-500 to-emerald-600 px-6 py-3 text-sm font-semibold text-slate-950 shadow-glow transition hover:from-emerald-400 hover:to-emerald-500 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <FiActivity />

              {loading
                ? "Analyzing..."
                : "Analyze Change"}
            </button>

          </div>
        </div>
      </motion.div>


      {/* =========================
          ERROR
      ========================== */}

      {error && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-2xl border border-rose-500/20 bg-rose-500/10 p-4"
        >
          <div className="flex items-center gap-3">
            <FiAlertTriangle className="text-rose-400" />

            <p className="text-sm text-rose-300">
              {error}
            </p>
          </div>
        </motion.div>
      )}


      {/* =========================
          IMAGE UPLOADS
      ========================== */}

      <div className="grid gap-6 lg:grid-cols-2">

        {/* BEFORE IMAGE */}

        <UploadCard
          title="Before Image"
          description="Earlier satellite image"
          file={beforeFile}
          preview={beforePreview}
          onChange={(file) =>
            handleFileChange(file, "before")
          }
        />

        {/* AFTER IMAGE */}

        <UploadCard
          title="After Image"
          description="Latest satellite image"
          file={afterFile}
          preview={afterPreview}
          onChange={(file) =>
            handleFileChange(file, "after")
          }
        />

      </div>


      {/* =========================
          LOADING
      ========================== */}

      {loading && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="rounded-[28px] border border-emerald-500/20 bg-emerald-500/5 p-6"
        >
          <div className="flex items-center gap-4">

            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-emerald-500/10">
              <FiActivity
                size={22}
                className="animate-pulse text-emerald-400"
              />
            </div>

            <div>
              <p className="font-semibold text-white">
                AI analysis in progress
              </p>

              <p className="text-sm text-slate-400">
                Comparing satellite images and detecting
                environmental changes...
              </p>
            </div>

          </div>

          <div className="mt-5 h-2 overflow-hidden rounded-full bg-slate-800">
            <div className="h-full w-2/3 animate-pulse rounded-full bg-emerald-500" />
          </div>
        </motion.div>
      )}


      {/* =========================
          RESULTS
      ========================== */}

      {result && detection && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-6"
        >

          {/* RESULT HEADER */}

          <div className="rounded-[32px] border border-white/10 bg-slate-950/80 p-7 shadow-glow">

            <div className="flex items-center gap-3">

              {detection.crime_type ===
              "No Significant Change" ? (
                <FiCheckCircle
                  size={28}
                  className="text-emerald-400"
                />
              ) : (
                <FiAlertTriangle
                  size={28}
                  className="text-rose-400"
                />
              )}

              <div>
                <p className="text-sm uppercase tracking-[0.3em] text-emerald-400">
                  AI Detection Result
                </p>

                <h2 className="mt-1 text-2xl font-semibold text-white">
                  {detection.crime_type ||
                    "Unknown"}
                </h2>
              </div>

            </div>

            {result.message && (
              <p className="mt-4 text-sm text-slate-400">
                {result.message}
              </p>
            )}

          </div>


          {/* RESULT CARDS */}

          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">

            <ResultCard
              title="Crime Type"
              value={
                detection.crime_type ||
                "Unknown"
              }
            />

            <ResultCard
              title="Confidence"
              value={`${detection.confidence ?? "--"}%`}
            />

            <ResultCard
              title="Change"
              value={`${detection.change_percentage ?? "--"}%`}
            />

            <ResultCard
              title="Severity"
              value={
                detection.severity ||
                "Unknown"
              }
            />

            <ResultCard
              title="Changed Pixels"
              value={
                detection.changed_pixels ??
                "--"
              }
            />

            <ResultCard
              title="Total Pixels"
              value={
                detection.total_pixels ??
                "--"
              }
            />

          </div>


          {/* ALERT */}

          {alert && (
            <div className="rounded-[28px] border border-rose-500/20 bg-rose-500/5 p-7">

              <div className="flex items-center gap-3">

                <FiAlertTriangle
                  size={24}
                  className="text-rose-400"
                />

                <div>
                  <p className="text-sm uppercase tracking-[0.3em] text-rose-400">
                    Environmental Alert
                  </p>

                  <h3 className="mt-1 text-xl font-semibold text-white">
                    {alert.title ||
                      "Environmental Change Detected"}
                  </h3>
                </div>

              </div>

              <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">

                <ResultCard
                  title="Status"
                  value={
                    alert.status ||
                    "Unknown"
                  }
                />

                <ResultCard
                  title="Severity"
                  value={
                    alert.severity ||
                    "Unknown"
                  }
                />

                <ResultCard
                  title="District"
                  value={
                    alert.district ||
                    "Unknown"
                  }
                />

                <ResultCard
                  title="Crime Type"
                  value={
                    alert.crime_type ||
                    "Unknown"
                  }
                />

              </div>

              {alert.description && (
                <div className="mt-5 rounded-2xl bg-slate-950/60 p-4">
                  <p className="text-sm text-slate-400">
                    {alert.description}
                  </p>
                </div>
              )}

            </div>
          )}

        </motion.div>
      )}

    </div>
  );
}


/* =====================================================
   UPLOAD CARD
===================================================== */

function UploadCard({
  title,
  description,
  file,
  preview,
  onChange,
}) {
  return (
    <div className="rounded-[32px] border border-white/10 bg-slate-950/80 p-6 shadow-glow">

      <div className="mb-5">
        <p className="text-sm uppercase tracking-[0.3em] text-emerald-400">
          {title}
        </p>

        <p className="mt-1 text-sm text-slate-400">
          {description}
        </p>
      </div>

      <label className="block cursor-pointer">

        <input
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(event) =>
            onChange(event.target.files?.[0])
          }
        />

        {preview ? (
          <div className="overflow-hidden rounded-[24px] border border-white/10 bg-slate-900">

            <img
              src={preview}
              alt={`${title} preview`}
              className="h-[320px] w-full object-cover"
            />

            <div className="border-t border-white/10 p-4">
              <p className="truncate text-sm font-medium text-white">
                {file?.name}
              </p>

              <p className="mt-1 text-xs text-slate-500">
                Click to replace image
              </p>
            </div>

          </div>
        ) : (
          <div className="flex h-[360px] flex-col items-center justify-center rounded-[24px] border border-dashed border-white/15 bg-slate-900/60 transition hover:border-emerald-400/40 hover:bg-slate-900">

            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-500/10 text-emerald-400">
              <FiUploadCloud size={30} />
            </div>

            <p className="mt-5 text-lg font-semibold text-white">
              Upload Satellite Image
            </p>

            <p className="mt-2 text-center text-sm text-slate-500">
              PNG, JPG, JPEG or other supported image
            </p>

            <span className="mt-5 inline-flex items-center gap-2 rounded-2xl bg-white/5 px-4 py-2 text-sm text-slate-300">
              <FiImage />
              Choose Image
            </span>

          </div>
        )}

      </label>

    </div>
  );
}


/* =====================================================
   RESULT CARD
===================================================== */

function ResultCard({ title, value }) {
  return (
    <div className="rounded-[24px] border border-white/10 bg-slate-900/70 p-5">

      <p className="text-xs uppercase tracking-[0.2em] text-slate-500">
        {title}
      </p>

      <p className="mt-3 break-words text-xl font-semibold text-white">
        {value}
      </p>

    </div>
  );
}