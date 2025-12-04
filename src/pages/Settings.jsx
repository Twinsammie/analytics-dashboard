import React, { useEffect, useState } from "react";

// Mock utilities
const defaultSettings = {
  displayName: "Ayoola",
  email: "ayoola@example.com",
  theme: "light",
  notifications: { email: true, push: true },
  language: "en",
};

const applyTheme = (theme) => {
  if (theme === "dark") {
    document.documentElement.classList.add("dark");
  } else if (theme === "light") {
    document.documentElement.classList.remove("dark");
  } else {
    const prefersDark = window.matchMedia(
      "(prefers-color-scheme: dark)"
    ).matches;
    if (prefersDark) {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  }
};

const ConfirmModal = ({
  title,
  description,
  confirmLabel,
  onConfirm,
  onCancel,
}) => (
  <div
    className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4"
    onClick={onCancel}
  >
    <div
      className="bg-white rounded-lg md:rounded-xl max-w-md w-full p-4 md:p-6"
      onClick={(e) => e.stopPropagation()}
    >
      <h3 className="text-lg md:text-xl font-bold text-gray-900 mb-2 break-words">
        {title}
      </h3>
      <p className="text-sm md:text-base text-gray-600 mb-4 md:mb-6 break-words">
        {description}
      </p>
      <div className="flex flex-col-reverse sm:flex-row gap-2 sm:gap-3 sm:justify-end">
        <button
          onClick={onCancel}
          className="px-4 py-2 text-sm md:text-base bg-gray-100 hover:bg-gray-200 rounded-lg font-medium"
        >
          Cancel
        </button>
        <button
          onClick={onConfirm}
          className="px-4 py-2 text-sm md:text-base bg-red-600 hover:bg-red-700 text-white rounded-lg font-medium"
        >
          {confirmLabel}
        </button>
      </div>
    </div>
  </div>
);

const Settings = ({ settings: initialSettings, onSaveSettings }) => {
  const [local, setLocal] = useState(initialSettings || defaultSettings);
  const [saved, setSaved] = useState(false);
  const [showSignOutConfirm, setShowSignOutConfirm] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [pw, setPw] = useState("");
  const [pwConfirm, setPwConfirm] = useState("");
  const [pwMessage, setPwMessage] = useState("");

  useEffect(() => {
    setLocal(initialSettings || defaultSettings);
  }, [initialSettings]);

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

  const handlePasswordChange = () => {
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
      <header className="bg-white border-b border-gray-200 px-4 md:px-6 lg:px-8 py-3 md:py-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="min-w-0">
            <h2 className="text-lg md:text-xl font-semibold text-gray-900 truncate">
              Settings
            </h2>
            <p className="text-xs md:text-sm text-gray-500 break-words">
              Manage your account, preferences and appearance
            </p>
          </div>
          <div className="flex items-center gap-2 md:gap-3 flex-shrink-0">
            <button
              onClick={handleSave}
              className="px-3 md:px-4 py-2 text-sm md:text-base bg-blue-600 hover:bg-blue-700 text-white rounded-md font-medium whitespace-nowrap"
            >
              Save settings
            </button>
            {saved && (
              <span className="text-xs md:text-sm text-green-600 whitespace-nowrap">
                Saved
              </span>
            )}
          </div>
        </div>
      </header>

      <main className="p-4 md:p-6 lg:p-8 overflow-auto">
        <div className="max-w-4xl mx-auto space-y-4 md:space-y-6">
          {/* Profile */}
          <section className="bg-white rounded-lg md:rounded-xl p-4 md:p-6 border border-gray-200">
            <h3 className="text-base md:text-lg font-semibold mb-3 md:mb-4 truncate">
              Profile
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 md:gap-4">
              <label className="block">
                <span className="text-xs md:text-sm text-gray-700 font-medium">
                  Display name
                </span>
                <input
                  type="text"
                  value={local.displayName || ""}
                  onChange={(e) =>
                    setLocal((s) => ({ ...s, displayName: e.target.value }))
                  }
                  className="mt-1 block w-full px-3 py-2 text-sm md:text-base rounded-md border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </label>
              <label className="block">
                <span className="text-xs md:text-sm text-gray-700 font-medium">
                  Email
                </span>
                <input
                  type="email"
                  value={local.email || ""}
                  onChange={(e) =>
                    setLocal((s) => ({ ...s, email: e.target.value }))
                  }
                  className="mt-1 block w-full px-3 py-2 text-sm md:text-base rounded-md border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </label>
            </div>
          </section>

          {/* Appearance */}
          <section className="bg-white rounded-lg md:rounded-xl p-4 md:p-6 border border-gray-200">
            <h3 className="text-base md:text-lg font-semibold mb-3 md:mb-4 truncate">
              Appearance
            </h3>

            <div className="flex flex-wrap items-center gap-3 md:gap-4">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="radio"
                  name="theme"
                  checked={local.theme === "light"}
                  onChange={() => setLocal((s) => ({ ...s, theme: "light" }))}
                  className="w-4 h-4"
                />
                <span className="text-sm md:text-base">Light</span>
              </label>

              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="radio"
                  name="theme"
                  checked={local.theme === "dark"}
                  onChange={() => setLocal((s) => ({ ...s, theme: "dark" }))}
                  className="w-4 h-4"
                />
                <span className="text-sm md:text-base">Dark</span>
              </label>

              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="radio"
                  name="theme"
                  checked={local.theme === "system"}
                  onChange={() => setLocal((s) => ({ ...s, theme: "system" }))}
                  className="w-4 h-4"
                />
                <span className="text-sm md:text-base">System</span>
              </label>
            </div>

            <p className="mt-3 text-xs md:text-sm text-gray-500 break-words">
              Switch your theme. The demo persists theme selection to
              localStorage when you click Save.
            </p>
          </section>

          {/* Notifications */}
          <section className="bg-white rounded-lg md:rounded-xl p-4 md:p-6 border border-gray-200">
            <h3 className="text-base md:text-lg font-semibold mb-3 md:mb-4 truncate">
              Notifications
            </h3>
            <div className="flex flex-col gap-3 md:gap-4">
              <label className="flex items-start sm:items-center justify-between gap-3 cursor-pointer">
                <div className="flex-1 min-w-0">
                  <div className="font-medium text-sm md:text-base truncate">
                    Email notifications
                  </div>
                  <div className="text-xs md:text-sm text-gray-500 break-words">
                    Receive updates and reports by email
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={local.notifications?.email || false}
                  onChange={(e) =>
                    setLocal((s) => ({
                      ...s,
                      notifications: {
                        ...s.notifications,
                        email: e.target.checked,
                      },
                    }))
                  }
                  className="w-5 h-5 flex-shrink-0"
                />
              </label>

              <label className="flex items-start sm:items-center justify-between gap-3 cursor-pointer">
                <div className="flex-1 min-w-0">
                  <div className="font-medium text-sm md:text-base truncate">
                    Push notifications
                  </div>
                  <div className="text-xs md:text-sm text-gray-500 break-words">
                    Show in-app notifications
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={local.notifications?.push || false}
                  onChange={(e) =>
                    setLocal((s) => ({
                      ...s,
                      notifications: {
                        ...s.notifications,
                        push: e.target.checked,
                      },
                    }))
                  }
                  className="w-5 h-5 flex-shrink-0"
                />
              </label>
            </div>
          </section>

          {/* Security */}
          <section className="bg-white rounded-lg md:rounded-xl p-4 md:p-6 border border-gray-200">
            <h3 className="text-base md:text-lg font-semibold mb-3 md:mb-4 truncate">
              Security
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 md:gap-4">
              <label className="block">
                <span className="text-xs md:text-sm text-gray-700 font-medium">
                  New password
                </span>
                <input
                  type="password"
                  value={pw}
                  onChange={(e) => setPw(e.target.value)}
                  className="mt-1 block w-full px-3 py-2 text-sm md:text-base rounded-md border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </label>

              <label className="block">
                <span className="text-xs md:text-sm text-gray-700 font-medium">
                  Confirm password
                </span>
                <input
                  type="password"
                  value={pwConfirm}
                  onChange={(e) => setPwConfirm(e.target.value)}
                  className="mt-1 block w-full px-3 py-2 text-sm md:text-base rounded-md border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </label>

              <div className="md:col-span-2 flex flex-col sm:flex-row items-start sm:items-center gap-2 md:gap-3">
                <button
                  onClick={handlePasswordChange}
                  className="px-3 md:px-4 py-2 text-sm md:text-base bg-gray-100 hover:bg-gray-200 rounded-md font-medium whitespace-nowrap"
                >
                  Change password
                </button>
                {pwMessage && (
                  <span className="text-xs md:text-sm text-green-600 break-words">
                    {pwMessage}
                  </span>
                )}
              </div>
            </div>
          </section>

          {/* Preferences */}
          <section className="bg-white rounded-lg md:rounded-xl p-4 md:p-6 border border-gray-200">
            <h3 className="text-base md:text-lg font-semibold mb-3 md:mb-4 truncate">
              Preferences
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 md:gap-4">
              <label className="block">
                <span className="text-xs md:text-sm text-gray-700 font-medium">
                  Language
                </span>
                <select
                  value={local.language || "en"}
                  onChange={(e) =>
                    setLocal((s) => ({ ...s, language: e.target.value }))
                  }
                  className="mt-1 block w-full px-3 py-2 text-sm md:text-base rounded-md border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="en">English</option>
                  <option value="es">Español</option>
                  <option value="fr">Français</option>
                </select>
              </label>

              <div>
                <span className="text-xs md:text-sm text-gray-700 font-medium block">
                  Date format
                </span>
                <div className="mt-1 text-xs md:text-sm text-gray-500 break-words">
                  Demo app uses browser locale. Customize formatting in
                  production.
                </div>
              </div>

              <div>
                <span className="text-xs md:text-sm text-gray-700 font-medium block">
                  Timezone
                </span>
                <div className="mt-1 text-xs md:text-sm text-gray-500 break-words">
                  Browser timezone is used in this demo.
                </div>
              </div>
            </div>
          </section>

          {/* Danger zone */}
          <section className="bg-white rounded-lg md:rounded-xl p-4 md:p-6 border border-gray-200">
            <h3 className="text-base md:text-lg font-semibold mb-3 md:mb-4 truncate">
              Danger zone
            </h3>
            <div className="flex flex-col sm:flex-row gap-2 md:gap-3">
              <button
                onClick={() => setShowSignOutConfirm(true)}
                className="px-3 md:px-4 py-2 text-sm md:text-base bg-yellow-500 hover:bg-yellow-600 text-white rounded-md font-medium"
              >
                Sign out
              </button>
              <button
                onClick={() => setShowDeleteConfirm(true)}
                className="px-3 md:px-4 py-2 text-sm md:text-base bg-red-600 hover:bg-red-700 text-white rounded-md font-medium"
              >
                Delete account
              </button>
              <button
                onClick={() => {
                  setLocal({ ...defaultSettings });
                  onSaveSettings && onSaveSettings(defaultSettings);
                }}
                className="px-3 md:px-4 py-2 text-sm md:text-base bg-gray-100 hover:bg-gray-200 rounded-md font-medium"
              >
                Reset settings
              </button>
            </div>
            <p className="text-xs text-gray-400 mt-3 break-words">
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
