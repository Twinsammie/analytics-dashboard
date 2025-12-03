# Installation Guide - AdminPro Dashboard

This guide will walk you through installing and running AdminPro Dashboard on your local machine.

---

## 📋 Prerequisites

Before you begin, ensure you have the following installed:

### Required Software

1. **Node.js** (v18.0.0 or higher)

   - Download: https://nodejs.org
   - Check version: `node --version`
   - Recommended: Use the LTS (Long Term Support) version

2. **npm** (comes with Node.js)

   - Check version: `npm --version`
   - Should be v9.0.0 or higher

3. **Code Editor** (Recommended)

   - VS Code: https://code.visualstudio.com
   - Or any editor of your choice

4. **Modern Web Browser**
   - Chrome, Firefox, Safari, or Edge (latest version)

---

## 🚀 Step-by-Step Installation

### Step 1: Extract Package

Extract the downloaded ZIP file to your desired location:

```bash
# On Windows
unzip adminpro-dashboard.zip -d C:\Projects\

# On Mac/Linux
unzip adminpro-dashboard.zip -d ~/Projects/
```

Or simply right-click the ZIP file and select "Extract All..."

### Step 2: Open Project in Terminal

Navigate to the project directory:

```bash
cd adminpro-dashboard
```

**In VS Code:**

1. Open VS Code
2. Click `File` → `Open Folder`
3. Select the `adminpro-dashboard` folder
4. Open integrated terminal: `Terminal` → `New Terminal`

### Step 3: Install Dependencies

Run the following command to install all required packages:

```bash
npm install
```

This will install:

- React and React DOM
- Vite (build tool)
- Tailwind CSS (styling)
- Recharts (charts)
- Lucide React (icons)
- And other dependencies

**Installation time:** 1-3 minutes depending on your internet speed

### Step 4: Start Development Server

```bash
npm run dev
```

You should see output similar to:

```
VITE v7.2.4  ready in 732 ms

  ➜  Local:   http://localhost:5173/
  ➜  Network: use --host to expose
  ➜  press h + enter to show help
```

### Step 5: View Dashboard

Open your browser and navigate to:

```
http://localhost:5173
```

**🎉 Congratulations!** Your dashboard is now running!

---

## 🔧 Troubleshooting

### Issue: "npm: command not found"

**Solution:** Node.js is not installed or not in PATH.

1. Download and install Node.js from https://nodejs.org
2. Restart your terminal/computer
3. Verify installation: `node --version`

---

### Issue: "Port 5173 is already in use"

**Solution:** Another application is using that port.

**Option 1:** Stop the other application

**Option 2:** Vite will automatically try another port (5174, 5175, etc.)

**Option 3:** Specify a custom port:

```bash
npm run dev -- --port 3000
```

---

### Issue: Blank white screen after starting

**Solution:** Clear cache and rebuild

```bash
# Stop the server (Ctrl+C)
npm run dev -- --force
```

Then refresh your browser with `Ctrl + Shift + R`

---

### Issue: Styles not loading (plain HTML appearance)

**Solution:** Tailwind CSS not compiling properly

1. Stop the server (`Ctrl + C`)
2. Verify `tailwind.config.js` exists
3. Verify `src/index.css` contains:
   ```css
   @tailwind base;
   @tailwind components;
   @tailwind utilities;
   ```
4. Restart server: `npm run dev -- --force`
5. Hard refresh browser: `Ctrl + Shift + R`

---

### Issue: "Cannot find module" errors

**Solution:** Dependencies not installed properly

```bash
# Delete node_modules and package-lock.json
rm -rf node_modules package-lock.json

# Reinstall
npm install
```

---

### Issue: Slow performance during development

**Solution:** This is normal for development mode

- Development mode includes debugging tools
- Production build will be much faster
- To test production performance: `npm run build && npm run preview`

---

## 🏗️ Building for Production

When you're ready to deploy:

### Step 1: Create Production Build

```bash
npm run build
```

This creates an optimized build in the `dist/` folder.

### Step 2: Test Production Build Locally

```bash
npm run preview
```

Opens the production build at `http://localhost:4173`

### Step 3: Deploy

Upload the contents of the `dist/` folder to your hosting service:

- **Netlify**: Drag and drop the `dist` folder
- **Vercel**: Connect your git repository
- **AWS S3**: Upload to S3 bucket
- **Traditional hosting**: Upload via FTP

---

## 📦 Project Structure

```
adminpro-dashboard/
├── node_modules/           # Dependencies (auto-generated)
├── public/                 # Static assets
├── src/
│   ├── App.jsx            # Main component
│   ├── index.css          # Global styles
│   └── main.jsx           # Entry point
├── .gitignore             # Git ignore rules
├── index.html             # HTML template
├── package.json           # Project metadata
├── tailwind.config.js     # Tailwind configuration
├── postcss.config.js      # PostCSS configuration
├── vite.config.js         # Vite configuration
└── README.md              # Documentation
```

---

## 🔄 Updating Dependencies

To keep your dashboard up to date:

```bash
# Check for outdated packages
npm outdated

# Update all packages to latest compatible versions
npm update

# Update a specific package
npm update package-name
```

**Note:** Major version updates may require code changes.

---

## 🖥️ IDE Setup (Optional but Recommended)

### VS Code Extensions

Install these extensions for better development experience:

1. **ES7+ React/Redux/React-Native snippets**
2. **Tailwind CSS IntelliSense**
3. **Prettier - Code formatter**
4. **ESLint**

### VS Code Settings

Create `.vscode/settings.json`:

```json
{
  "editor.formatOnSave": true,
  "editor.defaultFormatter": "esbenp.prettier-vscode",
  "tailwindCSS.experimental.classRegex": [
    ["class:\\s*?[\"'`]([^\"'`]*).*?[\"'`]", "[\"'`]([^\"'`]*).*?[\"'`]"]
  ]
}
```

---

## 🐛 Common Pitfalls

### 1. Running `npm install` in wrong directory

**Solution:** Make sure you're in the project root (where `package.json` is)

### 2. Old Node.js version

**Solution:** Update to Node.js v18 or higher

### 3. Firewall blocking localhost

**Solution:** Allow Node.js through your firewall

### 4. Antivirus quarantining files

**Solution:** Add project folder to antivirus exclusions

### 5. Using yarn instead of npm

**Solution:** Use one package manager consistently

- If using yarn: `yarn install` and `yarn dev`
- If using npm: `npm install` and `npm run dev`

---

## ✅ Verification Checklist

After installation, verify everything works:

- [ ] Dashboard loads without errors
- [ ] All styles are applied (dark sidebar, white cards, blue buttons)
- [ ] Charts are rendering properly
- [ ] Sidebar collapses/expands when clicked
- [ ] Data table displays correctly
- [ ] No console errors (press F12 to check)
- [ ] Responsive on mobile (test by resizing browser)

---

## 📞 Need Help?

If you're still having issues:

1. Check browser console for errors (F12 → Console tab)
2. Check terminal for error messages
3. Verify all prerequisites are met
4. Contact support through CodeCanyon

**Include in your support request:**

- Operating system and version
- Node.js version (`node --version`)
- npm version (`npm --version`)
- Screenshot of error (if any)
- Steps you've already tried

---

## 🎉 Next Steps

Once installed successfully:

1. Read [CUSTOMIZATION.md](CUSTOMIZATION.md) to learn how to customize
2. Explore the code in `src/App.jsx`
3. Start building your features
4. Check [README.md](README.md) for full documentation

**Happy coding!** 🚀
