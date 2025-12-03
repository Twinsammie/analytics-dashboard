import React, { useEffect, useState } from "react";
import {
  Settings as SettingsIcon,
  LogOut as LogOutIcon,
  User as UserIcon,
  X as XIcon,
} from "lucide-react";
import {
  loadSettings,
  clearSettings,
  defaultSettings,
} from "../utils/settingsStorage";
import ConfirmModal from "./ConfirmModal";

/*
 ProfilePanel
 - Slide-over panel from the right that shows profile info and actions:
   * View profile (navigates to Settings)
   * Sign out (clears demo settings and reloads)
   * Reset settings (resets to defaults)
 - Props:
   - open: boolean
   - onClose: fn
   - onNavigate: fn(page)  // used to navigate (App setCurrentPage)
   - onSettingsSaved: fn(nextSettings) optional: updates App settings if needed
*/

const ProfilePanel = ({
  open = false,
  onClose = () => {},
  onNavigate = () => {},
  onSettingsSaved,
}) => {
  const [profile, setProfile] = useState(loadSettings());
  const [showSignOutConfirm, setShowSignOutConfirm] = useState(false);
  const [showResetConfirm, setShowResetConfirm] = useState(false);

  useEffect(() => {
    setProfile(loadSettings());
  }, [open]);

  const handleViewProfile = () => {
    onNavigate && onNavigate("settings");
    onClose && onClose();
  };

  const handleSignOut = () => {
    // Clear saved settings and reload to simulate sign out
    clearSettings();
    try {
      // also remove demo data keys to simulate sign-out
      // (these keys are used by mockApi)
      localStorage.removeItem("mock_orders_v1");
      localStorage.removeItem("mock_messages_v1");
      localStorage.removeItem("mock_products_v1");
      localStorage.removeItem("mock_customers_v1");
    } catch (e) {}
    // small delay so modal closes smoothly
    setTimeout(() => window.location.reload(), 200);
  };

  const handleResetSettings = () => {
    // reset to defaults and inform App (if callback provided)
    try {
      onSettingsSaved && onSettingsSaved && onSettingsSaved(defaultSettings);
    } catch (e) {}
    // close panel
    onClose && onClose();
  };

  if (!open) return null;

  return (
    <>
      <div className="fixed inset-0 z-40">
        <div
          className="absolute inset-0 bg-black opacity-30"
          onClick={onClose}
        />
        <aside className="absolute right-0 top-0 h-full w-80 bg-white dark:bg-gray-800 shadow-xl transform transition-transform duration-300 z-50">
          <div className="flex items-center justify-between px-4 py-4 border-b border-gray-200 dark:border-gray-700">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white font-semibold">
                {profile.displayName
                  ? profile.displayName.slice(0, 2).toUpperCase()
                  : "US"}
              </div>
              <div>
                <div className="font-semibold text-gray-900 dark:text-gray-100">
                  {profile.displayName || "User"}
                </div>
                <div className="text-xs text-gray-500 dark:text-gray-400">
                  {profile.email || "No email set"}
                </div>
              </div>
            </div>

            <button
              onClick={onClose}
              className="p-1 rounded-md hover:bg-gray-100 dark:hover:bg-gray-700"
            >
              <XIcon className="w-4 h-4 text-gray-600 dark:text-gray-300" />
            </button>
          </div>

          <div className="p-4 space-y-4">
            <div className="text-sm text-gray-600 dark:text-gray-400">
              Account
            </div>

            <div className="space-y-2">
              <button
                onClick={handleViewProfile}
                className="w-full flex items-center gap-3 px-3 py-2 rounded-md hover:bg-gray-50 dark:hover:bg-gray-700"
              >
                <SettingsIcon className="w-5 h-5 text-gray-700 dark:text-gray-200" />
                <div className="flex-1 text-left">
                  <div className="font-medium text-gray-900 dark:text-gray-100">
                    Profile settings
                  </div>
                  <div className="text-xs text-gray-500 dark:text-gray-400">
                    Edit your profile, password, preferences
                  </div>
                </div>
              </button>

              <button
                onClick={() => setShowSignOutConfirm(true)}
                className="w-full flex items-center gap-3 px-3 py-2 rounded-md hover:bg-gray-50 dark:hover:bg-gray-700"
              >
                <LogOutIcon className="w-5 h-5 text-red-600" />
                <div className="flex-1 text-left">
                  <div className="font-medium text-gray-900 dark:text-gray-100">
                    Sign out
                  </div>
                  <div className="text-xs text-gray-500 dark:text-gray-400">
                    Clear demo session and reload
                  </div>
                </div>
              </button>

              <button
                onClick={() => setShowResetConfirm(true)}
                className="w-full flex items-center gap-3 px-3 py-2 rounded-md hover:bg-gray-50 dark:hover:bg-gray-700"
              >
                <UserIcon className="w-5 h-5 text-yellow-500" />
                <div className="flex-1 text-left">
                  <div className="font-medium text-gray-900 dark:text-gray-100">
                    Reset settings
                  </div>
                  <div className="text-xs text-gray-500 dark:text-gray-400">
                    Restore default settings (theme, prefs)
                  </div>
                </div>
              </button>
            </div>

            <div className="pt-4 border-t border-gray-100 dark:border-gray-700">
              <div className="text-xs text-gray-500 dark:text-gray-400">
                Shortcuts
              </div>
              <div className="mt-2 flex flex-col gap-2">
                <button
                  onClick={() => {
                    onNavigate("orders");
                    onClose();
                  }}
                  className="text-sm text-left text-gray-700 dark:text-gray-200 hover:underline"
                >
                  View Orders
                </button>
                <button
                  onClick={() => {
                    onNavigate("messages");
                    onClose();
                  }}
                  className="text-sm text-left text-gray-700 dark:text-gray-200 hover:underline"
                >
                  View Messages
                </button>
                <button
                  onClick={() => {
                    onNavigate("analytics");
                    onClose();
                  }}
                  className="text-sm text-left text-gray-700 dark:text-gray-200 hover:underline"
                >
                  Analytics
                </button>
              </div>
            </div>
          </div>
        </aside>
      </div>

      {showSignOutConfirm && (
        <ConfirmModal
          title="Sign out"
          description="Are you sure you want to sign out? This will clear demo settings and reload the app."
          confirmLabel="Sign out"
          onConfirm={() => {
            setShowSignOutConfirm(false);
            handleSignOut();
          }}
          onCancel={() => setShowSignOutConfirm(false)}
        />
      )}

      {showResetConfirm && (
        <ConfirmModal
          title="Reset settings"
          description="Reset your settings back to defaults (appearance, notifications). This does not delete orders or messages."
          confirmLabel="Reset"
          onConfirm={() => {
            setShowResetConfirm(false);
            handleResetSettings();
          }}
          onCancel={() => setShowResetConfirm(false)}
        />
      )}
    </>
  );
};

export default ProfilePanel;
