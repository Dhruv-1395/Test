# Product Management API

RESTful API for Products, Categories, and Orders built with ASP.NET Core, C#,
Entity Framework Core, and **PostgreSQL (Npgsql)**.

> The API uses explicit entity-to-DTO mapping (`Mappings/EntityMappings.cs`)
> instead of AutoMapper. Everything else follows a clean
> Controller → Service → Repository layering.

## Stack

- ASP.NET Core Web API (`net10.0`)
- C# with nullable reference types
- Entity Framework Core 10 + `Npgsql.EntityFrameworkCore.PostgreSQL`
- FluentValidation 12 (request + query validation)
- Swashbuckle / OpenAPI (Swagger UI)
- Global exception middleware with RFC 7807 `ProblemDetails`
- Async EF Core queries (`ToListAsync`, `CountAsync`, `FirstOrDefaultAsync`,
  `SaveChangesAsync`)

## Project layout

```text
server/
├── Controllers/                 # HTTP only: routing, status codes, DTO responses
├── Models/                      # EF Core entities and relationships
├── DTOs/
│   ├── Product/                 # Create / Update / Response / Query
│   ├── Category/                # Create / Update / Response
│   └── Order/                   # Create / Response / Query
├── Data/ApplicationDbContext.cs # DbSets, Fluent API, indexes, precision
├── Repositories/
│   ├── Interfaces/              # Data-access contracts
│   └── Implementations/         # IQueryable filtering, paging, SaveChanges
├── Services/
│   ├── Interfaces/              # Business-logic contracts
│   └── Implementations/         # Rules, category checks, duplicate orders
├── Validators/                  # FluentValidation rules + global validation filter
├── Middleware/                  # GlobalExceptionMiddleware
├── Mappings/EntityMappings.cs   # Explicit entity -> DTO projections
├── Common/                      # PagedResult, ApiResponse, exceptions, date helper
├── Migrations/                  # EF Core migrations
├── .config/dotnet-tools.json    # Pinned dotnet-ef tool
├── Program.cs
└── appsettings.json
```

### Layer responsibilities

| Layer | Responsibility |
|---|---|
| Controllers | Bind HTTP input, call one service method, return the correct status code. No LINQ, no `DbContext`, no business rules. |
| Services | Business rules, category-existence checks, uniqueness checks, timestamps, duplicate-order processing. Return DTOs. |
| Repositories | EF Core queries: `AsNoTracking`, `Include`, filters, sorting, `CountAsync`, `Skip`/`Take`, persistence. |
| Models | Database entities only. |
| DTOs | Public request/response contracts. Entities never leave the service layer. |
| Validators | FluentValidation rules, executed globally by `ValidationFilter`. |
| Middleware | Converts exceptions into consistent `ProblemDetails` responses. |

## Setup

### Prerequisites

- .NET 10 SDK
- PostgreSQL 14+ running locally (or any reachable server)

### 1. Configure the connection string

Edit `server/server/appsettings.json`:

```json
"ConnectionStrings": {
  "DefaultConnection": "Host=localhost;Port=5432;Database=productdb;Username=admin;Password=admin123"
}
```

For production, override it with an environment variable instead of committing
secrets:

```powershell
$env:ConnectionStrings__DefaultConnection = "Host=...;Port=5432;Database=...;Username=...;Password=..."
```

### 2. Restore the local EF tool and packages

Run from `server/`:

```powershell
dotnet tool restore
dotnet restore server.slnx
```

### 3. Create and apply migrations

Run from `server/server/` (the project directory):

```powershell
# First time only (already included in this repository):
dotnet ef migrations add InitialCreate --output-dir Migrations

# Apply pending migrations to PostgreSQL:
dotnet ef database update

# Inspect migrations:
dotnet ef migrations list

# Create a SQL script for a deployment pipeline:
dotnet ef migrations script --idempotent --output migrate.sql
```

### 4. Run

```powershell
dotnet run --project server.csproj --launch-profile http
```

