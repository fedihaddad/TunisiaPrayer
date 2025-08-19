# Prayer Times Application

## Overview

This is a modern Islamic prayer times application designed specifically for Tunisia. The application provides accurate prayer times based on user location or selected city, featuring a beautiful user interface with real-time countdown to the next prayer, prayer schedule display, and location-based services.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

The application uses a modern React-based frontend with the following key architectural decisions:

- **React 18** with TypeScript for type safety and modern development practices
- **Vite** as the build tool for fast development and optimized production builds
- **Tailwind CSS** with a custom design system based on shadcn/ui components for consistent styling
- **TanStack React Query** for efficient server state management and caching
- **Wouter** as a lightweight routing solution instead of React Router
- **Client-side rendering** with no server-side rendering requirements

### Backend Architecture

The backend follows a RESTful Express.js architecture:

- **Express.js** server with TypeScript for API endpoints
- **In-memory storage** using Map data structures for development/testing
- **Modular route structure** with centralized error handling
- **Prayer time calculations** using simplified Islamic astronomical calculations
- **Location services** supporting both GPS coordinates and city-based lookups
- **Pre-populated data** for major Tunisian cities

### Data Storage Solutions

The application uses a hybrid storage approach:

- **In-memory storage** for current implementation with an interface-based design
- **Drizzle ORM** configuration ready for PostgreSQL migration
- **Neon Database** integration prepared via environment variables
- **Schema-first approach** using Drizzle with Zod validation
- **Database migrations** support through Drizzle Kit

### Authentication and Authorization

Currently no authentication system is implemented. The application is designed as a public utility service with no user accounts or personal data storage requirements.

### Component Architecture

The frontend uses a component-based architecture with:

- **Custom hooks** for geolocation, prayer times, countdown logic, and mobile detection
- **Reusable UI components** based on Radix UI primitives with Tailwind styling
- **Feature-specific components** for prayer cards, location modals, and countdown displays
- **Responsive design** with mobile-first approach using Tailwind breakpoints

## External Dependencies

### Third-party Services

- **Geolocation API** - Browser-native geolocation for automatic location detection
- **Neon Database** - PostgreSQL-compatible serverless database (configured but not actively used)

### UI and Styling Libraries

- **Radix UI** - Headless UI primitives for accessibility and keyboard navigation
- **Tailwind CSS** - Utility-first CSS framework with custom color palette
- **Lucide React** - Icon library for consistent iconography
- **shadcn/ui** - Pre-built component library built on Radix UI and Tailwind

### Development and Build Tools

- **Vite** - Frontend build tool with React plugin and development server
- **TypeScript** - Type checking and enhanced development experience
- **Drizzle Kit** - Database schema management and migrations
- **ESBuild** - Fast bundling for server-side code

### Prayer Time Calculation

The application implements custom Islamic prayer time calculations rather than relying on external APIs:

- **Astronomical calculations** using Julian day and solar declination formulas
- **Muslim World League method** parameters specifically tuned for Tunisia
- **Timezone handling** for Tunisia (UTC+1)
- **Date formatting** utilities using date-fns library

### State Management

- **TanStack React Query** - Server state management with caching, background updates, and error handling
- **React Context** - Local state management for UI state like modals and selections
- **Custom hooks** - Encapsulated state logic for geolocation, countdown timers, and prayer calculations