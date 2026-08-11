import { useState } from "react";
import { motion } from "framer-motion";
import { FiLock, FiMail, FiArrowRight } from "react-icons/fi";
import { useNavigate } from "react-router-dom";
import api from "../services/api";

export default function Login() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (event) => {
    event.preventDefault();

    setError("");

    if (!email.trim() || !password) {
      setError("Please enter your email and password.");
      return;
    }

    setLoading(true);

    try {
      /*
       * IMPORTANT:
       * FastAPI OAuth2PasswordRequestForm expects
       * application/x-www-form-urlencoded data.
       *
       * Do NOT send JSON here.
       */
      const formData = new URLSearchParams();

      formData.append("username", email.trim());
      formData.append("password", password);

      const response = await api.post("/login", formData, {
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
        },
      });

      console.log("LOGIN RESPONSE:", response.data);

      const { access_token, token_type } = response.data;

      if (!access_token) {
        throw new Error("No access token received from server.");
      }

      // Save JWT
      localStorage.setItem("access_token", access_token);
      localStorage.setItem("token_type", token_type || "bearer");

      // Optional: store logged-in email
      localStorage.setItem("user_email", email.trim());

      // Redirect to dashboard
      navigate("/dashboard");
    } catch (err) {
      console.error("LOGIN ERROR:", err);

      if (err.response) {
        console.error("STATUS:", err.response.status);
        console.error("DATA:", err.response.data);

        if (err.response.status === 401) {
          setError("Invalid email or password.");
        } else if (err.response.status === 422) {
          setError("Invalid login request format.");
        } else if (err.response.status >= 500) {
          setError("Server error. Please try again.");
        } else {
          setError(
            err.response.data?.detail ||
              "Unable to login. Please try again."
          );
        }
      } else if (err.request) {
        setError(
          "Cannot connect to the backend. Make sure the FastAPI server is running."
        );
      } else {
        setError(err.message || "Unable to login.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      <div className="relative min-h-screen overflow-hidden">
        {/* Background */}
        <div className="absolute inset-0">
          <div className="absolute inset-0 bg-[url('/environment-bg.jpg')] bg-cover bg-center opacity-50" />
          <div className="absolute inset-0 bg-slate-950/70" />
        </div>

        {/* Main container */}
        <div className="relative z-10 flex min-h-screen items-center justify-center p-6">
          <div className="grid w-full max-w-6xl overflow-hidden rounded-[40px] border border-white/10 bg-slate-950/90 shadow-2xl lg:grid-cols-2">

            {/* LEFT SIDE */}
            <div className="p-10 lg:p-14">
              
              {/* Logo / Header */}
              <div className="mb-14 inline-flex items-center gap-4 rounded-[28px] bg-emerald-950/80 px-5 py-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-500/20 text-lg text-emerald-300">
                  E
                </div>

                <div>
                  <p className="text-sm font-medium uppercase tracking-[0.35em] text-emerald-300">
                    Environmental Crime Detection
                  </p>

                  <p className="text-sm text-slate-300">
                    Secure Operations Login
                  </p>
                </div>
              </div>

              {/* Title */}
              <div className="mb-12">
                <h1 className="text-4xl font-semibold leading-tight lg:text-5xl">
                  Environmental Crime
                  <br />
                  Detection System
                </h1>

                <p className="mt-5 max-w-xl text-lg leading-8 text-slate-400">
                  Access the command center for environmental monitoring,
                  analysis, and incident tracking.
                </p>
              </div>

              {/* Login Form */}
              <form onSubmit={handleSubmit} className="space-y-7">

                {/* Email */}
                <div>
                  <label
                    htmlFor="email"
                    className="mb-3 block text-sm font-medium text-slate-200"
                  >
                    Email or Username
                  </label>

                  <div className="relative">
                    <FiMail className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-500" />

                    <input
                      id="email"
                      type="email"
                      value={email}
                      onChange={(event) => setEmail(event.target.value)}
                      placeholder="Email or username"
                      autoComplete="username"
                      className="w-full rounded-3xl border border-white/10 bg-slate-900/80 py-4 pl-14 pr-5 text-white outline-none transition placeholder:text-slate-500 focus:border-emerald-400/50 focus:ring-2 focus:ring-emerald-500/20"
                      disabled={loading}
                    />
                  </div>
                </div>

                {/* Password */}
                <div>
                  <label
                    htmlFor="password"
                    className="mb-3 block text-sm font-medium text-slate-200"
                  >
                    Password
                  </label>

                  <div className="relative">
                    <FiLock className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-500" />

                    <input
                      id="password"
                      type="password"
                      value={password}
                      onChange={(event) => setPassword(event.target.value)}
                      placeholder="Password"
                      autoComplete="current-password"
                      className="w-full rounded-3xl border border-white/10 bg-slate-900/80 py-4 pl-14 pr-5 text-white outline-none transition placeholder:text-slate-500 focus:border-emerald-400/50 focus:ring-2 focus:ring-emerald-500/20"
                      disabled={loading}
                    />
                  </div>
                </div>

                {/* Error */}
                {error && (
                  <div className="rounded-2xl border border-rose-500/20 bg-rose-500/10 px-4 py-3">
                    <p className="text-sm text-rose-400">
                      {error}
                    </p>
                  </div>
                )}

                {/* Login Button */}
                <motion.button
                  whileHover={!loading ? { scale: 1.01 } : {}}
                  whileTap={!loading ? { scale: 0.99 } : {}}
                  type="submit"
                  disabled={loading}
                  className="flex w-full items-center justify-center rounded-3xl bg-gradient-to-r from-emerald-500 to-emerald-600 px-6 py-4 text-lg font-semibold text-slate-950 shadow-lg transition hover:from-emerald-400 hover:to-emerald-500 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {loading ? (
                    <>
                      <span className="mr-3 h-5 w-5 animate-spin rounded-full border-2 border-slate-950/30 border-t-slate-950" />
                      Logging in...
                    </>
                  ) : (
                    <>
                      Login
                      <FiArrowRight className="ml-2" />
                    </>
                  )}
                </motion.button>

              </form>

              {/* Bottom Links */}
              <div className="mt-8 flex items-center justify-between">
                <button
                  type="button"
                  className="text-sm text-slate-400 transition hover:text-white"
                  onClick={() => {
                    console.log("Forgot password clicked");
                  }}
                >
                  Forgot Password?
                </button>

                <button
                  type="button"
                  className="text-sm text-slate-400 transition hover:text-white"
                  onClick={() => navigate("/register")}
                >
                  Register
                </button>
              </div>
            </div>

            {/* RIGHT SIDE */}
            <div className="hidden items-center justify-center bg-gradient-to-b from-slate-900/80 to-slate-950 p-12 lg:flex">
              <div className="w-full max-w-lg rounded-[32px] border border-white/10 bg-slate-800/60 p-10 shadow-xl backdrop-blur-xl">

                <p className="text-sm uppercase tracking-[0.4em] text-emerald-300">
                  Day 1 Frontend
                </p>

                <h2 className="mt-8 text-4xl font-semibold leading-tight">
                  Secure, fast, and modern environmental monitoring.
                </h2>

                <p className="mt-7 text-lg leading-9 text-slate-400">
                  Use your credentials to unlock the command center and
                  review recent alerts from crime detection analysis.
                </p>

              </div>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
}