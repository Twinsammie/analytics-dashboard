import React, { useEffect, useState } from "react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import SearchBar from "../components/SearchBar";
import ProfilePanel from "../components/ProfilePanel";
import * as api from "../api/mockApi";

/*
 Dashboard:
 - Header profile block is now clickable. Clicking opens a slide-over ProfilePanel
   which exposes Profile Settings, Sign out, Reset settings and quick shortcuts.
 - Dashboard receives setCurrentPage prop to allow navigation via the panel.
*/

const Dashboard = ({ setCurrentPage, unreadMessagesCount = 0 }) => {
  const [revenueData, setRevenueData] = useState([]);
  const [topProducts, setTopProducts] = useState([]);
  const [recentOrders, setRecentOrders] = useState([]);
  const [profileOpen, setProfileOpen] = useState(false);

  useEffect(() => {
    const data = Array.from({ length: 30 }, (_, i) => ({
      day: i + 1,
      revenue: Math.floor(Math.random() * 5000) + 15000,
    }));
    setRevenueData(data);

    api.fetchProducts().then((p) => setTopProducts(p.slice(0, 4)));
    api.fetchOrders().then((o) => setRecentOrders(o.slice(0, 5)));
  }, []);

  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      <header className="bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800 px-8 py-4 theme-transition">
        <div className="flex items-center justify-between">
          <div className="flex-1 max-w-xl">
            <SearchBar placeholder="Search orders, products, customers, messages..." />
          </div>

          <div className="flex items-center gap-4 ml-6">
            <button
              onClick={() => setCurrentPage && setCurrentPage("messages")}
              className="relative p-2 text-gray-600 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg"
              aria-label="Notifications"
            >
              <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none">
                <path
                  d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118.6 14.6V11a6 6 0 10-12 0v3.6c0 .538-.214 1.055-.595 1.445L4 17h5"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d="M13.73 21a2 2 0 01-3.46 0"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              {unreadMessagesCount > 0 && (
                <span className="absolute -top-1 -right-1 inline-flex items-center justify-center px-2 py-1 text-xs font-bold leading-none text-white bg-red-500 rounded-full">
                  {unreadMessagesCount}
                </span>
              )}
            </button>

            {/* Profile clickable area */}
            <div
              role="button"
              tabIndex={0}
              onClick={() => setProfileOpen(true)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") setProfileOpen(true);
              }}
              className="flex items-center gap-3 pl-4 border-l border-gray-200 dark:border-gray-800 cursor-pointer"
              aria-label="User menu"
              title="Open profile"
            >
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white font-semibold">
                AY
              </div>
              <div className="hidden md:block">
                <p className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                  Ayoola
                </p>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  Administrator
                </p>
              </div>
            </div>
          </div>
        </div>
      </header>

      <main className="flex-1 overflow-y-auto p-8">
        <div className="max-w-7xl mx-auto space-y-6">
          <div className="mb-8">
            <h2 className="text-3xl font-bold text-gray-900 dark:text-gray-100 mb-2">
              Dashboard Overview
            </h2>
            <p className="text-gray-600 dark:text-gray-400">
              Welcome back, Ayoola! Here's what's happening today.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-200 dark:border-gray-700 hover:shadow-lg transition-all duration-300 card theme-transition">
              <p className="text-gray-600 dark:text-gray-300 text-sm mb-1">
                Total Revenue
              </p>
              <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                $847,382
              </p>
            </div>
            <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-200 dark:border-gray-700 hover:shadow-lg transition-all duration-300 card theme-transition">
              <p className="text-gray-600 dark:text-gray-300 text-sm mb-1">
                Total Orders
              </p>
              <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                2,847
              </p>
            </div>
            <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-200 dark:border-gray-700 hover:shadow-lg transition-all duration-300 card theme-transition">
              <p className="text-gray-600 dark:text-gray-300 text-sm mb-1">
                Active Users
              </p>
              <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                12,483
              </p>
            </div>
            <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-200 dark:border-gray-700 hover:shadow-lg transition-all duration-300 card theme-transition">
              <p className="text-gray-600 dark:text-gray-300 text-sm mb-1">
                Conversion Rate
              </p>
              <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                3.42%
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
            <div className="lg:col-span-2 bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-200 dark:border-gray-700">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h3 className="text-lg font-bold text-gray-900 dark:text-gray-100">
                    Revenue Overview
                  </h3>
                </div>
              </div>

              <div style={{ height: 300 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={revenueData}>
                    <defs>
                      <linearGradient
                        id="colorRevenue"
                        x1="0"
                        y1="0"
                        x2="0"
                        y2="1"
                      >
                        <stop
                          offset="5%"
                          stopColor="#3b82f6"
                          stopOpacity={0.3}
                        />
                        <stop
                          offset="95%"
                          stopColor="#3b82f6"
                          stopOpacity={0}
                        />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" />
                    <XAxis dataKey="day" stroke="#9ca3af" />
                    <YAxis stroke="#9ca3af" />
                    <Tooltip />
                    <Area
                      type="monotone"
                      dataKey="revenue"
                      stroke="#3b82f6"
                      strokeWidth={2}
                      fillOpacity={1}
                      fill="url(#colorRevenue)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-200 dark:border-gray-700">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-bold text-gray-900 dark:text-gray-100">
                  Top Products
                </h3>
                <button
                  onClick={() => setCurrentPage("products")}
                  className="text-sm text-blue-600 dark:text-blue-400 hover:underline"
                >
                  View All
                </button>
              </div>
              <div className="space-y-4">
                {topProducts.map((product, idx) => (
                  <div
                    key={idx}
                    className="flex items-center justify-between pb-4 border-b last:border-0 border-gray-100 dark:border-gray-700"
                  >
                    <div className="flex-1">
                      <p className="font-medium text-gray-900 dark:text-gray-100 text-sm mb-1">
                        {product.name}
                      </p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        {product.sales ?? 0} sales
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold text-gray-900 dark:text-gray-100 text-sm mb-1">
                        {product.revenue ?? ""}
                      </p>
                      <span
                        className={`text-xs font-medium ${
                          product.change && product.change.startsWith("-")
                            ? "text-red-500"
                            : "text-green-500"
                        }`}
                      >
                        {product.change ?? ""}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700">
            <div className="p-6 border-b border-gray-200 dark:border-gray-700">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-bold text-gray-900 dark:text-gray-100">
                    Recent Orders
                  </h3>
                </div>
                <div>
                  <button
                    onClick={() => setCurrentPage("orders")}
                    className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-200 bg-gray-100 dark:bg-gray-700 rounded-lg hover:bg-gray-200"
                  >
                    View Orders
                  </button>
                </div>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 dark:bg-gray-900">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                      Order ID
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                      Customer
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                      Date
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                      Amount
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                      Status
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                  {recentOrders.map((order, idx) => (
                    <tr
                      key={idx}
                      className="hover:bg-gray-50 dark:hover:bg-gray-900"
                    >
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-gray-100">
                        {order.id}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-gray-100">
                        {order.customer}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                        {order.date}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-gray-900 dark:text-gray-100">
                        {order.amount}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span
                          className={`px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${
                            order.status === "Completed"
                              ? "bg-green-100 text-green-800 dark:bg-green-900/20"
                              : order.status === "Processing"
                              ? "bg-blue-100 text-blue-800 dark:bg-blue-900/20"
                              : "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20"
                          }`}
                        >
                          {order.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </main>

      <ProfilePanel
        open={profileOpen}
        onClose={() => setProfileOpen(false)}
        onNavigate={(page) => setCurrentPage(page)}
        onSettingsSaved={(next) => {
          // if parent App listens and persists settings, it will pick this up via Settings page.
          // this is a shallow way to inform App-level settings if needed
          try {
            localStorage.setItem("app_settings_v1", JSON.stringify(next));
          } catch (e) {}
        }}
      />
    </div>
  );
};

export default Dashboard;
