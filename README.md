# ShopWise

A small e-commerce web application. Browse products, manage a cart, and place orders.

## Stack

| Layer    | Technology |
|----------|-----------|
| Frontend | React 18, TypeScript, Vite, React Router |
| Backend (primary) | ASP.NET Core 8 Web API, Entity Framework Core, JWT Auth |
| Backend (alt) | Node 20, TypeScript, Express, Prisma ORM, JWT Auth |
| Database | PostgreSQL 15 |

Two interchangeable backends run against the same PostgreSQL schema and expose the
same HTTP contract. The C# API (`api`) is the default the frontend talks to; the
Express API (`api-node`) runs alongside it — see
[Switching the frontend to the Express backend](#switching-the-frontend-to-the-express-backend).

## Quick start

| | URL |
|---|---|
| Frontend | http://localhost:3000 |
| C# API | http://localhost:5100 |
| C# Swagger | http://localhost:5100/swagger |
| Express API | http://localhost:5101 |
| Express Swagger | http://localhost:5101/swagger |

### Dev environment (live reload)

The default `docker-compose.yml` runs the C# API (`api`) with `dotnet watch`, the
Express API (`api-node`) with `tsx watch`, and the frontend with the Vite dev
server. Source is bind-mounted, so edits on the host reload inside the containers.
Both backends start; the frontend proxies to the C# API by default.

```bash
docker compose up --build
```

#### Switching the frontend to the Express backend

The frontend chooses its backend via `VITE_API_PROXY_TARGET` on the `frontend`
service in `docker-compose.yml`. It defaults to the C# API:

```yaml
VITE_API_PROXY_TARGET: "http://api:8080"   # C# (default)
# VITE_API_PROXY_TARGET: "http://api-node:8080"  # Express
```

Point it at `http://api-node:8080` and restart the frontend to run against the
Express backend instead. Both services keep running either way, so you can also
hit them directly at `:5100` (C#) and `:5101` (Express).

### Prod-like environment

`docker-compose.prod.yml` builds release artefacts: the API runs from a
published Release build and the frontend is served as a static bundle from
nginx. No source mounts, no watchers.

```bash
docker compose -f docker-compose.prod.yml up --build
```

### Without Docker

Run **one** backend at a time, bound to port 8080 (the frontend's default proxy
target). Override with `VITE_API_PROXY_TARGET` if you use a different port.

**Start the database:**
```bash
docker compose up db -d
```

**Run the C# API:**
```bash
cd backend/ShopWise.Api
ASPNETCORE_URLS=http://localhost:8080 dotnet run    # listens on http://localhost:8080
```

**...or the Express API:**
```bash
cd backend/shopwise-api
npm install
npx prisma generate
npm run dev   # listens on http://localhost:8080
```

**Run the frontend:**
```bash
cd frontend/shopwise-ui
npm install
npm run dev   # serves on http://localhost:5173, proxies /api to http://localhost:8080
```

## Database

Schema and seed data live in `db/init.sql`. Postgres only runs that file
the first time the data volume is created, so to apply changes you either
edit the file and reset the volume, or apply the delta manually.

**Reset (drops all data, re-runs `init.sql`):**
```bash
docker compose down -v
docker compose up -d
```

**Apply an incremental change without wiping data:**
```bash
docker compose exec -T db psql -U shopwise -d shopwise < change.sql
```
Also update `init.sql` so a fresh boot reflects the same schema.

## Test accounts

| Email | Password | Role |
|---|---|---|
| admin@shopwise.com | Admin123! | admin |
| jane@example.com | Jane456! | customer |
| john@example.com | John789! | customer |

## Features

- Product catalogue with category and search
- Shopping cart (add, remove, clear)
- Checkout and order placement
- Order history
- JWT-based authentication (register / login)
- Admin: create and delete products

## Project layout

```
shopwise/
├── backend/ShopWise.Api/       # C# backend (primary)
│   ├── Controllers/     # AuthController, ProductsController, CartController, OrdersController
│   ├── Services/        # Business logic
│   ├── Models/          # EF Core entities
│   ├── DTOs/            # Request / response types
│   └── Data/            # AppDbContext
├── backend/shopwise-api/       # Express backend (alt) — same contract
│   ├── src/routes/      # auth, products, cart, orders (HTTP layer)
│   ├── src/services/    # Business logic
│   ├── src/middleware/  # auth (JWT), error handling
│   ├── src/types.ts     # zod request schemas + response DTOs
│   ├── prisma/          # schema.prisma (typed client over db/init.sql)
│   └── public/images/   # product images (static + generated)
├── frontend/shopwise-ui/
│   ├── src/pages/       # Home, ProductDetail, Cart, Checkout, Orders, Login, Register
│   ├── src/components/  # ProductCard, ProductList, Navbar
│   ├── src/hooks/       # useCart
│   └── src/store/       # AuthContext
└── db/
    └── init.sql         # Schema and seed data
```
