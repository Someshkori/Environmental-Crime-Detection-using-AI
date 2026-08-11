import { useState } from "react";
import useAuth from "../hooks/useAuth";

export default function Settings() {
  const { logout } = useAuth();
  const [username, setUsername] = useState("operator");
  const [email, setEmail] = useState("operator@example.com");
  const [role] = useState("Administrator");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [darkMode, setDarkMode] = useState(true);
  const [themeColor, setThemeColor] = useState("emerald");
  const [emailAlerts, setEmailAlerts] = useState(true);
  const [smsAlerts, setSmsAlerts] = useState(false);
  const [pushNotifications, setPushNotifications] = useState(true);
  const [saving, setSaving] = useState(false);

  const handleSaveProfile = () => {
    setSaving(true);
    window.setTimeout(() => setSaving(false), 700);
  };

  const handlePasswordUpdate = () => {
    setSaving(true);
    window.setTimeout(() => setSaving(false), 700);
  };

  const themeOptions = [
    { value: "emerald", label: "Emerald" },
    { value: "sky", label: "Sky" },
    { value: "amber", label: "Amber" },
    { value: "rose", label: "Rose" }
  ];

  return (
    <div className="space-y-8 pb-8">
      <div className="rounded-[32px] border border-white/10 bg-slate-950/80 p-6 shadow-glow backdrop-blur-xl">
        <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
          <div>
            <p className="text-sm uppercase tracking-[0.35em] text-emerald-400">Settings</p>
            <h1 className="mt-2 text-3xl font-semibold text-white">Account & Preferences</h1>
            <p className="mt-3 max-w-2xl text-slate-400">
              Manage your profile, security, appearance and notifications in one centralized control panel.
            </p>
          </div>
          <button
            onClick={logout}
            className="inline-flex items-center justify-center rounded-3xl border border-white/10 bg-rose-500/10 px-5 py-3 text-sm font-semibold text-rose-200 transition hover:bg-rose-500/15"
          >
            Logout
          </button>
        </div>
      </div>

      <div className="grid gap-6 xl:grid-cols-[1fr_0.9fr]">
        <div className="space-y-6">
          <section className="rounded-[32px] border border-white/10 bg-slate-950/80 p-6 shadow-glow backdrop-blur-xl">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-sm uppercase tracking-[0.35em] text-slate-500">User Profile</p>
                <h2 className="mt-2 text-xl font-semibold text-white">Account information</h2>
              </div>
              <button
                type="button"
                onClick={handleSaveProfile}
                className="rounded-3xl bg-emerald-500/15 px-4 py-2 text-sm font-semibold text-emerald-300 hover:bg-emerald-500/10 transition"
              >
                {saving ? "Saving..." : "Save Profile"}
              </button>
            </div>

            <div className="mt-6 grid gap-6 sm:grid-cols-2">
              <label className="space-y-2 rounded-3xl border border-white/10 bg-slate-900/80 p-4">
                <span className="text-xs uppercase tracking-[0.35em] text-slate-500">Username</span>
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full rounded-3xl border border-white/10 bg-slate-950/80 px-4 py-3 text-slate-100 outline-none focus:border-emerald-400"
                />
              </label>
              <label className="space-y-2 rounded-3xl border border-white/10 bg-slate-900/80 p-4">
                <span className="text-xs uppercase tracking-[0.35em] text-slate-500">Email</span>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full rounded-3xl border border-white/10 bg-slate-950/80 px-4 py-3 text-slate-100 outline-none focus:border-emerald-400"
                />
              </label>
              <div className="space-y-2 rounded-3xl border border-white/10 bg-slate-900/80 p-4">
                <span className="text-xs uppercase tracking-[0.35em] text-slate-500">Role</span>
                <p className="rounded-3xl bg-slate-950/80 px-4 py-3 text-sm font-medium text-white">{role}</p>
              </div>
            </div>
          </section>

          <section className="rounded-[32px] border border-white/10 bg-slate-950/80 p-6 shadow-glow backdrop-blur-xl">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-sm uppercase tracking-[0.35em] text-slate-500">Security</p>
                <h2 className="mt-2 text-xl font-semibold text-white">Change password</h2>
              </div>
              <button
                type="button"
                onClick={handlePasswordUpdate}
                className="rounded-3xl bg-slate-900/80 px-4 py-2 text-sm font-semibold text-slate-100 hover:bg-slate-800 transition"
              >
                Update Password
              </button>
            </div>

            <div className="mt-6 grid gap-6">
              <label className="space-y-2 rounded-3xl border border-white/10 bg-slate-900/80 p-4">
                <span className="text-xs uppercase tracking-[0.35em] text-slate-500">Current Password</span>
                <input
                  type="password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  className="w-full rounded-3xl border border-white/10 bg-slate-950/80 px-4 py-3 text-slate-100 outline-none focus:border-emerald-400"
                />
              </label>
              <label className="space-y-2 rounded-3xl border border-white/10 bg-slate-900/80 p-4">
                <span className="text-xs uppercase tracking-[0.35em] text-slate-500">New Password</span>
                <input
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="w-full rounded-3xl border border-white/10 bg-slate-950/80 px-4 py-3 text-slate-100 outline-none focus:border-emerald-400"
                />
              </label>
              <label className="space-y-2 rounded-3xl border border-white/10 bg-slate-900/80 p-4">
                <span className="text-xs uppercase tracking-[0.35em] text-slate-500">Confirm Password</span>
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full rounded-3xl border border-white/10 bg-slate-950/80 px-4 py-3 text-slate-100 outline-none focus:border-emerald-400"
                />
              </label>
            </div>
          </section>
        </div>

        <div className="space-y-6">
          <section className="rounded-[32px] border border-white/10 bg-slate-950/80 p-6 shadow-glow backdrop-blur-xl">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-sm uppercase tracking-[0.35em] text-slate-500">Appearance</p>
                <h2 className="mt-2 text-xl font-semibold text-white">Theme settings</h2>
              </div>
              <div className="inline-flex rounded-3xl bg-slate-900/80 px-4 py-2 text-sm text-slate-400">{darkMode ? "Dark mode enabled" : "Light mode"}</div>
            </div>

            <div className="mt-6 space-y-6">
              <div className="flex items-center justify-between rounded-3xl border border-white/10 bg-slate-900/80 p-4">
                <div>
                  <p className="text-sm font-semibold text-white">Dark Mode</p>
                  <p className="text-sm text-slate-400">Enable or disable dark interface styling.</p>
                </div>
                <label className="relative inline-flex cursor-pointer items-center">
                  <input
                    type="checkbox"
                    checked={darkMode}
                    onChange={() => setDarkMode((prev) => !prev)}
                    className="peer sr-only"
                  />
                  <span className="h-6 w-11 rounded-full bg-slate-700 ring-1 ring-white/10 transition peer-checked:bg-emerald-500"></span>
                  <span className="absolute left-1 top-1 h-4 w-4 rounded-full bg-white shadow transition peer-checked:translate-x-5"></span>
                </label>
              </div>

              <label className="space-y-2 rounded-3xl border border-white/10 bg-slate-900/80 p-4">
                <span className="text-xs uppercase tracking-[0.35em] text-slate-500">Theme Color</span>
                <select
                  value={themeColor}
                  onChange={(e) => setThemeColor(e.target.value)}
                  className="w-full rounded-3xl border border-white/10 bg-slate-950/80 px-4 py-3 text-slate-100 outline-none focus:border-emerald-400"
                >
                  {themeOptions.map((option) => (
                    <option key={option.value} value={option.value} className="bg-slate-950 text-white">
                      {option.label}
                    </option>
                  ))}
                </select>
              </label>
            </div>
          </section>

          <section className="rounded-[32px] border border-white/10 bg-slate-950/80 p-6 shadow-glow backdrop-blur-xl">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-sm uppercase tracking-[0.35em] text-slate-500">Notifications</p>
                <h2 className="mt-2 text-xl font-semibold text-white">Alert preferences</h2>
              </div>
              <div className="inline-flex rounded-3xl bg-slate-900/80 px-4 py-2 text-sm text-slate-400">Fully configurable</div>
            </div>

            <div className="mt-6 space-y-4">
              {[
                { label: "Email Alerts", value: emailAlerts, setValue: setEmailAlerts },
                { label: "SMS Alerts", value: smsAlerts, setValue: setSmsAlerts },
                { label: "Push Notifications", value: pushNotifications, setValue: setPushNotifications }
              ].map((item) => (
                <div key={item.label} className="flex items-center justify-between rounded-3xl border border-white/10 bg-slate-900/80 px-4 py-4">
                  <div>
                    <p className="text-sm font-semibold text-white">{item.label}</p>
                    <p className="text-sm text-slate-400">Receive timely updates through {item.label.toLowerCase()}.</p>
                  </div>
                  <label className="relative inline-flex cursor-pointer items-center">
                    <input
                      type="checkbox"
                      checked={item.value}
                      onChange={(e) => item.setValue(e.target.checked)}
                      className="peer sr-only"
                    />
                    <span className="h-6 w-11 rounded-full bg-slate-700 ring-1 ring-white/10 transition peer-checked:bg-emerald-500"></span>
                    <span className="absolute left-1 top-1 h-4 w-4 rounded-full bg-white shadow transition peer-checked:translate-x-5"></span>
                  </label>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
