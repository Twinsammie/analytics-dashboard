# Customization Guide - AdminPro Dashboard

Learn how to customize AdminPro to match your brand and requirements.

---

## 🎨 Changing Colors

### Method 1: Tailwind Config (Recommended)

Edit `tailwind.config.js`:

```javascript
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        // Add your brand colors
        brand: {
          primary: "#your-color-here",
          secondary: "#your-color-here",
        },
      },
    },
  },
  plugins: [],
};
```

Then use in your components:

```jsx
<div className="bg-brand-primary text-white">Your content</div>
```

### Method 2: Direct Class Replacement

In `src/App.jsx`, find and replace color classes:

**Change primary color (currently blue):**

```jsx
// Find: bg-blue-600
// Replace with: bg-purple-600 (or any Tailwind color)

// Find: text-blue-600
// Replace with: text-purple-600
```

**Available Tailwind colors:**

- `gray`, `red`, `yellow`, `green`, `blue`, `indigo`, `purple`, `pink`
- Shades: `50`, `100`, `200`, `300`, `400`, `500`, `600`, `700`, `800`, `900`

---

## 🏢 Changing Branding

### Update Company Name

In `src/App.jsx`, find line ~182:

```jsx
// Change from:
<h1 className="text-2xl font-bold text-gray-900">AdminPro</h1>

// To:
<h1 className="text-2xl font-bold text-gray-900">YourCompany</h1>
```

### Add Company Logo

Replace the text logo with an image:

```jsx
{
  sidebarOpen && <img src="/logo.png" alt="Company Logo" className="h-8" />;
}
```

Place your logo file in the `public/` folder as `logo.png`.

### Update User Profile

Find line ~240:

```jsx
// Change initials
<div className="... bg-gradient-to-br from-blue-500 to-purple-600 ...">
  YourInitials
</div>

// Change name
<p className="text-sm font-semibold text-gray-900">Your Name</p>
<p className="text-xs text-gray-500">Your Role</p>
```

---

## 📊 Customizing Data

### Update Statistics

In `src/App.jsx`, find the `stats` array (~line 20):

```jsx
const stats = [
  {
    label: "Your Metric Name", // Change label
    value: "$999,999", // Change value
    change: "+15.5%", // Change percentage
    trend: "up", // 'up' or 'down'
    icon: DollarSign, // Change icon
    color: "blue", // Change color
  },
  // Add more stats...
];
```

**Available icons:**
Import from `lucide-react`:

```jsx
import {
  DollarSign,
  Users,
  ShoppingCart,
  TrendingUp,
  Package,
  CreditCard,
  Activity,
  Eye,
  Star,
} from "lucide-react";
```

Browse all icons: https://lucide.dev/icons/

### Connect Real API Data

Replace mock data with API calls:

```jsx
const [stats, setStats] = useState([]);

useEffect(() => {
  // Fetch from your API
  fetch("https://your-api.com/stats")
    .then((response) => response.json())
    .then((data) => setStats(data))
    .catch((error) => console.error("Error:", error));
}, []);
```

### Update Orders Table

Find the `recentOrders` array (~line 42):

```jsx
const recentOrders = [
  {
    id: "#12847", // Order ID
    customer: "Robert Fox", // Customer name
    date: "Nov 28, 2024", // Order date
    amount: "$458.00", // Order amount
    status: "Completed", // Status
  },
  // Add more orders...
];
```

**For real data:**

```jsx
const [orders, setOrders] = useState([]);

useEffect(() => {
  fetch("https://your-api.com/orders")
    .then((response) => response.json())
    .then((data) => setOrders(data));
}, []);
```

### Customize Chart Data

Find `revenueData` (~line 14):

```jsx
useEffect(() => {
  // Replace this mock data generator
  const data = Array.from({ length: 30 }, (_, i) => ({
    day: i + 1,
    revenue: Math.floor(Math.random() * 5000) + 15000,
    orders: Math.floor(Math.random() * 50) + 20,
  }));

  // With your API call
  fetch("https://your-api.com/revenue")
    .then((response) => response.json())
    .then((data) => setRevenueData(data));
}, []);
```

---

## 🧭 Customizing Navigation

### Add/Remove Menu Items

In `src/App.jsx`, find `menuItems` array (~line 55):

```jsx
const menuItems = [
  {
    icon: LayoutDashboard, // Icon component
    label: "Dashboard", // Display text
    id: "dashboard", // Unique ID
  },
  {
    icon: ShoppingCart,
    label: "Orders",
    id: "orders",
    badge: 12, // Optional badge
  },
  // Add your custom items:
  {
    icon: YourIcon,
    label: "Your Page",
    id: "your-page",
    badge: 5, // Optional
  },
];
```

### Create New Pages

1. **Add a new component:**

```jsx
const OrdersPage = () => {
  return (
    <div>
      <h2 className="text-3xl font-bold mb-6">Orders</h2>
      {/* Your orders page content */}
    </div>
  );
};
```

2. **Add page routing:**

```jsx
// In the main content area, add:
{
  currentPage === "orders" && <OrdersPage />;
}
{
  currentPage === "dashboard" && <DashboardPage />;
}
```

---

## 📱 Responsive Customization

### Adjust Breakpoints

Tailwind breakpoints:

- `sm:` - 640px and up
- `md:` - 768px and up
- `lg:` - 1024px and up
- `xl:` - 1280px and up

Example:

```jsx
// Mobile: 1 column, Tablet: 2 columns, Desktop: 4 columns
<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
  {/* Your content */}
</div>
```

### Mobile Sidebar Behavior

To make sidebar auto-hide on mobile:

