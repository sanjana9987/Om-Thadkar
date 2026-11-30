# OM THADKAR ARTIST PORTFOLIO – CPANEL DEPLOYMENT GUIDE

This guide explains how to deploy this Node.js + MySQL web application to any standard **cPanel** hosting account (e.g., Hostinger, GoDaddy, Bluehost, Namecheap, SiteGround, InMotion, etc.).

---

## 1. Prerequisites in cPanel

Before uploading files, make sure your cPanel account has:
1. **Setup Node.js App** (CloudLinux NodeJS Selector / Phusion Passenger). Node version 18.x or 20.x recommended.
2. **MySQL Databases** access & **phpMyAdmin**.

---

## 2. Step-by-Step Deployment Instructions

### STEP 1: Create the MySQL Database in cPanel
1. Log into your **cPanel**.
2. Open **MySQL Databases**:
   - Create a new database (e.g. `yourcpaneluser_omthadkardb`).
   - Create a new MySQL user (e.g. `yourcpaneluser_dbadmin`) with a strong password.
   - **Crucial**: Under **"Add User to Database"**, select both, click **Add**, and check **ALL PRIVILEGES** -> click **Make Changes**.
3. Open **phpMyAdmin** from cPanel:
   - Click on your newly created database in the left sidebar.
   - Go to the **Import** tab.
   - Choose `database/cpanel_database.sql` from your project files.
   - Click **Import** (or **Go**).
   *(All 7 tables and 17 artworks, 15 exhibitions, and admin accounts will be imported)*.

---

### STEP 2: Configure the Node.js Application in cPanel
1. In cPanel, click on **Setup Node.js App**.
2. Click **Create Application**:
   - **Node.js version**: Choose **18.x** or **20.x**.
   - **Application mode**: Choose **Production**.
   - **Application root**: Specify your folder (e.g., `om-thadkar` or `public_html`).
   - **Application URL**: Select your domain or subdomain.
   - **Application startup file**: Enter `app.js`.
3. Click **Create**.
4. Stop the application temporarily using the **Stop App** button while uploading files.

---

### STEP 3: Upload Project Files
1. Open **cPanel > File Manager**.
2. Navigate to your Application root folder (e.g. `om-thadkar` or `public_html`).
3. Upload the pre-packaged **`deploy_cpanel.zip`** located in this project directory.
4. Right-click **`deploy_cpanel.zip`** in cPanel File Manager and click **Extract** -> Extract Files.
5. Ensure the following files and folders exist in the application root:
   - `app.js` (startup file)
   - `.htaccess` (Apache JWT header preservation)
   - `.env`
   - `package.json`
   - `backend/`
   - `frontend/`
   - `admin/`
   - `database/`

---

### STEP 4: Configure the `.env` File
1. In cPanel File Manager, click **Settings** (top right) and check **"Show Hidden Files (dotfiles)"** -> click Save.
2. If `.env` is not visible, rename `.env.example` to `.env` or create `.env`.
3. Edit `.env` and fill in your cPanel database details:
```env
PORT=5000
NODE_ENV=production

DB_HOST=localhost
DB_PORT=3306
DB_USER=yourcpaneluser_dbadmin
DB_PASSWORD=your_strong_mysql_password
DB_NAME=yourcpaneluser_omthadkardb

JWT_SECRET=om_thadkar_fine_charcoal_art_exclusive_jwt_secret_key_2026
JWT_EXPIRES_IN=7d

ADMIN_DEFAULT_USER=admin
ADMIN_DEFAULT_PASS=admin123
ADMIN_DEFAULT_EMAIL=info@omthadkarart.com
```

---

### STEP 5: Install Dependencies in cPanel
1. Return to **Setup Node.js App** in cPanel.
2. Click the edit (pencil) icon on your application.
3. Click the **"Run NPM Install"** button.
   *(cPanel will install all packages listed in `package.json` into a virtual environment automatically)*.
4. Click **Start App** (or **Restart**).

---

### STEP 6: Verify Deployment
1. Visit your domain: `https://yourdomain.com` (Homepage will load).
2. Visit health check: `https://yourdomain.com/api/health`
   *(It will show `"status": "healthy", "database": { "status": "connected" }`)*.
3. Visit Admin Panel: `https://yourdomain.com/admin`
   - Default login:
     - Username: `admin`
     - Password: `admin123`

---

## 3. Key Issues Resolved for cPanel in this Update

| Common Issue | Cause | Solution Implemented |
| :--- | :--- | :--- |
| **503 Service Unavailable / Crash on boot** | Previous server code ran `process.exit(1)` when DB connection took a few seconds. | Server now calls `app.listen()` immediately, registers with Passenger, and verifies MySQL asynchronously without exiting. |
| **504 Gateway Timeout / Infinite loading** | Phusion Passenger on cPanel expects `app.listen('passenger')` or auto socket binding. | Server now checks `typeof PhusionPassenger !== 'undefined'` and connects directly to the Passenger socket. |
| **Admin Login "401 Unauthorized" loop** | Apache on cPanel strips the `Authorization: Bearer <token>` header by default. | Added `.htaccess` rule `RewriteRule .* - [E=HTTP_AUTHORIZATION:%{HTTP:Authorization}]` and proxy header fallbacks in `authMiddleware.js`. |
| **cPanel phpMyAdmin import #1044 Access Denied** | SQL dump had `CREATE DATABASE` / `USE` statements that shared hosting users do not have permissions for. | Provided clean `database/cpanel_database.sql` that imports directly into any existing database name. |
| **Broken artwork/exhibition images** | Image requests were split between `/images` and `/uploads`. | Added dual static fallback in `backend/app.js` so both URLs resolve automatically. |
| **Empty database admin lockout** | If tables were created without seed data, no admin could log in. | Added automatic initial admin creation on first login if the `admins` table has 0 users. |
| **Passenger worker process exhaustion** | Server-Sent Events (SSE) kept sockets open indefinitely, blocking Passenger worker slots. | Added connection caps, cleanup listeners, and keepalive pings. |

