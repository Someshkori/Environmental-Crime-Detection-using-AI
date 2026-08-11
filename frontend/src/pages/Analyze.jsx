import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { FiArrowRight, FiRefreshCcw } from "react-icons/fi";

import api from "../services/api";
import PageHeader from "../components/PageHeader";
import DragDropUpload from "../components/DragDropUpload";
import LoadingSpinner from "../components/LoadingSpinner";
import ProgressBar from "../components/ProgressBar";
import AnalysisResultCard from "../components/AnalysisResultCard";

const getTone = (severity) => {
  if (!severity) return "normal";

  const normalized = String(severity).toLowerCase();

  if (normalized === "high" || normalized === "critical") {
    return "critical";
  }

  if (normalized === "medium") {
    return "medium";
  }

  return "normal";
};

export default function Analyze() {
  const [beforeFile, setBeforeFile] = useState(null);
  const [afterFile, setAfterFile] = useState(null);

  const [previewBefore, setPreviewBefore] = useState(null);
  const [previewAfter, setPreviewAfter] = useState(null);

  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState(0);

  const [error, setError] = useState("");
  const [result, setResult] = useState(null);

  const canAnalyze =
    Boolean(beforeFile && afterFile) && !loading;

  /*
   * Convert API result into cards
   */
  const resultCards = useMemo(() => {
    if (!result) {
      return [];
    }

    const detection = result?.detection_result || {};
    const alert = result?.alert || {};

    return [
      {
        title: "Crime Type",
        value: detection?.crime_type || "Unknown",
        helper: "Detected category",
        tone: getTone(detection?.severity),
      },

      {
        title: "Confidence",
        value:
          detection?.confidence !== undefined &&
          detection?.confidence !== null
            ? `${detection.confidence}%`
            : "--",
        helper: "Prediction certainty",
        tone: "normal",
      },

      {
        title: "Change Percentage",
        value:
          detection?.change_percentage !== undefined &&
          detection?.change_percentage !== null
            ? `${detection.change_percentage}%`
            : "--",
        helper: "Image change ratio",
        tone: "normal",
      },

      {
        title: "Changed Pixels",
        value: detection?.changed_pixels ?? "--",
        helper: "Detected change count",
        tone: "normal",
      },

      {
        title: "Total Pixels",
        value: detection?.total_pixels ?? "--",
        helper: "Image resolution area",
        tone: "normal",
      },

      {
        title: "Severity",
        value: detection?.severity || "Unknown",
        helper: "Threat level",
        tone: getTone(detection?.severity),
      },

      {
        title: "Alert Status",
        value: alert?.status || "N/A",
        helper: "Current alert state",
        tone: getTone(detection?.severity),
      },

      {
        title: "Detection Time",
        value: result?.detection_time || "--",
        helper: "Analysis timestamp",
        tone: "normal",
      },
    ];
  }, [result]);

  /*
   * Handle file selection
   */
  const handleFileChange = (setter, previewSetter) => (file) => {
    setter(file);

    if (file) {
      previewSetter(URL.createObjectURL(file));
    } else {
      previewSetter(null);
    }
  };

  /*
   * Clear everything
   */
  const handleClear = () => {
    setBeforeFile(null);
    setAfterFile(null);

    setPreviewBefore(null);
    setPreviewAfter(null);

    setResult(null);
    setError("");
    setProgress(0);
  };

  /*
   * Analyze images
   */
  const handleAnalyze = async () => {
    if (!beforeFile || !afterFile) {
      setError(
        "Please upload both before and after images."
      );
      return;
    }

    setError("");
    setLoading(true);
    setResult(null);
    setProgress(10);

    try {
      const formData = new FormData();

      formData.append(
        "before_image",
        beforeFile
      );

      formData.append(
        "after_image",
        afterFile
      );

      const response = await api.post(
        "/monitoring/analyze",
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },

          onUploadProgress: (event) => {
            if (!event.total) {
              return;
            }

            const percentage = Math.round(
              (event.loaded / event.total) * 100
            );

            setProgress(
              Math.min(
                100,
                10 + Math.round(percentage * 0.8)
              )
            );
          },
        }
      );

      setProgress(100);

      setResult(response.data);
    } catch (err) {
      console.error("Analysis error:", err);

      const message =
        err?.response?.data?.detail ||
        err?.response?.data?.message ||
        "Analysis failed. Please try again.";

      setError(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8">

      {/* =====================================================
          PAGE HEADER
      ====================================================== */}

      <motion.div
        initial={{
          opacity: 0,
          y: 24,
        }}
        animate={{
          opacity: 1,
          y: 0,
        }}
        transition={{
          duration: 0.5,
        }}
      >
        <PageHeader
          title="Analyze"
          subtitle="AI Image Analysis"
          description="Upload before and after satellite images to detect unauthorized environmental change using AI-powered analysis."
          actions={
            <>
              {/* Analyze Button */}
              <button
                type="button"
                onClick={handleAnalyze}
                disabled={!canAnalyze}
                className="inline-flex items-center justify-center rounded-3xl bg-gradient-to-r from-emerald-500 to-emerald-600 px-6 py-3 text-sm font-semibold text-slate-950 shadow-glow transition hover:from-emerald-400 hover:to-emerald-500 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Analyze

                <FiArrowRight className="ml-2" />
              </button>

              {/* Reset Button */}
              <button
                type="button"
                onClick={handleClear}
                className="inline-flex items-center justify-center rounded-3xl border border-white/10 bg-slate-900/80 px-6 py-3 text-sm font-semibold text-slate-200 transition hover:bg-white/5"
              >
                <FiRefreshCcw className="mr-2" />

                Reset
              </button>
            </>
          }
        />
      </motion.div>

      {/* =====================================================
          ERROR MESSAGE
      ====================================================== */}

      {error && (
        <motion.div
          initial={{
            opacity: 0,
            y: -10,
          }}
          animate={{
            opacity: 1,
            y: 0,
          }}
          className="rounded-2xl border border-rose-500/20 bg-rose-500/10 px-5 py-4"
        >
          <p className="text-sm font-medium text-rose-400">
            {error}
          </p>
        </motion.div>
      )}

      {/* =====================================================
          LOADING / PROGRESS
      ====================================================== */}

      {loading && (
        <motion.div
          initial={{
            opacity: 0,
            y: 20,
          }}
          animate={{
            opacity: 1,
            y: 0,
          }}
          className="mt-6 space-y-4 rounded-[28px] border border-white/10 bg-slate-900/80 p-6"
        >
          <div className="flex items-center gap-4">

            <LoadingSpinner />

            <div>
              <p className="text-sm font-semibold text-white">
                Analyzing satellite imagery...
              </p>

              <p className="text-sm text-slate-400">
                Please wait while the AI model processes both uploads.
              </p>
            </div>

          </div>

          <ProgressBar progress={progress} />
        </motion.div>
      )}

      {/* =====================================================
          IMAGE UPLOAD
      ====================================================== */}

      <motion.div
        initial={{
          opacity: 0,
          y: 24,
        }}
        animate={{
          opacity: 1,
          y: 0,
        }}
        transition={{
          duration: 0.5,
          delay: 0.1,
        }}
        className="grid gap-6 xl:grid-cols-2"
      >

        {/* BEFORE IMAGE */}

        <DragDropUpload
          label="Upload Before Image"
          file={beforeFile}
          preview={previewBefore}
          onFileChange={handleFileChange(
            setBeforeFile,
            setPreviewBefore
          )}
          onRemove={() => {
            setBeforeFile(null);
            setPreviewBefore(null);
          }}
        />

        {/* AFTER IMAGE */}

        <DragDropUpload
          label="Upload After Image"
          file={afterFile}
          preview={previewAfter}
          onFileChange={handleFileChange(
            setAfterFile,
            setPreviewAfter
          )}
          onRemove={() => {
            setAfterFile(null);
            setPreviewAfter(null);
          }}
        />

      </motion.div>

      {/* =====================================================
          IMAGE PREVIEW
      ====================================================== */}

      {(previewBefore || previewAfter) && (
        <motion.div
          initial={{
            opacity: 0,
            y: 24,
          }}
          animate={{
            opacity: 1,
            y: 0,
          }}
          transition={{
            duration: 0.5,
          }}
          className="grid gap-6 lg:grid-cols-2"
        >

          {/* BEFORE PREVIEW */}

          <div className="rounded-[28px] border border-white/10 bg-slate-950/80 p-4 shadow-glow">

            <p className="text-sm uppercase tracking-[0.35em] text-emerald-400">
              Before Image
            </p>

            <div className="mt-4 h-[320px] overflow-hidden rounded-[24px] bg-slate-900/80">

              {previewBefore ? (
                <img
                  src={previewBefore}
                  alt="Before satellite preview"
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full items-center justify-center text-slate-500">
                  No image selected
                </div>
              )}

            </div>

          </div>

          {/* AFTER PREVIEW */}

          <div className="rounded-[28px] border border-white/10 bg-slate-950/80 p-4 shadow-glow">

            <p className="text-sm uppercase tracking-[0.35em] text-emerald-400">
              After Image
            </p>

            <div className="mt-4 h-[320px] overflow-hidden rounded-[24px] bg-slate-900/80">

              {previewAfter ? (
                <img
                  src={previewAfter}
                  alt="After satellite preview"
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full items-center justify-center text-slate-500">
                  No image selected
                </div>
              )}

            </div>

          </div>

        </motion.div>
      )}

      {/* =====================================================
          ANALYSIS RESULTS
      ====================================================== */}

      {result && (
        <motion.div
          initial={{
            opacity: 0,
            y: 24,
          }}
          animate={{
            opacity: 1,
            y: 0,
          }}
          transition={{
            duration: 0.5,
          }}
          className="space-y-6"
        >

          {/* RESULT HEADER */}

          <div className="rounded-[32px] border border-white/10 bg-slate-950/80 p-6 shadow-glow backdrop-blur-xl">

            <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">

              <div>

                <p className="text-sm uppercase tracking-[0.35em] text-emerald-400">
                  Analysis Results
                </p>

                <h2 className="mt-2 text-3xl font-semibold text-white">
                  Detection Summary
                </h2>

              </div>

              <p className="text-sm text-slate-400">
                Updated at{" "}
                {result?.detection_time || "--"}
              </p>

            </div>

          </div>

          {/* FIRST 4 RESULT CARDS */}

          <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">

            {resultCards
              .slice(0, 4)
              .map((card) => (
                <AnalysisResultCard
                  key={card.title}
                  {...card}
                />
              ))}

          </div>

          {/* REMAINING RESULT CARDS */}

          <div className="grid gap-6 md:grid-cols-2">

            {resultCards
              .slice(4)
              .map((card) => (
                <AnalysisResultCard
                  key={card.title}
                  {...card}
                />
              ))}

          </div>

        </motion.div>
      )}

    </div>
  );
}