```jsx
const [sidebarOpen, setSidebarOpen] = useState(window.innerWidth > 768);
```

---

## 🎯 Component Customization

### Stat Cards

Customize the stat card design (~line 72):

```jsx
const StatCard = ({ stat }) => (
  <div className="bg-white rounded-xl p-6 border border-gray-200">
    {/* Modify layout, padding, borders, etc. */}
  </div>
);
```

### Chart Styling

Customize chart colors and appearance (~line 305):

```jsx
<AreaChart data={revenueData}>
  <defs>
    <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
      <stop offset="5%" stopColor="#your-color" stopOpacity={0.3} />
      <stop offset="95%" stopColor="#your-color" stopOpacity={0} />
    </linearGradient>
  </defs>
  {/* More customization */}
</AreaChart>
```

### Table Styling

Customize table appearance (~line 360):

```jsx
<table className="w-full">
  <thead className="bg-gray-50">
    {" "}
    {/* Change header background */}
    <tr>
      <th className="px-6 py-3 ...">
        {" "}
        {/* Adjust padding */}
        {/* Headers */}
      </th>
    </tr>
  </thead>
</table>
```

---

## 🔔 Adding Features

### Add Search Functionality

```jsx
const [searchQuery, setSearchQuery] = useState("");

const filteredOrders = orders.filter(
  (order) =>
    order.customer.toLowerCase().includes(searchQuery.toLowerCase()) ||
    order.id.toLowerCase().includes(searchQuery.toLowerCase())
);

// In your search input:
<input
  value={searchQuery}
  onChange={(e) => setSearchQuery(e.target.value)}
  placeholder="Search orders..."
/>;
```

### Add Date Filter

```jsx
const [dateRange, setDateRange] = useState("today");

const filterByDate = (orders) => {
  const today = new Date();
  return orders.filter((order) => {
    const orderDate = new Date(order.date);
    // Add your date logic
  });
};
```

### Add Export Function

```jsx
const exportToCSV = () => {
  const csvContent = orders
    .map(
      (order) => `${order.id},${order.customer},${order.date},${order.amount}`
    )
    .join("\n");

  const blob = new Blob([csvContent], { type: "text/csv" });
  const url = window.URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "orders.csv";
  a.click();
};
```

---

## 🌙 Adding Dark Mode

### Step 1: Add State

```jsx
const [darkMode, setDarkMode] = useState(false);
```

### Step 2: Toggle Classes

```jsx
<div className={darkMode ? "dark" : ""}>{/* Your app */}</div>
```

### Step 3: Update Tailwind Config

```javascript
// tailwind.config.js
export default {
  darkMode: "class",
  // ... rest of config
};
```

### Step 4: Use Dark Mode Classes

```jsx
<div className="bg-white dark:bg-gray-900 text-gray-900 dark:text-white">
  {/* Content adapts to theme */}
</div>
```

---

## 🔐 Adding Authentication

### Create Login Page Component

```jsx
const LoginPage = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleLogin = async () => {
    // Your authentication logic
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      {/* Login form */}
    </div>
  );
};
```

### Protect Routes

```jsx
const [isAuthenticated, setIsAuthenticated] = useState(false);

return (
  <>
    {!isAuthenticated ? (
      <LoginPage onLogin={() => setIsAuthenticated(true)} />
    ) : (
      <Dashboard />
    )}
  </>
);
```

---

## 📝 Best Practices

### 1. Keep Components Small

Break large components into smaller, reusable pieces.

### 2. Use Constants

Store repeated values in constants:

```jsx
const COLORS = {
  primary: "blue-600",
  secondary: "purple-600",
};
```

### 3. Comment Your Code

Add comments for complex logic:

```jsx
// Calculate percentage change from previous month
const calculateChange = (current, previous) => {
  return (((current - previous) / previous) * 100).toFixed(1);
};
```

### 4. Test Responsiveness

Always test on multiple screen sizes:

- Mobile (375px)
- Tablet (768px)
- Desktop (1280px+)

---

## 🐛 Common Issues

### Issue: Changes not showing

**Solution:** Hard refresh the browser

- Windows: `Ctrl + Shift + R`
- Mac: `Cmd + Shift + R`

### Issue: Tailwind classes not working

**Solution:** Make sure class names are complete strings:

```jsx
// ❌ Wrong:
className={`bg-${color}-600`}

// ✅ Correct:
className={color === 'blue' ? 'bg-blue-600' : 'bg-red-600'}
```

### Issue: API calls failing

**Solution:** Check CORS settings on your backend:

```javascript
// Backend should allow your frontend origin
res.setHeader("Access-Control-Allow-Origin", "http://localhost:5173");
```

---

## 📚 Additional Resources

- **Tailwind CSS Docs:** https://tailwindcss.com/docs
- **React Docs:** https://react.dev
- **Recharts Docs:** https://recharts.org/en-US/
- **Lucide Icons:** https://lucide.dev/icons

---

## 💡 Tips & Tricks

1. **Use Tailwind's @apply for repeated styles:**

```css
/* In index.css */
@layer components {
  .btn-primary {
    @apply px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700;
  }
}
```

2. **Create a theme configuration file:**

```jsx
// src/theme.js
export const theme = {
  colors: {
    /* your colors */
  },
  spacing: {
    /* your spacing */
  },
};
```

3. **Use environment variables:**

```javascript
// .env
VITE_API_URL=https://your-api.com

// In code:
fetch(import.meta.env.VITE_API_URL + '/orders')
```

---

**Need more help?** Contact support through CodeCanyon!

Happy customizing! 🎨
