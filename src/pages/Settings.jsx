import React, { useEffect, useState } from "react";
import { defaultSettings } from "../utils/settingsStorage";
import ConfirmModal from "../components/ConfirmModal";
import { applyTheme } from "../utils/theme";

/*
  Settings page (controlled)
  - Receives `settings` (as initialSettings) and `onSaveSettings` from App.
  - Applies the selected theme immediately on change (preview) and delegates persistence to App via onSaveSettings.
*/

const Settings = ({ settings: initialSettings, onSaveSettings }) => {
  // local form state so users can cancel edits
  const [local, setLocal] = useState(initialSettings || defaultSettings);
  const [saved, setSaved] = useState(false);
  const [showSignOutConfirm, setShowSignOutConfirm] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [pw, setPw] = useState("");
  const [pwConfirm, setPwConfirm] = useState("");
  const [pwMessage, setPwMessage] = useState("");

  // sync when App's settings change (e.g., when user signs out or reset)
  useEffect(() => {
    setLocal(initialSettings || defaultSettings);
  }, [initialSettings]);

  // Preview/apply theme immediately when the user toggles the radio
  useEffect(() => {
    if (local && local.theme) {
      applyTheme(local.theme);
    }
  }, [local.theme]);

  const handleSave = () => {
    const next = { ...defaultSettings, ...local };
    onSaveSettings && onSaveSettings(next);
    setSaved(true);
    setTimeout(() => setSaved(false), 1500);
  };

  const handleSignOut = () => {
    onSaveSettings && onSaveSettings(defaultSettings);
    setTimeout(() => window.location.reload(), 300);
  };

  const handleDeleteAccount = () => {
    try {
      localStorage.clear();
    } catch (e) {}
    setTimeout(() => window.location.reload(), 300);
  };

  const handlePasswordChange = (e) => {
    e.preventDefault();
    setPwMessage("");
    if (!pw || pw.length < 6) {
      setPwMessage("Password must be at least 6 characters");
      return;
    }
    if (pw !== pwConfirm) {
      setPwMessage("Passwords do not match");
      return;
    }
    setPw("");
    setPwConfirm("");
    setPwMessage("Password updated (demo)");
    setTimeout(() => setPwMessage(""), 2000);
  };

  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      <header className="bg-white border-b border-gray-200 px-8 py-4 flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold">Settings</h2>
          <p className="text-sm text-gray-500">
            Manage your account, preferences and appearance
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={handleSave}
            className="px-4 py-2 bg-blue-600 text-white rounded-md"
          >
            Save settings
          </button>
          {saved && <span className="text-sm text-green-600">Saved</span>}
        </div>
      </header>

      <main className="p-8 overflow-auto">
        <div className="max-w-4xl mx-auto space-y-6">
          {/* Profile */}
          <section className="bg-white rounded-xl p-6 border">
            <h3 className="text-lg font-semibold mb-3">Profile</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <label>
                <span className="text-sm text-gray-700">Display name</span>
                <input
                  value={local.displayName}
                  onChange={(e) =>
                    setLocal((s) => ({ ...s, displayName: e.target.value }))
                  }
                  className="mt-1 block w-full rounded-md border-gray-200"
                />
              </label>
              <label>
                <span className="text-sm text-gray-700">Email</span>
                <input
                  value={local.email}
                  onChange={(e) =>
                    setLocal((s) => ({ ...s, email: e.target.value }))
                  }
                  className="mt-1 block w-full rounded-md border-gray-200"
                />
              </label>
            </div>
          </section>

          {/* Appearance */}
          <section className="bg-white rounded-xl p-6 border">
            <h3 className="text-lg font-semibold mb-3">Appearance</h3>

            <div className="flex items-center gap-4">
              <label className="flex items-center gap-3 cursor-pointer">
                <input
                  type="radio"
                  name="theme"
                  checked={local.theme === "light"}
                  onChange={() => setLocal((s) => ({ ...s, theme: "light" }))}
                />
                <span>Light</span>
              </label>

              <label className="flex items-center gap-3 cursor-pointer">
                <input
                  type="radio"
                  name="theme"
                  checked={local.theme === "dark"}
                  onChange={() => setLocal((s) => ({ ...s, theme: "dark" }))}
                />
                <span>Dark</span>
              </label>

              <label className="flex items-center gap-3 cursor-pointer">
                <input
                  type="radio"
                  name="theme"
                  checked={local.theme === "system"}
                  onChange={() => setLocal((s) => ({ ...s, theme: "system" }))}
                />
                <span>System</span>
              </label>
            </div>

            <p className="mt-3 text-sm text-gray-500">
              Switch your theme. The demo persists theme selection to
              localStorage when you click Save.
            </p>
          </section>

          {/* Notifications */}
          <section className="bg-white rounded-xl p-6 border">
            <h3 className="text-lg font-semibold mb-3">Notifications</h3>
            <div className="flex flex-col gap-3">
              <label className="flex items-center justify-between">
                <div>
                  <div className="font-medium">Email notifications</div>
                  <div className="text-sm text-gray-500">
                    Receive updates and reports by email
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={local.notifications?.email}
                  onChange={(e) =>
                    setLocal((s) => ({
                      ...s,
                      notifications: {
                        ...s.notifications,
                        email: e.target.checked,
                      },
                    }))
                  }
                />
              </label>

              <label className="flex items-center justify-between">
                <div>
                  <div className="font-medium">Push notifications</div>
                  <div className="text-sm text-gray-500">
                    Show in-app notifications
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={local.notifications?.push}
                  onChange={(e) =>
                    setLocal((s) => ({
                      ...s,
                      notifications: {
                        ...s.notifications,
                        push: e.target.checked,
                      },
                    }))
                  }
                />
              </label>
            </div>
          </section>

          {/* Security */}
          <section className="bg-white rounded-xl p-6 border">
            <h3 className="text-lg font-semibold mb-3">Security</h3>

            <form
              onSubmit={handlePasswordChange}
              className="grid grid-cols-1 md:grid-cols-2 gap-4"
            >
              <label>
                <span className="text-sm text-gray-700">New password</span>
                <input
                  type="password"
                  value={pw}
                  onChange={(e) => setPw(e.target.value)}
                  className="mt-1 block w-full rounded-md border-gray-200"
                />
              </label>

              <label>
                <span className="text-sm text-gray-700">Confirm password</span>
                <input
                  type="password"
                  value={pwConfirm}
                  onChange={(e) => setPwConfirm(e.target.value)}
                  className="mt-1 block w-full rounded-md border-gray-200"
                />
              </label>

              <div className="md:col-span-2 flex items-center gap-3">
                <button
                  type="submit"
                  className="px-4 py-2 bg-gray-100 rounded-md"
                >
                  Change password
                </button>
                {pwMessage && (
                  <span className="text-sm text-green-600">{pwMessage}</span>
                )}
              </div>
            </form>
          </section>

          {/* Preferences */}
          <section className="bg-white rounded-xl p-6 border">
            <h3 className="text-lg font-semibold mb-3">Preferences</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <label>
                <span className="text-sm text-gray-700">Language</span>
                <select
                  value={local.language}
                  onChange={(e) =>
                    setLocal((s) => ({ ...s, language: e.target.value }))
                  }
                  className="mt-1 block w-full rounded-md border-gray-200"
                >
                  <option value="en">English</option>
                  <option value="es">Español</option>
                  <option value="fr">Français</option>
                </select>
              </label>

              <div>
                <span className="text-sm text-gray-700">Date format</span>
                <div className="mt-1 text-sm text-gray-500">
                  Demo app uses browser locale. Customize formatting in
                  production.
                </div>
              </div>

              <div>
                <span className="text-sm text-gray-700">Timezone</span>
                <div className="mt-1 text-sm text-gray-500">
                  Browser timezone is used in this demo.
                </div>
              </div>
            </div>
          </section>

          {/* Danger / sign out */}
          <section className="bg-white rounded-xl p-6 border">
            <h3 className="text-lg font-semibold mb-3">Danger zone</h3>
            <div className="flex flex-col md:flex-row gap-3">
              <button
                onClick={() => setShowSignOutConfirm(true)}
                className="px-4 py-2 bg-yellow-500 text-white rounded-md"
              >
                Sign out
              </button>
              <button
                onClick={() => setShowDeleteConfirm(true)}
                className="px-4 py-2 bg-red-600 text-white rounded-md"
              >
                Delete account
              </button>
              <button
                onClick={() => {
                  setLocal({ ...defaultSettings });
                  onSaveSettings && onSaveSettings(defaultSettings);
                }}
                className="px-4 py-2 bg-gray-100 rounded-md"
              >
                Reset settings
              </button>
            </div>
            <p className="text-xs text-gray-400 mt-3">
              Sign out will clear demo persisted settings and reload the app.
              Delete account simulates removing all demo data.
            </p>
          </section>
        </div>
      </main>

      {showSignOutConfirm && (
        <ConfirmModal
          title="Sign out"
          description="Are you sure you want to sign out? The demo will clear saved settings and reload."
          confirmLabel="Sign out"
          onConfirm={() => {
            setShowSignOutConfirm(false);
            handleSignOut();
          }}
          onCancel={() => setShowSignOutConfirm(false)}
        />
      )}

      {showDeleteConfirm && (
        <ConfirmModal
          title="Delete account"
          description="This will clear all demo data stored locally (settings, todo list, etc.). This action is not reversible in the demo."
          confirmLabel="Delete account"
          onConfirm={() => {
            setShowDeleteConfirm(false);
            handleDeleteAccount();
          }}
          onCancel={() => setShowDeleteConfirm(false)}
        />
      )}
    </div>
  );
};

export default Settings;
