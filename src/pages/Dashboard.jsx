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

const SearchBar = ({ placeholder }) => (
  <input
    type="text"
    placeholder={placeholder}
    className="w-full px-3 md:px-4 py-2 text-sm md:text-base border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
  />
);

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

    const mockProducts = [
      {
        name: "Premium Widget",
        sales: 1234,
        revenue: "$45,678",
        change: "+12.5%",
      },
      {
        name: "Standard Package",
        sales: 987,
        revenue: "$32,100",
        change: "+8.3%",
      },
      { name: "Basic Bundle", sales: 756, revenue: "$18,900", change: "-2.1%" },
      { name: "Pro Service", sales: 543, revenue: "$27,150", change: "+15.7%" },
    ];
    setTopProducts(mockProducts);

    const mockOrders = [
      {
        id: "#12345",
        customer: "John Doe",
        date: "Dec 1, 2024",
        amount: "$1,234",
        status: "Completed",
      },
      {
        id: "#12344",
        customer: "Jane Smith",
        date: "Dec 1, 2024",
        amount: "$856",
        status: "Processing",
      },
      {
        id: "#12343",
        customer: "Bob Johnson",
        date: "Nov 30, 2024",
        amount: "$2,341",
        status: "Pending",
      },
      {
        id: "#12342",
        customer: "Alice Brown",
        date: "Nov 30, 2024",
        amount: "$567",
        status: "Completed",
      },
      {
        id: "#12341",
        customer: "Charlie Wilson",
        date: "Nov 29, 2024",
        amount: "$1,890",
        status: "Processing",
      },
    ];
    setRecentOrders(mockOrders);
  }, []);

  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 px-4 md:px-6 lg:px-8 py-3 md:py-4">
        <div className="flex items-center justify-between gap-3">
          {/* Search Bar */}
          <div className="flex-1 max-w-sm md:max-w-xl">
            <SearchBar placeholder="Search..." />
          </div>

          {/* Right Side Actions */}
          <div className="flex items-center gap-2 md:gap-4">
            {/* Notification Button */}
            <button
              onClick={() => setCurrentPage && setCurrentPage("messages")}
              className="relative p-2 text-gray-600 hover:bg-gray-100 rounded-lg"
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
                <span className="absolute -top-1 -right-1 inline-flex items-center justify-center px-1.5 py-0.5 text-xs font-bold text-white bg-red-500 rounded-full min-w-[18px]">
                  {unreadMessagesCount > 99 ? "99+" : unreadMessagesCount}
                </span>
              )}
            </button>

            {/* Profile */}
            <button
              onClick={() => setProfileOpen(true)}
              className="flex items-center gap-2 md:gap-3 md:pl-3 md:border-l border-gray-200"
            >
              <div className="w-8 h-8 md:w-10 md:h-10 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white font-semibold text-sm md:text-base flex-shrink-0">
                AY
              </div>
              <div className="hidden lg:block text-left">
                <p className="text-sm font-semibold text-gray-900 truncate max-w-[100px]">
                  Ayoola
                </p>
                <p className="text-xs text-gray-500 truncate">Administrator</p>
              </div>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto p-4 md:p-6 lg:p-8">
        <div className="max-w-7xl mx-auto space-y-4 md:space-y-6">
          {/* Page Title */}
          <div className="mb-4 md:mb-8">
            <h2 className="text-xl md:text-2xl lg:text-3xl font-bold text-gray-900 mb-1 md:mb-2 break-words">
              Dashboard Overview
            </h2>
            <p className="text-sm md:text-base text-gray-600 break-words">
              Welcome back, Ayoola! Here's what's happening today.
            </p>
          </div>

          {/* Stats Grid - 2 cols on mobile, 4 on desktop */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4 lg:gap-6 mb-4 md:mb-8">
            {[
              { label: "Total Revenue", value: "$847,382" },
              { label: "Total Orders", value: "2,847" },
              { label: "Active Users", value: "12,483" },
              { label: "Conversion Rate", value: "3.42%" },
            ].map((stat, idx) => (
              <div
                key={idx}
                className="bg-white rounded-lg md:rounded-xl p-4 md:p-6 border border-gray-200 hover:shadow-lg transition-all duration-300"
              >
                <p className="text-gray-600 text-xs md:text-sm mb-1 truncate">
                  {stat.label}
                </p>
                <p className="text-lg md:text-xl lg:text-2xl font-bold text-gray-900 truncate">
                  {stat.value}
                </p>
              </div>
            ))}
          </div>

          {/* Revenue Chart + Top Products */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 md:gap-6 mb-4 md:mb-8">
            {/* Revenue Chart */}
            <div className="lg:col-span-2 bg-white rounded-lg md:rounded-xl p-4 md:p-6 border border-gray-200">
              <div className="flex items-center justify-between mb-4 md:mb-6">
                <h3 className="text-base md:text-lg font-bold text-gray-900 truncate">
                  Revenue Overview
                </h3>
              </div>

              <div className="h-48 md:h-64 lg:h-72">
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
                    <XAxis
                      dataKey="day"
                      stroke="#9ca3af"
                      tick={{ fontSize: 12 }}
                    />
                    <YAxis stroke="#9ca3af" tick={{ fontSize: 12 }} />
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

            {/* Top Products */}
            <div className="bg-white rounded-lg md:rounded-xl p-4 md:p-6 border border-gray-200">
              <div className="flex items-center justify-between mb-4 md:mb-6">
                <h3 className="text-base md:text-lg font-bold text-gray-900 truncate">
                  Top Products
                </h3>
                <button
                  onClick={() => setCurrentPage("products")}
                  className="text-xs md:text-sm text-blue-600 hover:underline flex-shrink-0"
                >
                  View All
                </button>
              </div>
              <div className="space-y-3 md:space-y-4">
                {topProducts.map((product, idx) => (
                  <div
                    key={idx}
                    className="flex items-center justify-between pb-3 md:pb-4 border-b last:border-0 border-gray-100 gap-2"
                  >
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-gray-900 text-xs md:text-sm mb-1 truncate">
                        {product.name}
                      </p>
                      <p className="text-xs text-gray-500 truncate">
                        {product.sales ?? 0} sales
                      </p>
                    </div>
                    <div className="text-right flex-shrink-0">
                      <p className="font-semibold text-gray-900 text-xs md:text-sm mb-1">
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

          {/* Recent Orders Table */}
          <div className="bg-white rounded-lg md:rounded-xl border border-gray-200">
            <div className="p-4 md:p-6 border-b border-gray-200">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-base md:text-lg font-bold text-gray-900 truncate">
                  Recent Orders
                </h3>
                <button
                  onClick={() => setCurrentPage("orders")}
                  className="px-3 md:px-4 py-1.5 md:py-2 text-xs md:text-sm font-medium text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 flex-shrink-0"
                >
                  View All
                </button>
              </div>
            </div>

            {/* Mobile: Card View */}
            <div className="block md:hidden divide-y divide-gray-200">
              {recentOrders.map((order, idx) => (
                <div key={idx} className="p-4 space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-900 truncate">
                        {order.id}
                      </p>
                      <p className="text-xs text-gray-600 truncate">
                        {order.customer}
                      </p>
                    </div>
                    <span
                      className={`px-2 py-1 text-xs font-semibold rounded-full flex-shrink-0 ${
                        order.status === "Completed"
                          ? "bg-green-100 text-green-800"
                          : order.status === "Processing"
                          ? "bg-blue-100 text-blue-800"
                          : "bg-yellow-100 text-yellow-800"
                      }`}
                    >
                      {order.status}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-gray-500">{order.date}</span>
                    <span className="font-semibold text-gray-900">
                      {order.amount}
                    </span>
                  </div>
                </div>
              ))}
            </div>

            {/* Desktop: Table View */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-4 lg:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Order ID
                    </th>
                    <th className="px-4 lg:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Customer
                    </th>
                    <th className="px-4 lg:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Date
                    </th>
                    <th className="px-4 lg:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Amount
                    </th>
                    <th className="px-4 lg:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Status
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {recentOrders.map((order, idx) => (
                    <tr key={idx} className="hover:bg-gray-50">
                      <td className="px-4 lg:px-6 py-4 text-sm font-medium text-gray-900">
                        {order.id}
                      </td>
                      <td className="px-4 lg:px-6 py-4 text-sm text-gray-900">
                        {order.customer}
                      </td>
                      <td className="px-4 lg:px-6 py-4 text-sm text-gray-500">
                        {order.date}
                      </td>
                      <td className="px-4 lg:px-6 py-4 text-sm font-semibold text-gray-900">
                        {order.amount}
                      </td>
                      <td className="px-4 lg:px-6 py-4">
                        <span
                          className={`px-3 py-1 text-xs font-semibold rounded-full ${
                            order.status === "Completed"
                              ? "bg-green-100 text-green-800"
                              : order.status === "Processing"
                              ? "bg-blue-100 text-blue-800"
                              : "bg-yellow-100 text-yellow-800"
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

      {/* Profile Panel Placeholder */}
      {profileOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 z-50"
          onClick={() => setProfileOpen(false)}
        >
          <div
            className="absolute right-0 top-0 h-full w-80 bg-white shadow-xl p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-lg font-bold mb-4">Profile Settings</h3>
            <button
              onClick={() => setProfileOpen(false)}
              className="text-sm text-blue-600"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
