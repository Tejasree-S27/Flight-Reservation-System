# Flight Reservation System (FRS)

XYZ Air Travels Ltd. — Spring Boot + React + MySQL.

## Project Layout

```
FRS/
├── backend/        Spring Boot 3.2 + Java 17 + JPA + JWT + MySQL
└── frontend/       React 18 + Vite + Tailwind CSS
```

## Prerequisites

| Tool   | Minimum version | Check command         |
|--------|-----------------|-----------------------|
| Java   | 17              | `java -version`       |
| Maven  | 3.9             | `mvn -v`              |
| Node   | 18              | `node -v`             |
| npm    | 9               | `npm -v`              |
| MySQL  | 8.x             | `mysql --version`     |

## 1. Start MySQL

The backend connects to `jdbc:mysql://localhost:3306/frs_db`. The database and tables are created automatically on first startup; you only need a running MySQL server with credentials matching `application.properties` (default `root` / `root`).

### Option A — macOS (Homebrew) — recommended for local dev
```bash
brew install mysql
brew services start mysql

# Wait until MySQL accepts connections, then set root password to "root"
# and create the frs_db schema:
/opt/homebrew/opt/mysql/bin/mysql -u root -e "
  ALTER USER 'root'@'localhost' IDENTIFIED WITH caching_sha2_password BY 'root';
  CREATE DATABASE IF NOT EXISTS frs_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
  FLUSH PRIVILEGES;"
```

### Option B — Linux (Ubuntu / Debian)
```bash
sudo apt update
sudo apt install -y mysql-server
sudo systemctl enable --now mysql

# Set root password to "root" and create the database
sudo mysql -e "
  ALTER USER 'root'@'localhost' IDENTIFIED WITH mysql_native_password BY 'root';
  CREATE DATABASE IF NOT EXISTS frs_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
  FLUSH PRIVILEGES;"
```

For Fedora / RHEL / CentOS:
```bash
sudo dnf install -y mysql-server
sudo systemctl enable --now mysqld
sudo mysql_secure_installation     # set root password to "root"
mysql -uroot -proot -e "CREATE DATABASE IF NOT EXISTS frs_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"
```

### Option C — Windows
1. Download the **MySQL Community Installer** from <https://dev.mysql.com/downloads/installer/> and run it.
2. Choose *Server only* (or *Developer Default*), keep port `3306`, set the root password to `root`.
3. Finish the installer — the **MySQL80** Windows service is started automatically.
4. Open *MySQL 8.0 Command Line Client* (or PowerShell) and create the database:

   ```powershell
   mysql -u root -proot -e "CREATE DATABASE IF NOT EXISTS frs_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"
   ```

   Service control commands (PowerShell, run as Administrator):
   ```powershell
   net start MySQL80     # start
   net stop  MySQL80     # stop
   ```

### Option D — Docker (macOS / Linux / Windows)
```bash
docker run --name frs-mysql \
  -e MYSQL_ROOT_PASSWORD=root \
  -e MYSQL_DATABASE=frs_db \
  -p 3306:3306 \
  -d mysql:8
```

### Option E — Hosted MySQL provider (PlanetScale, Railway, Aiven, AWS RDS, Azure, GCP, etc.)

Hosted providers give you a connection string in one of two forms — **neither can be pasted directly into `spring.datasource.url`**. You must split it into three properties.

**Form 1 — generic URI** (PlanetScale, Railway, Aiven, Render, Clever Cloud):
```
mysql://USER:PASS@HOST:3306/DBNAME?ssl-mode=REQUIRED
```

**Form 2 — JDBC URL** (AWS RDS, Azure Database for MySQL, GCP Cloud SQL):
```
jdbc:mysql://HOST:3306/DBNAME
```

Edit `backend/src/main/resources/application.properties` and split the parts out:

```properties
spring.datasource.url=jdbc:mysql://HOST:3306/DBNAME?useSSL=true&requireSSL=true&serverTimezone=UTC&allowPublicKeyRetrieval=true
spring.datasource.username=USER
spring.datasource.password=PASS
```

Then make these adjustments — required for almost every hosted provider:

1. **Remove `createDatabaseIfNotExist=true`** from the JDBC URL. Hosted providers don't grant `CREATE DATABASE`; create the database (e.g. `frs_db`) from the provider's dashboard first.
2. **Enable TLS** — use `useSSL=true&requireSSL=true` (most hosted MySQL refuses non-TLS connections).
3. **Switch `schema.sql` off after the first run** to avoid duplicate-key errors on subsequent boots:
   ```properties
   spring.sql.init.mode=never
   ```
   Leave it as `always` for the very first boot so the seed data (flights, routes, schedules, credit cards) is inserted, then change it to `never`.
4. **Allowlist your IP** in the provider's dashboard, otherwise you'll get `Connection refused` / `Host not allowed`.

Worked example — Railway gives you `mysql://root:abc123@containers-us-west-1.railway.app:7891/railway`:

```properties
spring.datasource.url=jdbc:mysql://containers-us-west-1.railway.app:7891/railway?useSSL=true&requireSSL=true&serverTimezone=UTC&allowPublicKeyRetrieval=true
spring.datasource.username=root
spring.datasource.password=abc123
```

> **PlanetScale note:** PlanetScale doesn't support foreign keys by default. This project uses JPA relationships, so either enable the "foreign key constraints" setting on the branch, or pick a different provider.

