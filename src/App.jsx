import React, { useEffect, useState } from "react";
import {
  LayoutDashboard,
  ShoppingCart,
  Package,
  Users,
  BarChart3,
  CreditCard,
  FileText,
  MessageSquare,
  Settings as SettingsIcon,
  Menu as MenuIcon,
  X as XIcon,
} from "lucide-react";
import Dashboard from "./pages/Dashboard";
import Orders from "./pages/Orders";
import Products from "./pages/Products";
import Customers from "./pages/Customers";
import Analytics from "./pages/Analytics";
import Payments from "./pages/Payments";
import Reports from "./pages/Reports";
import Messages from "./pages/Messages";
import Settings from "./pages/Settings";
import * as api from "./api/mockApi";
import { loadSettings, saveSettings } from "./utils/settingsStorage";
import { applyTheme } from "./utils/theme";
import { ToastProvider } from "./components/Toast";

const App = () => {
  // persistent open/collapsed state (user-controlled)
  const [sidebarOpen, setSidebarOpen] = useState(true);
  // when we temporarily expand on hover over the icon area, track that so we can collapse back on leave
  const [sidebarTemporary, setSidebarTemporary] = useState(false);

  const [currentPage, setCurrentPage] = useState("dashboard");
  const [unviewedOrdersCount, setUnviewedOrdersCount] = useState(0);
  const [unreadMessagesCount, setUnreadMessagesCount] = useState(0);

  // load persisted settings into App-level state (so theme is consistent everywhere)
  const [settings, setSettings] = useState(() => {
    try {
      return loadSettings();
    } catch (e) {
      return undefined;
    }
  });

  // Apply saved theme on startup and whenever it changes
  useEffect(() => {
    if (settings && settings.theme) applyTheme(settings.theme);
  }, [settings?.theme]);

  // load counts on mount
  useEffect(() => {
    let mounted = true;
    const load = async () => {
      const [ordersCount, messagesCount] = await Promise.all([
        api.fetchUnviewedCount(),
        api.fetchUnreadMessagesCount(),
      ]);
      if (!mounted) return;
      setUnviewedOrdersCount(ordersCount);
      setUnreadMessagesCount(messagesCount);
    };
    load();
    return () => {
      mounted = false;
    };
  }, []);

  // App-level handler for search navigation events:
  useEffect(() => {
    const handler = (e) => {
      const d = e.detail || {};
      if (d && d._fromApp) return;
      if (!d || !d.page) return;
      setCurrentPage(d.page);
      setTimeout(() => {
        const newDetail = { ...d, _fromApp: true };
        window.dispatchEvent(
          new CustomEvent("navigate-to", {
            detail: newDetail,
            bubbles: true,
            composed: true,
          })
        );
      }, 80);
    };
    window.addEventListener("navigate-to", handler);
    return () => window.removeEventListener("navigate-to", handler);
  }, []);

  const handleSetUnviewedOrders = (n) => setUnviewedOrdersCount(n);
  const handleSetUnreadMessages = (n) => setUnreadMessagesCount(n);

  // Called by Settings page to persist/apply updated settings
  const handleSaveSettings = (newSettings) => {
    setSettings(newSettings);
    try {
      saveSettings(newSettings);
    } catch (e) {
      // ignore
    }
    if (newSettings && newSettings.theme) applyTheme(newSettings.theme);
  };

  const menuItems = [
    { label: "Dashboard", id: "dashboard", icon: LayoutDashboard },
    { label: "Orders", id: "orders", icon: ShoppingCart },
    { label: "Products", id: "products", icon: Package },
    { label: "Customers", id: "customers", icon: Users },
    { label: "Analytics", id: "analytics", icon: BarChart3 },
    { label: "Payments", id: "payments", icon: CreditCard },
    { label: "Reports", id: "reports", icon: FileText },
    { label: "Messages", id: "messages", icon: MessageSquare },
  ];

  const renderPage = () => {
    switch (currentPage) {
      case "dashboard":
        return (
          <Dashboard
            setCurrentPage={setCurrentPage}
            unreadMessagesCount={unreadMessagesCount}
          />
        );
      case "orders":
        return <Orders setUnviewedCount={handleSetUnviewedOrders} />;
      case "products":
        return <Products />;
      case "customers":
        return <Customers />;
      case "analytics":
        return <Analytics />;
      case "payments":
        return <Payments />;
      case "reports":
        return <Reports />;
      case "messages":
        return <Messages setUnreadMessagesCount={handleSetUnreadMessages} />;
      case "settings":
        return (
          <Settings settings={settings} onSaveSettings={handleSaveSettings} />
        );
      default:
        return (
          <Dashboard
            setCurrentPage={setCurrentPage}
            unreadMessagesCount={unreadMessagesCount}
          />
        );
    }
  };

  // Toggle clicked by user — this is a deliberate user action so clear any temporary flag
  const handleToggleSidebar = () => {
    setSidebarTemporary(false);
    setSidebarOpen((s) => !s);
  };

  // Hover handlers: when collapsed, hovering over the icon area (nav icons) opens temporarily;
  // leaving that icon area re-collapses. We attach handlers to the nav (icon list), not the whole aside.
  const handleNavMouseEnter = () => {
    if (!sidebarOpen) {
      setSidebarOpen(true);
      setSidebarTemporary(true);
    }
  };

  const handleNavMouseLeave = () => {
    if (sidebarTemporary) {
      setSidebarOpen(false);
      setSidebarTemporary(false);
    }
  };

  return (
    <ToastProvider>
      <div className="flex h-screen bg-gray-50">
        <aside
          className={`${
            sidebarOpen ? "w-64" : "w-20"
          } bg-white border-r border-gray-200 transition-all duration-300 flex flex-col`}
        >
          <div className="p-6 border-b border-gray-200 flex items-center justify-between">
            {sidebarOpen && (
              <h1 className="text-2xl font-bold text-gray-900">AdminPro</h1>
            )}
            <button
              onClick={handleToggleSidebar}
              className="p-2 hover:bg-gray-100 rounded-lg"
              aria-label="Toggle sidebar"
              title={sidebarOpen ? "Collapse sidebar" : "Expand sidebar"}
            >
              {sidebarOpen ? (
                <XIcon className="w-5 h-5" />
              ) : (
                <MenuIcon className="w-5 h-5" />
              )}
            </button>
          </div>

          {/* Attach hover handlers to the nav (icon area) so hovering icons opens the sidebar,
              but hovering the top bar or entire aside won't trigger it. */}
          <nav
            className="flex-1 p-2 space-y-1"
            onMouseEnter={handleNavMouseEnter}
            onMouseLeave={handleNavMouseLeave}
          >
            {menuItems.map((item) => {
              const Icon = item.icon;
              const active = currentPage === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setCurrentPage(item.id)}
                  className={`relative w-full flex items-center gap-3 px-3 py-3 rounded-lg transition-all duration-200 ${
                    active
                      ? "bg-blue-50 text-blue-600"
                      : "text-gray-600 hover:bg-gray-50"
                  }`}
                  title={!sidebarOpen ? item.label : undefined}
                  aria-label={item.label}
                >
                  <div className="flex items-center justify-center w-8">
                    <Icon className="w-5 h-5 flex-shrink-0" />
                  </div>

                  {sidebarOpen && (
                    <span className="flex-1 text-left font-medium">
                      {item.label}
                    </span>
                  )}

                  {item.id === "orders" && unviewedOrdersCount > 0 && (
                    <span
                      className={`ml-auto ${
                        sidebarOpen
                          ? "bg-red-500 text-white text-xs px-2 py-1 rounded-full"
                          : "absolute right-3 inline-flex items-center justify-center w-4 h-4 text-xs font-bold text-white bg-red-500 rounded-full"
                      }`}
                      aria-hidden="true"
                    >
                      {sidebarOpen ? unviewedOrdersCount : unviewedOrdersCount}
                    </span>
                  )}

                  {item.id === "messages" && unreadMessagesCount > 0 && (
                    <span
                      className={`ml-auto ${
                        sidebarOpen
                          ? "bg-red-500 text-white text-xs px-2 py-1 rounded-full"
                          : "absolute right-3 inline-flex items-center justify-center w-4 h-4 text-xs font-bold text-white bg-red-500 rounded-full"
                      }`}
                      aria-hidden="true"
                    >
                      {sidebarOpen ? unreadMessagesCount : unreadMessagesCount}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          <div className="p-4 border-t border-gray-200">
            <button
              onClick={() => setCurrentPage("settings")}
              className={`w-full flex items-center gap-3 px-3 py-3 rounded-lg text-gray-600 hover:bg-gray-50 transition`}
              title={!sidebarOpen ? "Settings" : undefined}
              aria-label="Settings"
            >
              <div className="flex items-center justify-center w-8">
                <SettingsIcon className="w-5 h-5" />
              </div>
              {sidebarOpen && <span className="font-medium">Settings</span>}
            </button>
          </div>
        </aside>

        <div className="flex-1 flex flex-col overflow-hidden">
          {renderPage()}
        </div>
      </div>
    </ToastProvider>
  );
};

export default App;
