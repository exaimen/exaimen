# StudyShare - Social Learning Platform

## Overview
StudyShare is a full-stack social learning platform integrating spaced repetition flashcards with social features, gamification, and focus tracking. It enables users to create and share flashcards, monitor study progress, interact with other learners, and build virtual cities based on their learning achievements. The vision is to create an engaging and comprehensive environment for collaborative and gamified learning experiences.

## User Preferences
Preferred communication style: Simple, everyday language.
User language: Turkish/Azerbaijani
Critical rule: "HİÇBİR ŞEKİLDE ALGORİTMA VE YA SİSTEMLERİ BOZMA!" - Never break any algorithms, design, or systems
Privacy requirement: Each user must only see their own shared topics in their profile
Layout preference: 2x2 grid system for both Explore and Profile sections
Performance requirement: Instant response for like/save buttons - optimistic updates mandatory
UI consistency: Red hearts for likes, white bookmarks for saves across all components
Session continuation: "ŞİMDİLİK HERŞEYİ HATIRLA! İNŞƏALLAH YARIN DEVAM EDERİZ OLUR MU?" - Remember everything for tomorrow's continuation
Globe game preference: Candy Crush style scroll mechanics, infinite downward movement, touch and mouse drag support, visual feedback with scroll position tracking
Mobile optimization: Completely prevent horizontal scrolling on City page, maintain vertical scroll only for map progression
Card design preferences: Compact card sizing (w-20 h-14 for normal, w-24 h-16 for highlighted), simplified naming convention for better UI fit, distinct icons to avoid visual confusion between similar features
Galactic Age completion: All 5 cards successfully implemented with proper XP values (920, 940, 960, 980, 1000), database synchronized, progress tracking fixed
Session continuation: "Əla! hər şeyi xatırla, sabah davam edərik, İnşəAllah!" - Remember everything for tomorrow's continuation

## System Architecture

### Frontend
- **Framework**: React 18 with TypeScript
- **Routing**: Wouter
- **State Management**: React Context API
- **UI Components**: Shadcn/ui, Radix UI
- **Styling**: Tailwind CSS, CSS custom properties
- **Build Tool**: Vite
- **Real-time**: WebSocket integration

### Backend
- **Runtime**: Node.js with TypeScript
- **Framework**: Express.js (REST API)
- **Authentication**: Passport.js (local strategy, session management), Firebase Auth (Google, Apple)
- **Session Storage**: PostgreSQL via connect-pg-simple
- **Real-time**: WebSocket server

### Data Storage
- **Primary Database**: PostgreSQL (Neon serverless)
- **ORM**: Drizzle ORM
- **Schema Management**: Drizzle Kit

### Key Features
- **Authentication**: Local and social login, email verification, secure session management.
- **Learning Management**: Spaced repetition flashcards, hierarchical topics, multiple study modes, AI-driven flashcard generation.
- **Social Features**: Posts, comments, follow system, likes, public content sharing.
- **Gamification**: Pomodoro-style focus sessions, isometric city building linked to study progress, XP system, mood tracking.
- **User Interface**: Responsive design, dark/light theme, internationalization support, progressive enhancement.
- **City Progression**: Multi-age civilization game with scrollable map sections, road connections, footprint animations, and position-based feature placement.

### Data Flow
- **Client-Side**: User authentication, state management with Context, API calls with React Query (caching), WebSocket event subscription, optimistic UI updates.
- **Server-Side**: Express middleware for authentication/validation, business logic, Drizzle ORM for database operations, WebSocket server for real-time updates, asynchronous calls to external services.
- **Database Operations**: Connection pooling, type-safe schema, transactional integrity, automated migrations.

## External Dependencies

### Core
- **@tanstack/react-query**: Server state management
- **drizzle-orm**: Type-safe ORM
- **@neondatabase/serverless**: Serverless PostgreSQL connection
- **passport**: Authentication middleware
- **express-session**: Session management
- **connect-pg-simple**: PostgreSQL session store

### UI
- **@radix-ui/***: Accessible UI primitives
- **tailwindcss**: CSS framework
- **framer-motion**: Animation library
- **lucide-react**: Icon library
- **react-hook-form**: Form state management

### Services
- **SendGrid**: Email delivery
- **OpenRouter**: AI API (for content generation)
- **Firebase**: Social authentication provider
- **Neon**: Serverless PostgreSQL hosting

## Recent Changes (August 2, 2025)
- ✅ Galactic Age completely finalized with all 5 cards operational
- ✅ Card content updated: Laniakea Protocol, First Quantum Disagreement, Andromeda Port, Multicivilization Agreement, Dark Energy
- ✅ XP system synchronized: database and UI now consistent (920, 940, 960, 980, 1000 XP)
- ✅ Progress tracking fixed: 4800/4800 total XP calculation correct
- ✅ Visual consistency: card badges match modal window XP values
- ✅ Background integration: galactic space theme successfully applied
- ✅ Turkish/Azerbaijani localization maintained throughout
- ✅ All unlock mechanics working properly with sequential progression