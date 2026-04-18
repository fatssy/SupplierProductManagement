# SPM — Supplier & Product Management System

Full-stack CRUD application built with:

- **Backend**: C# .NET 8 · Clean Architecture · CQRS (MediatR) · EF Core · PostgreSQL
- **Frontend**: React 18 · TypeScript · RTK Query · React Router v6 · i18n (EN/TR)

---

## Architecture

```
SupplierProductManagement/
├── src/
│   ├── backend/
│   │   ├── SupplierProduct.Domain/          # Entities, Value Objects, Domain Exceptions
│   │   │   ├── Common/BaseEntity.cs
│   │   │   ├── Entities/Product.cs
│   │   │   ├── Entities/Supplier.cs
│   │   │   └── Exceptions/DomainException.cs
│   │   │
│   │   ├── SupplierProduct.Application/     # CQRS Commands & Queries (MediatR)
│   │   │   ├── Products/
│   │   │   │   ├── Commands/CreateProduct/
│   │   │   │   ├── Commands/UpdateProduct/
│   │   │   │   ├── Commands/DeleteProduct/
│   │   │   │   └── Commands/UploadProductsCsv/
│   │   │   │   ├── Queries/GetProducts/
│   │   │   │   └── Queries/GetProductById/
│   │   │   ├── Suppliers/                   # (same structure)
│   │   │   ├── Common/
│   │   │   │   ├── Behaviors/ValidationBehavior.cs   # FluentValidation pipeline
│   │   │   │   ├── Interfaces/IRepositories.cs
│   │   │   │   └── Interfaces/ICsvParserService.cs
│   │   │   └── DTOs/
│   │   │
│   │   ├── SupplierProduct.Infrastructure/  # EF Core, Repositories, CSV Parser
│   │   │   ├── Persistence/
│   │   │   │   ├── AppDbContext.cs
│   │   │   │   ├── UnitOfWork.cs
│   │   │   │   ├── Configurations/EntityConfigurations.cs
│   │   │   │   └── Repositories/{Product,Supplier}Repository.cs
│   │   │   └── CSV/CsvParserService.cs      # Zero-dependency RFC 4180 parser
│   │   │
│   │   ├── SupplierProduct.API/             # ASP.NET Core Web API
│   │   │   ├── Controllers/{Products,Suppliers}Controller.cs
│   │   │   ├── Middleware/GlobalExceptionMiddleware.cs
│   │   │   └── Program.cs
│   │   │
│   │   └── SupplierProduct.Shared/          # Result<T>, PagedResult<T>
│   │
│   └── frontend/
│       └── src/
│           ├── store/
│           │   ├── api/{products,suppliers}Api.ts   # RTK Query endpoints
│           │   └── slices/unsavedChangesSlice.ts    # Routing guard state
│           ├── hooks/
│           │   ├── useUnsavedGuard.ts               # Navigation guard
│           │   └── useTableState.ts                 # Sort/filter/page state
│           ├── components/
│           │   ├── layout/AppShell.tsx              # Sidebar + guard dialog
│           │   ├── common/{Pagination,SearchFilter,ConfirmDialog,Toast}.tsx
│           │   ├── csv/CsvUploadDialog.tsx           # Lazy-loaded
│           │   ├── products/ProductDetailPanel.tsx   # Lazy-loaded split panel
│           │   └── suppliers/SupplierDetailPanel.tsx # Lazy-loaded split panel
│           ├── pages/{Home,Products,Suppliers}Page.tsx
│           ├── i18n/locales/{en,tr}.json
│           └── styles/{global,layout}.css
└── SupplierProduct.sln
```

---

## Quick Start

### Prerequisites
- .NET 8 SDK
- Node.js 20+
- PostgreSQL 15+

### Backend

```bash
cd src/backend/SupplierProduct.API

# Update connection string in appsettings.json
# Then run migrations
dotnet ef database update --project ../SupplierProduct.Infrastructure

# Start API
dotnet run
# → https://localhost:5000
# → Swagger: https://localhost:5000/swagger
```

### Frontend

```bash
cd src/frontend
npm install
npm run dev
# → http://localhost:5173
```

---

## Key Design Decisions

| Feature | Implementation |
|---|---|
| **CQRS** | MediatR with one Command/Query per folder |
| **Validation** | FluentValidation pipeline behavior (runs before handlers) |
| **CSV Parser** | Zero external-library RFC 4180 parser in Infrastructure |
| **Batch Save** | Frontend accumulates edits, sends individual API calls in sequence |
| **Split View** | CSS Grid with animated panel, lazy-loaded detail components |
| **Routing Guard** | Redux slice + `tryNavigate()` intercepts nav, shows confirm dialog |
| **i18n** | i18next + browser language detector, EN/TR toggle in header |
| **Error handling** | Global exception middleware → structured JSON responses |
| **Caching** | RTK Query tag-based invalidation (no stale data after mutations) |

---

## API Endpoints

### Products
| Method | URL | Description |
|---|---|---|
| GET | `/api/products` | Paginated list (search, sort, filter) |
| GET | `/api/products/{id}` | Single product |
| POST | `/api/products` | Create |
| PUT | `/api/products/{id}` | Update |
| DELETE | `/api/products/{id}` | Delete |
| POST | `/api/products/csv/validate` | Validate CSV without importing |
| POST | `/api/products/csv/import` | Validate + import CSV |

### Suppliers
Same structure under `/api/suppliers`.

---

## CSV Format

### Products (`products_template.csv`)
```
name,description,price,stock,category,supplierEmail
Widget A,A great widget,29.99,150,Electronics,supplier@example.com
```

### Suppliers (`suppliers_template.csv`)
```
name,email,phone,address
ACME Corp,acme@example.com,+1 555 000 0000,"100 Main St, NY"
```
