# EliteWear POS — Premium Men's Wear Billing & Inventory Management System

EliteWear POS is an enterprise-grade, visually stunning Men's Wear POS Billing & Inventory Management System. It uses a modern glassmorphic interface inspired by Apple's retail experience and is optimized for premium retail stores (comparable to systems used by Peter England, Levi's, Raymond, etc.).

---

## Technical Stack

- **Frontend**: React 19, TypeScript, Vite, Tailwind CSS, Framer Motion, Recharts, Lucide Icons.
- **Backend**: Java 21, Spring Boot 3, Spring Data JPA, Spring Security, JWT (jjwt), Hibernate.
- **Database**: MySQL 8.
- **Orchestration**: Docker, Docker Compose, Nginx.

---

## System Setup & Running Instructions

### Option 1: Running with Docker Compose (Recommended)
This runs the database, backend Spring Boot API, and frontend Nginx client altogether:

1. Make sure you have Docker installed and running.
2. In the project root, run:
   ```bash
   docker-compose up --build
   ```
3. Once running, access the POS system at:
   - **POS Terminal Client**: `http://localhost:3000`
   - **Backend API Docs**: `http://localhost:8080/api`

---

### Option 2: Running Locally for Development

#### 1. Database Setup
- Ensure MySQL 8 is running locally.
- Create a database named `elitewear_pos`.
- The database schema and seed data inside `backend/src/main/resources/schema.sql` will automatically run when the backend starts.

#### 2. Running Backend (Spring Boot)
- Navigate to the `backend` folder.
- Execute:
   ```bash
   mvn spring-boot:run
   ```
- The backend will start on port `8080` (context path `/api`).

#### 3. Running Frontend (Vite Client)
- Navigate to the `frontend` folder.
- Install node modules:
   ```bash
   npm install
   ```
- Start the Vite development proxy server:
   ```bash
   npm run dev
   ```
- The client will run on `http://localhost:3000` and proxy API calls to port `8080`.

---

## Default Testing Credentials

Use these roles to sign in:

| Role | Username | Password |
| :--- | :--- | :--- |
| **Administrator** | `admin` | `password123` |
| **Store Manager** | `manager` | `password123` |
| **Cashier / Staff** | `cashier` | `password123` |

---

## Seeded Product Barcode Cheat-sheet for Billing Scan Simulation

In the POS billing screen, click the **Barcode Scan icon** (next to the search bar) and enter these mock barcodes to simulate rapid scanning additions to the active cart:

1. **Louis Philippe Formal White Shirt** (Size 38, White) -> `8901234560012`
2. **Allen Solly Checked Casual Shirt** (Size M, Navy Blue) -> `8901234560029`
3. **Raymond Premium Navy Blazer** (Size 40, Navy Blue) -> `8901234560036`
4. **Levi's 511 Slim Fit Jeans** (Size 32, Indigo) -> `8901234560043`
5. **Peter England Formal Black Trouser** (Size 30, Black) -> `8901234560050`
