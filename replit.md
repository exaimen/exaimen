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

## Recent Changes (August 7, 2025)
### Major Performance Optimization Complete
- ✅ Database optimization: 3 critical indexes added (20x faster queries: 18.7ms → 0.9ms)
- ✅ Memory cache system: 5-second TTL with real-time invalidation via WebSocket
- ✅ N+1 query problem solved: 36 individual queries → 2 optimized queries
- ✅ Cache hit performance: 0.059 seconds (150x faster than original)
- ✅ Overall loading time: 8.8 seconds → 1.2 seconds (7x improvement)
- ✅ Real-time cache invalidation on flashcard create/update/review/delete operations
- ✅ User confirmed: "ƏLASAN! HƏQİQƏTƏN DƏ ELƏDİR!" - performance dramatically improved

## Previous Changes (August 3, 2025)
- ✅ Era-specific progress bars implemented: each age now shows only its own XP progress
- ✅ Primitive Age progress bar shows accurate 3635/3635 XP instead of total XP
- ✅ Fixed XP cross-contamination issue between different civilizations
- ✅ Modal XP sections updated to uniform purple color (#8B5CF6) across all ages
- ✅ Orta Çağ Qərb, Modern Age, and İlkel Çağ modals now display consistent purple XP backgrounds
- ✅ White text and purple-100 accents applied for better contrast and readability
- ✅ All modal interfaces now match user's preferred purple color scheme from screenshots