| URL | Purpose |
|---|---|
| `http://localhost:5000` | API base URL |
| `http://localhost:5000/swagger` | Swagger UI |
| `http://localhost:5000/swagger/v1/swagger.json` | OpenAPI document |
| `http://localhost:5000/health` | Liveness endpoint |

The React client defaults to `http://localhost:5000/api`, which matches the
`http` launch profile. Allowed CORS origins are configured in
`appsettings.json` under `Cors:AllowedOrigins`.

## Endpoints

### Products

| Method | Route | Description |
|---|---|---|
| GET | `/api/products` | Filtered, sorted, paginated list |
| GET | `/api/products/{id}` | Product by ID |
| POST | `/api/products` | Create (requires category IDs) |
| PUT | `/api/products/{id}` | Update (replaces category assignments) |
| DELETE | `/api/products/{id}` | Delete |

Create/Update body:

```json
{
  "name": "iPhone 15",
  "description": "Apple smartphone",
  "price": 79999,
  "stockQuantity": 20,
  "categoryIds": [1, 2]
}
```

Product query parameters:

- `pageNumber` (default `1`)
- `pageSize` (default `10`, max `100`)
- `search` — case-insensitive name/description search
- `categoryId`
- `minPrice`, `maxPrice`
- `inStock` (`true` = stock > 0, `false` = stock = 0)
- `sortBy` — `name`, `price`, `stockQuantity`, `createdAt`
- `sortOrder` — `asc`, `desc`

### Categories

| Method | Route | Description |
|---|---|---|
| GET | `/api/categories` | All categories with `productCount` |
| GET | `/api/categories/{id}` | Category by ID |
| POST | `/api/categories` | Create (name must be unique) |
| PUT | `/api/categories/{id}` | Update (name must be unique) |
| DELETE | `/api/categories/{id}` | Delete; returns `409` if products use it |

### Orders

| Method | Route | Description |
|---|---|---|
| GET | `/api/orders` | Filtered, sorted, paginated list |
| GET | `/api/orders/unique` | Latest order per customer (duplicates removed) |
| GET | `/api/orders/{id}` | Order by ID |
| POST | `/api/orders` | Create |
| PUT | `/api/orders/{id}` | Replace |
| DELETE | `/api/orders/{id}` | Delete |

Create/Update body — select the products for the order; `orderValue` is **not**
accepted because the API calculates it:

```json
{
  "customerId": 101,
  "orderDate": "2026-04-01T09:00:00",
  "items": [
    { "productId": 1, "quantity": 2 },
    { "productId": 3, "quantity": 1 }
  ]
}
```

Each line stores a snapshot of the product name and unit price at order time, so
later product edits do not rewrite order history. The stored `orderValue` is
`sum(quantity × unitPrice)`.

`PUT /api/orders/{id}` replaces the whole item list and recalculates
`orderValue`. Deleting an order also deletes its order-items. A product that is
referenced by an order cannot be deleted (`409`).

Order query parameters:

- `pageNumber`, `pageSize` (max `100`)
- `customerId`
- `minOrderValue`, `maxOrderValue`
- `startDate`, `endDate` (a date-only `endDate` includes the whole day)
- `sortBy` — `orderValue`, `orderDate`
- `sortOrder` — `asc`, `desc`

## Response shapes

Paginated lists (products and orders) return `PagedResult<T>` exactly as below:

```json
{
  "data": [
    {
      "id": 1,
      "name": "iPhone 15",
      "description": "Apple smartphone",
      "price": 79999,
      "stockQuantity": 20,
      "createdAt": "2026-12-12T06:10:58Z",
      "updatedAt": "2026-12-12T06:10:58Z",
      "categories": [
        { "id": 1, "name": "Electronics" }
      ]
    }
  ],
  "pageNumber": 1,
  "pageSize": 10,
  "totalRecords": 50,
  "totalPages": 5
}
```

Single-resource successes (GET by ID, POST, PUT) use `ApiResponse<T>`:

```json
{
  "success": true,
  "message": "Product created successfully.",
  "data": { "...": "..." },
  "errors": null
}
```

An order response includes its product lines and calculated total:

