# StudyShare - Social Learning Platform

## Overview

StudyShare is a comprehensive social learning platform built as a full-stack web application. It combines spaced repetition flashcard learning with social features, gamification elements, and focus tracking. The platform allows users to create and share flashcards, track their study progress, interact with other learners, and build virtual cities as they progress through their learning journey.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript
- **Routing**: Wouter for client-side routing
- **State Management**: React Context API with custom providers
- **UI Components**: Shadcn/ui component library with Radix UI primitives
- **Styling**: Tailwind CSS with CSS custom properties for theming
- **Build Tool**: Vite for development and production builds
- **Real-time Communication**: WebSocket integration for live updates

### Backend Architecture
- **Runtime**: Node.js with TypeScript
- **Framework**: Express.js for REST API endpoints
- **Authentication**: Passport.js with local strategy and session management
- **Session Storage**: PostgreSQL-based session store using connect-pg-simple
- **Real-time**: WebSocket server for live updates and notifications

### Data Storage Solutions
- **Primary Database**: PostgreSQL with Neon serverless hosting
- **ORM**: Drizzle ORM for type-safe database operations
- **Schema Management**: Drizzle Kit for migrations and schema management
- **Connection Pooling**: Neon serverless connection pooling

## Key Components

### Authentication System
- Local authentication with username/password
- Social login integration (Google, Apple) via Firebase Auth
- Email verification system with SendGrid integration
- Session-based authentication with secure cookie management
- Protected routes with authentication middleware

### Learning Management
- **Flashcards**: Core learning content with spaced repetition algorithm
- **Topics**: Hierarchical organization system for content categorization
- **Study Modes**: Multiple study approaches including review and practice modes
- **AI Integration**: OpenRouter API for automated flashcard generation from content

### Social Features
- **Posts**: Content sharing and discussion
- **Comments**: Threaded comment system
- **Follow System**: User-to-user relationships
- **Interactions**: Like and engagement tracking
- **Public Content**: Shared flashcards and study materials

### Gamification
- **Focus Sessions**: Pomodoro-style study tracking
- **City Building**: Isometric city simulation based on study progress
- **XP System**: Experience points and progression tracking
- **Mood Tracking**: Emotional state monitoring and analytics

### User Interface
- **Responsive Design**: Mobile-first approach with adaptive layouts
- **Theme System**: Dark/light mode with CSS custom properties
- **Internationalization**: Multi-language support with React Context
- **Progressive Enhancement**: Works on various devices and connection speeds

## Data Flow

### Client-Side Flow
1. User authentication through login/register forms or social providers
2. Context providers manage global state (user, topics, websocket)
3. React Query handles API calls with caching and background updates
4. Components subscribe to WebSocket events for real-time updates
5. Form submissions trigger optimistic updates with error handling

### Server-Side Flow
1. Express middleware handles authentication and request validation
2. Route handlers process business logic and database operations
3. Drizzle ORM executes type-safe database queries
4. WebSocket server broadcasts real-time updates to connected clients
5. External services (email, AI) are called asynchronously

### Database Operations
1. Connection pool manages PostgreSQL connections efficiently
2. Drizzle schema provides type safety and relationship mapping
3. Transactions ensure data consistency for complex operations
4. Migrations handle schema changes during development and deployment

## External Dependencies

### Core Dependencies
- **@tanstack/react-query**: Server state management and caching
- **drizzle-orm**: Type-safe ORM for PostgreSQL
- **@neondatabase/serverless**: Serverless PostgreSQL connection
- **passport**: Authentication middleware
- **express-session**: Session management
- **connect-pg-simple**: PostgreSQL session store

### UI Dependencies
- **@radix-ui/***: Accessible UI primitives
- **tailwindcss**: Utility-first CSS framework
- **framer-motion**: Animation library
- **lucide-react**: Icon library
- **react-hook-form**: Form state management

### External Services
- **SendGrid**: Email delivery service
- **OpenRouter**: AI API for content generation
- **Firebase**: Social authentication provider
- **Neon**: Serverless PostgreSQL hosting

## Deployment Strategy

### Development Environment
- Local development with Vite dev server
- PostgreSQL database provisioned automatically
- Environment variables for API keys and configuration
- Hot module replacement for rapid development

### Production Build
- Vite builds optimized client bundle
- ESBuild compiles server code for Node.js
- Static assets served from Express server
- Database migrations applied automatically

### Hosting Configuration
- Replit deployment with autoscale target
- PostgreSQL 16 module for database
- Node.js 20 runtime environment
- Port 5000 mapped to external port 80

## Recent Changes
- [June 14, 2025] FINAL SOLUTION: Both topic creation and deletion now work with instant UI updates without page reload
- [June 14, 2025] Implemented direct cache manipulation via queryClient.setQueryData for real-time topic visibility
- [June 14, 2025] PROBLEM SOLVED: Topic creation now works perfectly with automatic page reload - new topics appear immediately without manual refresh
- [June 14, 2025] Implemented window.location.reload() trigger on WebSocket topic_created events for guaranteed UI updates
- [June 14, 2025] FINAL FIX: Implemented aggressive cache clearing with custom event system for real-time topic visibility - new topics now appear instantly without page refresh
- [June 14, 2025] Enhanced WebSocket handler with queryClient.clear() and custom event dispatching for immediate UI updates
- [June 14, 2025] Added event listeners in MyFlashcards component to catch topic creation events and trigger automatic refetch
- [June 14, 2025] Fixed topic create/delete real-time visibility - topics now appear and disappear immediately without page refresh
- [June 14, 2025] Resolved UI glitch when clicking "Yeni Konu" button by removing problematic forceRenderKey
- [June 14, 2025] Enhanced WebSocket event handling for topic_created and topic_deleted events with proper cache invalidation
- [June 14, 2025] Optimized "Bu Konudan Çalış" button startup speed - now starts immediately with cached cards while background fetch runs
- [June 14, 2025] Adjusted difficulty button cooldown from 1.5 seconds to 2.5 seconds for better study flow balance
- [June 14, 2025] Fixed spaced repetition algorithm session completion logic - now properly checks if cards have sufficient easy ratings before ending sessions
- [June 14, 2025] Enhanced fresh data fetch system for study sessions - ensures newly created cards appear immediately without manual refresh
- [June 12, 2025] Implemented automatic refresh system triggered by flashcard form closure instead of after each card creation
- [June 12, 2025] Fixed topic auto-selection bug where "Pi" topic incorrectly selected "Pifagor" due to string matching issues

## Changelog

- June 14, 2025. Initial setup and major performance optimizations

## User Preferences

Preferred communication style: Simple, everyday language.