### Verify
macOS / Linux:
```bash
nc -z localhost 3306 && echo "MySQL is up"
mysql -uroot -proot -e "SHOW DATABASES;"
```

Windows (PowerShell):
```powershell
Test-NetConnection -ComputerName localhost -Port 3306
mysql -u root -proot -e "SHOW DATABASES;"
```

### Different password?
If your MySQL `root` password is not `root`, edit:

```
backend/src/main/resources/application.properties
```
```properties
spring.datasource.username=root
spring.datasource.password=YOUR_PASSWORD
```

## 2. Start the Backend

```bash
cd backend
mvn spring-boot:run
```

On startup the app will:
- create the `frs_db` database (if missing)
- create all entity tables via JPA
- run `schema.sql` (sequence table + seed flights/routes/schedules/credit cards)
- run `DataInitializer` to seed two admin accounts:
  - `AD1000` / `admin123`
  - `AD1001` / `admin123`

The API will be available at **http://localhost:8080**.

To package a runnable jar instead:
```bash
cd backend
mvn clean package -DskipTests
java -jar target/frs-1.0.0.jar
```

## 3. Start the Frontend

In a separate terminal:

```bash
cd frontend
npm install        # first time only
npm run dev
```

The app will be available at **http://localhost:3000** with `/api/*` proxied to the backend on `:8080`.

> **Native-binary install note:** if `npm run dev` fails with `Cannot find module @rollup/rollup-<platform>` (e.g. `rollup-darwin-arm64` on macOS, `rollup-linux-x64-gnu` on Linux, `rollup-win32-x64-msvc` on Windows) or a code-signing error on the rollup native binary, do a clean reinstall.
>
> macOS / Linux:
> ```bash
> cd frontend
> rm -rf node_modules package-lock.json
> npm install
> ```
>
> Windows (PowerShell):
> ```powershell
> cd frontend
> Remove-Item -Recurse -Force node_modules, package-lock.json
> npm install
> ```

To build for production:
```bash
cd frontend
npm run build
npm run preview    # preview the production build at http://localhost:4173
```

## 4. Use the App

Open http://localhost:3000.

### Admin login
- User ID: `AD1000` (or `AD1001`)
- Password: `admin123`

Admin can:
- Add / edit / delete **Flights**, **Routes**, **Schedules**
- View **Passengers** for a given flight + journey date

### Customer flow
1. Click **Register here** on the login page and fill in the form
2. The system returns a generated User ID (e.g. `JO1002`) — save it
3. Log in with the new ID + your password
4. **Search Flights** by source, destination, journey date
5. Click **Book Now**, fill in passenger details, pay with a test card (e.g. `4111111111111111`)
6. View / print / cancel bookings under **My Bookings**
7. Update your password under **Change Password**

## 5. Default Test Data

| Resource     | Examples                                                    |
|--------------|-------------------------------------------------------------|
| Routes       | Mumbai→Delhi, Delhi→Bangalore, Mumbai→Chennai, Delhi→Hyderabad, Bangalore→Chennai |
| Flights      | Air India 101, IndiGo 202, SpiceJet 303                     |
| Credit Cards | `4111111111111111` … `4111111111111120` (₹25 000–₹100 000) |

## API Endpoints (summary)

| Method | Path                                            | Auth   |
|--------|-------------------------------------------------|--------|
| POST   | `/api/auth/login`                               | public |
| POST   | `/api/auth/register`                            | public |
| POST   | `/api/auth/logout`                              | any    |
| POST   | `/api/auth/change-password`                     | any    |
| GET    | `/api/auth/profile`                             | any    |
| GET    | `/api/schedules/search?source=&destination=&journeyDate=` | any |
| GET    | `/api/admin/flights`, `/routes`, `/schedules`   | ADMIN  |
| POST/PUT/DELETE | `/api/admin/{flights\|routes\|schedules}` | ADMIN  |
| GET    | `/api/admin/passengers?flightId=&journeyDate=`  | ADMIN  |
| POST   | `/api/customer/reservations`                    | CUSTOMER |
| PATCH  | `/api/customer/reservations/{id}/cancel`        | CUSTOMER |
| GET    | `/api/customer/reservations`                    | CUSTOMER |

All non-public endpoints require an `Authorization: Bearer <jwt>` header (the frontend handles this automatically).

## Troubleshooting

| Symptom | Fix |
|---------|-----|
| `Connection refused` to port 3306 | MySQL isn't running. See step 1. |
| `Access denied for user 'root'@'localhost'` | Update `spring.datasource.password` in `application.properties`. |
| `Public Key Retrieval is not allowed` | Already handled via `allowPublicKeyRetrieval=true`; ensure you didn't change the JDBC URL. |
| Frontend shows blank page | Run `npm install` again, then `npm run dev`. |
| `401 Unauthorized` on every request | JWT expired or missing — log out and log back in. |
| Port 8080 / 3000 already in use | Change `server.port` in `application.properties` or `server.port` in `vite.config.js`. |

## Stopping

- Backend: `Ctrl-C` in its terminal
- Frontend: `Ctrl-C` in its terminal
- MySQL (macOS / Homebrew): `brew services stop mysql`
- MySQL (Linux / systemd): `sudo systemctl stop mysql` (or `mysqld` on RHEL/Fedora)
- MySQL (Windows): `net stop MySQL80` (PowerShell, as Administrator)
- MySQL (Docker): `docker stop frs-mysql`
