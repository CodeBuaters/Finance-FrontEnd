# FinSight Frontend

[![Frontend CI](https://github.com/CodeBuaters/Finance-FrontEnd/actions/workflows/frontend-ci.yml/badge.svg)](https://github.com/CodeBuaters/Finance-FrontEnd/actions/workflows/frontend-ci.yml)

**FinSight** is a personal finance web application that helps users keep track of their income, expenses and budgets. Users can import bank transactions from a CSV file, have them categorized, set monthly budgets per category and follow their spending on a customizable dashboard. Users can also form a family and view a shared dashboard of the whole family's finances.

This repository contains the React + TypeScript frontend. The REST API lives in the [Finance-BackEnd](https://github.com/CodeBuaters/Finance-BackEnd) repository.

FinSight is developed as part of the Software Project 2 course at Haaga-Helia University of Applied Sciences.

## Links

| What | Link |
| --- | --- |
| Backlog (GitHub Projects) | https://github.com/orgs/CodeBuaters/projects/2/views/1 |
| Frontend (production) | https://finance-frontend-ztla.onrender.com/ |
| Backend (production) | https://finance-back-end-codebuaters.2.rahtiapp.fi |
| Swagger documentation | https://finance-back-end-codebuaters.2.rahtiapp.fi/swagger-ui/index.html |
| Backend repository | https://github.com/CodeBuaters/Finance-BackEnd |

## Features

* **Authentication** – registration, login and logout with JWT tokens.
* **Dashboard** – income, expenses, balance and savings of the current month, monthly spending chart, expenses by category, recent transactions and budget progress. Widgets can be reordered (drag and drop), resized, hidden and configured, and the layout is saved to the user's profile.
* **Transactions** – list with search, filtering, sorting and pagination; creating, editing and deleting transactions.
* **CSV import** – upload a bank statement CSV file, preview the parsed and automatically categorized transactions and save them.
* **Budgets** – monthly budgets per category and progress towards them.
* **Categories** – shared default categories plus the user's own categories.
* **Family** – create a family or join one with an invite code, and switch the dashboard between personal and family data.
* **Settings** – edit the user profile.

## Technologies

* **Language:** TypeScript
* **Framework:** [React 19](https://react.dev/) with [Vite](https://vite.dev/) as the build tool
* **Routing:** React Router
* **Server state and HTTP:** TanStack Query, Axios
* **Forms and validation:** React Hook Form, Zod
* **Styling and UI:** Tailwind CSS, Lucide icons
* **Charts:** Recharts
* **Drag and drop:** dnd-kit
* **Linting:** Oxlint
* **CI:** GitHub Actions (tests, lint and build on every pull request to `main`)
* **Hosting:** Render (frontend), CSC Rahti (backend)

The backend is built with Java and Spring Boot. See the [backend README](https://github.com/CodeBuaters/Finance-BackEnd) for details.

## Automated tests

The frontend tests are written with [Vitest](https://vitest.dev/) and [React Testing Library](https://testing-library.com/docs/react-testing-library/intro/), and they run in a jsdom environment. Backend calls are mocked with `vi.mock`, so the tests do not need a running backend.

| Test type | What is tested | Location |
| --- | --- | --- |
| Unit tests | Utility functions (currency formatting, dashboard layout, user helpers) | `src/Utils/tests` |
| Unit tests | API service functions, with the Axios instance mocked | `src/Services/tests` |
| Component tests | Pages and components rendered with React Testing Library: dashboard, transactions (listing, sorting, create/edit/delete), budgets, budget progress and user context | `src/Pages/tests`, `src/Components/*/tests`, `src/Context/tests` |

The tests are run automatically in GitHub Actions on every push and pull request to `main`.

## Getting started

### Prerequisites

* Node.js 22 or newer
* npm
* A running backend, either locally (see the [backend README](https://github.com/CodeBuaters/Finance-BackEnd)) or the production backend

### 1. Clone the repository

```bash
git clone https://github.com/CodeBuaters/Finance-FrontEnd.git
cd Finance-FrontEnd
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure the backend URL

Create a `.env` file in the project root. The value is the backend's base URL without `/api`:

```env
VITE_API_URL=http://localhost:8080
```

`.env.production` points the production build to the Rahti backend.

### 4. Start the development server

```bash
npm run dev
```

The application runs at http://localhost:5173.

### Commands

```bash
npm run dev            # Start the development server
npm run test           # Run the tests in watch mode
npm run test -- --run  # Run the tests once (as in CI)
npm run lint           # Lint the project with Oxlint
npm run build          # Type check and create a production build in dist/
npm run preview        # Preview the production build locally
```

## Data model

The data is stored in a PostgreSQL database managed by the backend. The application has five entities:

* **User** – an application user. A user can belong to at most one family and stores their dashboard layout as JSON.
* **Transaction** – an income, expense or transfer of a user. A transaction can have a category.
* **Category** – used to classify transactions and budgets. A category is either a shared default category (no user) or a user's own category.
* **Budget** – a user's monthly spending limit for one category. A user can have only one budget per category per month.
* **Family** – a group of users who share their dashboard. Users join a family with its unique invite code.

```mermaid
erDiagram
    FAMILY |o--o{ USER : contains
    USER ||--o{ TRANSACTION : owns
    USER |o--o{ CATEGORY : creates
    USER ||--o{ BUDGET : owns
    CATEGORY |o--o{ TRANSACTION : categorizes
    CATEGORY ||--o{ BUDGET : has

    USER {
        Long id PK
        String username UK
        String firstName
        String lastName
        String email UK
        String passwordHash
        LocalDateTime createdAt
        String dashboardLayout
        Long family_id FK
    }

    FAMILY {
        Long id PK
        String name
        String code UK
    }

    TRANSACTION {
        Long id PK
        BigDecimal amount
        LocalDate transactionDate
        String merchant
        String description
        TransactionType transactionType
        Long category_id FK
        Long user_id FK
    }

    CATEGORY {
        Long id PK
        String name
        Long user_id FK
    }

    BUDGET {
        Long id PK
        Long category_id FK
        BigDecimal amount
        String budget_month
        Long user_id FK
    }
```

`TransactionType` is one of `INCOME`, `EXPENSE` or `TRANSFER`, and `budget_month` is in the format `YYYY-MM`. The full description of the tables and their constraints is in the backend's [DATA_MODEL.md](https://github.com/CodeBuaters/Finance-BackEnd/blob/main/DATA_MODEL.md).

## Project structure

```text
src
├── Components   # Reusable components grouped by feature (dashboard, transactions, budget, ...)
├── Context      # React context for the logged-in user
├── Hooks        # Data fetching hooks built on TanStack Query
├── Layouts      # Layouts for the authentication pages and the application
├── Pages        # One component per route
├── Router       # Routes and route protection
├── Services     # Axios instance and backend API calls
├── Types        # TypeScript types for the API data
└── Utils        # Helper functions
```

## Development workflow

* Create feature branches from `develop`.
* Open a pull request to `develop` and get it reviewed before merging.
* `develop` is merged to `main` for releases.

## License

This project is licensed under the MIT License. See the [LICENSE](LICENSE) file for details.
