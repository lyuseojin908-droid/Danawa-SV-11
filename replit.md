# Danawa Auto Surge Radar

## Overview

A web application that analyzes and displays "surge" models from Danawa automotive sales data. The dashboard scrapes monthly car sales records from Danawa (Korea's automotive data aggregator) and calculates which models are experiencing significant sales increases compared to the previous month. Users can filter by domestic/import vehicles, adjust minimum sales thresholds, and view detailed statistics for each model.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript
- **Routing**: Wouter (lightweight React router)
- **State Management**: TanStack React Query for server state
- **UI Components**: shadcn/ui component library built on Radix UI primitives
- **Styling**: Tailwind CSS with CSS variables for theming (light/dark mode support)
- **Build Tool**: Vite

The frontend is a single-page dashboard application located in `client/src/`. The main page (`pages/dashboard.tsx`) displays car sales data in a card grid with filtering capabilities.

### Backend Architecture
- **Framework**: Express.js with TypeScript
- **Runtime**: Node.js with tsx for TypeScript execution
- **API Design**: RESTful endpoints under `/api/`

Key endpoints:
- `GET /api/radar` - Fetches radar data for a specific month and nation (domestic/export)
- `GET /api/health` - Health check endpoint

### Data Scraping
The `server/danawa-scraper.ts` module handles scraping Danawa's automotive sales pages. It:
1. Constructs URLs for domestic or import vehicle data by month
2. Parses HTML tables to extract sales records
3. Calculates derived metrics (month-over-month change, rank change, surge score)

### Data Storage
Currently uses in-memory storage (`server/storage.ts` with `MemStorage` class). Data is cached with a 6-hour TTL before re-fetching from Danawa. The codebase includes Drizzle ORM configuration for PostgreSQL, indicating planned database persistence.

### Shared Types
The `shared/schema.ts` file defines TypeScript interfaces and Zod schemas shared between frontend and backend:
- `CarSalesRecord` - Individual car model sales data
- `RadarData` - Collection of records with metadata
- `FilterOptions` - User filter preferences

### Build Process
- Development: `npm run dev` runs Vite dev server with Express backend
- Production: `npm run build` uses esbuild for server bundling and Vite for client, outputting to `dist/`
- Database: `npm run db:push` for Drizzle schema migrations

## External Dependencies

### Database
- **PostgreSQL** - Configured via `DATABASE_URL` environment variable
- **Drizzle ORM** - Database toolkit with `drizzle-kit` for migrations
- **connect-pg-simple** - PostgreSQL session store (available but sessions not currently implemented)

### Data Source
- **Danawa Auto** (`auto.danawa.com`) - Korean automotive data aggregator
  - Domestic models: `/auto/?Month=YYYY-MM-00&Nation=domestic&Tab=Model&Work=record`
  - Import models: `/auto/?Month=YYYY-MM-00&Nation=export&Tab=Model&Work=record`
  - Data updates: Domestic on 1st of month, Import around 15th

### UI Framework
- **Radix UI** - Headless component primitives (dialogs, dropdowns, tooltips, etc.)
- **shadcn/ui** - Pre-styled component library using Radix
- **Lucide React** - Icon library
- **Embla Carousel** - Carousel component
- **Recharts** - Charting library (available, not currently used)

### Development Tools
- **Vite** - Frontend build tool with HMR
- **Replit plugins** - Error overlay, cartographer, dev banner for Replit environment