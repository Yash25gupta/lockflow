# MorticeFlow - Manufacturing Management System

## Overview

MorticeFlow is a comprehensive manufacturing workflow management system specifically designed for mortice lock production. The application tracks orders through a complete manufacturing pipeline from casting check through dispatch, with real-time quantity monitoring, inventory management, and comprehensive reporting capabilities. Built as a full-stack web application, it provides an intuitive interface for managing designs, orders, casting inventory, and production workflow stages.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript using Vite for build tooling
- **UI Library**: Shadcn/ui components built on Radix UI primitives with Tailwind CSS for styling
- **Routing**: Wouter for client-side routing (lightweight alternative to React Router)
- **State Management**: TanStack Query (React Query) for server state management and caching
- **Forms**: React Hook Form with Zod validation for type-safe form handling
- **Styling**: Tailwind CSS with custom design tokens and Inter font family

### Backend Architecture
- **Runtime**: Node.js with Express.js framework
- **Language**: TypeScript with ES modules
- **API Design**: RESTful API with JSON responses
- **Storage**: In-memory storage implementation with interface for future database integration
- **Validation**: Zod schemas for request/response validation shared between client and server

### Data Management
- **ORM**: Drizzle ORM configured for PostgreSQL (currently using in-memory storage)
- **Database**: PostgreSQL with Neon database provider (configured but not yet implemented)
- **Schema**: Strongly typed database schema with Zod validation integration
- **Migrations**: Drizzle Kit for database schema migrations

### Shared Type System
- **Schema Location**: `/shared/schema.ts` contains all database tables and validation schemas
- **Type Safety**: Full type safety between frontend and backend using shared TypeScript types
- **Validation**: Unified validation using Zod schemas that generate both TypeScript types and runtime validation

### Manufacturing Workflow
The system models a 7-stage manufacturing process:
1. **Casting Check**: Initial quality inspection of cast components
2. **Polishing**: Surface finishing and preparation
3. **Electroplating**: Metal coating application
4. **Lacquer**: Protective coating application
5. **Assembly**: Component assembly and testing
6. **Dispatch**: Packaging and shipping preparation
7. **Completed**: Final delivery confirmation

### Key Features
- **Order Management**: Create, track, and update manufacturing orders with customer details
- **Design Catalog**: Manage product designs with specifications and categorization
- **Inventory Tracking**: Monitor casting inventory levels with reorder alerts
- **Workflow Progression**: Track orders through manufacturing stages with quantity monitoring
- **Quality Control**: Record rejected quantities at each stage with detailed tracking
- **Reporting**: Comprehensive analytics on production metrics, rejection rates, and stage performance

## External Dependencies

### Core Framework Dependencies
- **React Ecosystem**: React 18, React DOM, React Hook Form for component architecture
- **TypeScript**: Full TypeScript implementation for type safety
- **Vite**: Modern build tool with HMR and optimized production builds

### UI and Styling
- **Radix UI**: Comprehensive primitive component library for accessibility
- **Tailwind CSS**: Utility-first CSS framework with custom design system
- **Lucide React**: Icon library for consistent iconography
- **Class Variance Authority**: Type-safe variant handling for components

### Backend Infrastructure
- **Express.js**: Web application framework for API endpoints
- **Drizzle ORM**: Type-safe SQL ORM with PostgreSQL support
- **Neon Database**: Serverless PostgreSQL hosting platform
- **Connect PG Simple**: PostgreSQL session store for Express

### Development Tools
- **Zod**: Schema validation and TypeScript type generation
- **ESBuild**: Fast JavaScript bundler for production builds
- **TSX**: TypeScript execution engine for development server
- **PostCSS**: CSS processing with Autoprefixer

### Hosting and Deployment
- **Replit Integration**: Configured for Replit development environment
- **Environment Variables**: Database connection and configuration management
- **Production Build**: Optimized bundling for client and server code