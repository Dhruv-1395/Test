# Product Management System (Full-Stack CRUD)

Full-stack Product, Category, and Order management application with an ASP.NET Core Web API backend (`server/`) backed by PostgreSQL and a React + TypeScript + Vite frontend (`client/`).

---

## Repository Structure

```text
.
├── client/                 # React + TypeScript + Vite + Tailwind CSS + shadcn/ui frontend
├── server/                 # ASP.NET Core (.NET 10) + EF Core + PostgreSQL Web API
│   ├── server/             # Web API project (Controllers, Services, Repositories, Migrations)
│   ├── server.slnx         # Solution file
│   ├── .config/            # Pinned local dotnet tools (dotnet-ef)
│   └── README.md           # Detailed backend & API reference
├── test-sql-query.txt      # SQL query exercises
└── README.md               # Full project setup instructions
```

---

## Tech Stack

### Backend (`server/`)
- **.NET 10** (`net10.0`) / ASP.NET Core Web API
- **Entity Framework Core 10** + **PostgreSQL** (`Npgsql.EntityFrameworkCore.PostgreSQL`)
- **FluentValidation 12** (request and query DTO validation)
- **Swashbuckle / Swagger UI** (OpenAPI documentation)
- Global exception handling middleware (`ProblemDetails`)

### Frontend (`client/`)
- **React 19** + **TypeScript** + **Vite**
- **Tailwind CSS v4** + **shadcn/ui** (Radix UI + Vaul) + **Lucide React**
- **TanStack Query v5** + **Axios**
- **React Router v7**
- **React Hook Form** + **Zod**

---

## Prerequisites

Install the following before setting up the project:

1. **.NET 10 SDK** (10.0+) — verify with `dotnet --version`
2. **PostgreSQL** (14+) running locally or remotely
3. **Node.js** (LTS / 20+) and **npm** — verify with `node -v` and `npm -v`

---

## 1. Server Setup (`server/`)

### Step 1: Configure `appsettings.json`

`server/server/appsettings.json` is excluded from Git (see `server/.gitignore`). Copy the example configuration file before running the server:

**Windows (PowerShell):**
```powershell
cd server/server
Copy-Item appsettings.example.json appsettings.json
```

**macOS / Linux:**
```bash
cd server/server
cp appsettings.example.json appsettings.json
```

Open `server/server/appsettings.json` and replace `YOUR_POSTGRES_DATABASE_CONNECTION_STRING` with your PostgreSQL connection string:

```json
{
  "ConnectionStrings": {
    "DefaultConnection": "Host=localhost;Port=5432;Database=productdb;Username=postgres;Password=YOUR_PASSWORD"
  },
  "Cors": {
    "AllowedOrigins": [
      "http://localhost:5173"
    ]
  },
  "Logging": {
    "LogLevel": {
      "Default": "Information",
      "Microsoft.AspNetCore": "Warning"
    }
  },
  "AllowedHosts": "*"
}
```

> **Optional environment variable override:** Instead of storing credentials in `appsettings.json`, you can set `ConnectionStrings__DefaultConnection`:
> ```powershell
> $env:ConnectionStrings__DefaultConnection = "Host=localhost;Port=5432;Database=productdb;Username=postgres;Password=YOUR_PASSWORD"
> ```

### Step 2: Restore .NET Tools and NuGet Packages

From the `server/` directory (where `.config/dotnet-tools.json` and `server.slnx` live):

```powershell
cd server
dotnet tool restore
dotnet restore server.slnx
```

### Step 3: Apply Database Migrations

Ensure your PostgreSQL service is running, then apply the existing EF Core migrations from the project directory (`server/server/`):

```powershell
cd server
dotnet ef database update
```

> If the target database (`productdb`) does not exist yet, `dotnet ef database update` creates it automatically as long as your PostgreSQL user has database creation privileges. Otherwise, create it manually in PostgreSQL (`CREATE DATABASE productdb;`) and re-run `dotnet ef database update`.

### Step 4: Run the API Server

From `server/server/`:

```powershell
dotnet run --project server.csproj --launch-profile http
```

Or use the `https` launch profile (`https://localhost:5001` and `http://localhost:5000`):

```powershell
dotnet run --project server.csproj --launch-profile https
```

Once running, the following endpoints are available:

| URL | Purpose |
| --- | --- |
| `http://localhost:5000` | API base URL (`http` profile) |
| `http://localhost:5000/swagger` | Swagger UI |
| `http://localhost:5000/swagger/v1/swagger.json` | OpenAPI JSON specification |
| `http://localhost:5000/health` | Health check (`status`, `timestampUtc`) |

For full endpoint contracts, validation rules, and architecture notes, see [server/README.md](server/README.md).

---

## 2. Client Setup (`client/`)

### Step 1: Install Dependencies

Open a new terminal and install npm packages from `client/`:

```powershell
cd client
npm install
```

### Step 2: Configure Environment Variables (Optional)

By default, `client/src/lib/apiClient.ts` targets `http://localhost:5000`.
If your API runs on a different host or port, create `client/.env.local`:

```env
VITE_API_BASE_URL=http://localhost:5000
```

> **Important:** Do **not** include `/api` at the end of `VITE_API_BASE_URL`. The client appends `/api/...` and `/health` paths automatically.

### Step 3: Run the Development Server

```powershell
npm run dev
```

Vite will start the frontend (by default at `http://localhost:5173`).

### Available Client Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start Vite development server with HMR |
| `npm run build` | Type-check (`tsc -b`) and build production bundle to `client/dist/` |
| `npm run lint` | Run ESLint across the client codebase |
| `npm run preview` | Preview the built production bundle locally |

### Frontend Routes

- `/products` — Product catalog CRUD, filtering, sorting, and pagination (default route)
- `/categories` — Category CRUD
- `/orders` — Order CRUD with line-item selection and duplicate-order view
- `/dashboard` — Overview stats, low-stock items, recent orders, and API health status
- `/settings` — Application settings view

---

## 3. Running Both Client and Server Together

1. Start **PostgreSQL**.
2. Start the **backend** in Terminal 1:
   ```powershell
   cd server/server
   dotnet run --project server.csproj --launch-profile http
   ```
3. Start the **frontend** in Terminal 2:
   ```powershell
   cd client
   npm run dev
   ```
4. Open `http://localhost:5173` in your browser (and `http://localhost:5000/swagger` if you want to test endpoints via Swagger UI).

---

## Troubleshooting

- **`Connection string 'DefaultConnection' is not configured` on server startup:**
  Ensure you copied `server/server/appsettings.example.json` to `server/server/appsettings.json` (or exported `ConnectionStrings__DefaultConnection`).
- **`dotnet ef` command not found:**
  Run `dotnet tool restore` inside the `server/` folder so the local `dotnet-ef` tool (`10.0.16`) is installed.
- **CORS errors in the browser:**
  Verify `Cors:AllowedOrigins` in `server/server/appsettings.json` includes your Vite URL (e.g., `http://localhost:5173`). If `Cors:AllowedOrigins` is empty, `Program.cs` falls back to `http://localhost:5173`, `http://localhost:3000`, and `http://localhost:4173`.
- **404 errors from the client (e.g., `/api/api/products`):**
  Make sure `VITE_API_BASE_URL` in `client/.env.local` is set to `http://localhost:5000` without a trailing `/api`.