```json
{
  "success": true,
  "message": "Order created successfully.",
  "data": {
    "id": 12,
    "customerId": 101,
    "orderValue": 450.50,
    "orderDate": "2026-04-01T09:00:00Z",
    "items": [
      {
        "id": 30,
        "productId": 1,
        "productName": "Order Item A",
        "quantity": 2,
        "unitPrice": 100.00,
        "lineTotal": 200.00
      },
      {
        "id": 31,
        "productId": 3,
        "productName": "Order Item B",
        "quantity": 1,
        "unitPrice": 250.50,
        "lineTotal": 250.50
      }
    ]
  },
  "errors": null
}
```

Deletes return `204 No Content`. Errors use `ProblemDetails` /
`ValidationProblemDetails` with the correct status code (`400`, `404`, `409`,
`500`). Stack traces are only included in Development.

## Validation

Product create/update:

- Name required, 3–100 characters
- Description required, max 500 characters
- Price > 0
- StockQuantity >= 0
- At least one positive, unique category ID; all IDs must exist in the database

Category:

- Name required, 2–100 characters, unique (case-insensitive)
- Description max 500 characters

Order:

- CustomerId > 0
- OrderDate required and realistic
- `items` must contain at least one selection
- Each item: ProductId > 0, Quantity > 0 (max 10,000)
- Every ProductId must exist
- The same ProductId cannot appear twice; increase its quantity instead
- `orderValue` is computed server-side and cannot be supplied by the client

Query DTOs also validate pagination, price/value ranges, date order, and sort
fields so invalid requests return `400` before hitting the database.

## Duplicate order processing

`OrderService.RemoveDuplicateOrders` keeps only the newest order per customer:

```csharp
public IEnumerable<Order> RemoveDuplicateOrders(IEnumerable<Order> orders)
```

- Groups by `CustomerId`
- Keeps the latest `OrderDate` (ties broken by the higher `Id`)
- Returns one order per customer, ordered by `CustomerId`
- Returns an empty sequence for `null` or empty input

Time complexity is **O(n)** on average because each order is visited once and
dictionary lookups are amortised O(1). Space complexity is O(k), where `k` is the
number of distinct customers.

### Endpoint

`GET /api/orders/unique` exposes the method through the API. It loads the stored
orders and returns one row per customer — the most recent order:

```json
[
  {
    "id": 2,
    "customerId": 101,
    "orderValue": 900,
    "orderDate": "2026-01-05T10:00:00Z",
    "items": [
      {
        "id": 8,
        "productId": 1,
        "productName": "iPhone 15",
        "quantity": 1,
        "unitPrice": 900,
        "lineTotal": 900
      }
    ]
  }
]
```

The controller only calls `IOrderService.GetUniqueOrdersAsync`; the service loads
orders through the repository and runs `RemoveDuplicateOrders` before returning
DTOs.

## Database indexes

Configured in `ApplicationDbContext` and created by the migration:

- `Products.Name` (filter/search)
- `Products.CreatedAt` (default sort)
- `Categories.Name` unique (uniqueness + lookup)
- `Orders.CustomerId` (customer filter / duplicate grouping)
- `Orders.OrderDate` (date-range filter and sort)
- `OrderItems.OrderId` (order -> item lookup)
- `OrderItems.ProductId` (order-history check before product delete)
- `ProductCategories.CategoryId` (category filter)

## Frontend note

The API is CORS-enabled and listens on `http://localhost:5000`, which matches
the client's default Axios base URL (`http://localhost:5000/api`).

The existing client mock types are not identical to this API contract:

- Product/category list endpoints return a `PagedResult` envelope (`data`, not a
  raw array).
- Product `categories` are `{ id, name }` objects, not strings.
- Orders use the API's `customerId` / `orderValue` / `orderDate` model and
  include an `items` array. When creating/updating an order, send
  `items: [{ productId, quantity }]`; `orderValue` is calculated by the API and
  only appears in responses.

When switching the client from mock fallback to the real API, map those
responses in `client/src/services/*.service.ts` (for example,
`response.data.data` for lists and `response.data.data` for single resources).
