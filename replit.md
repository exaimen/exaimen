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
- ✅ Session completion API completely fixed and working correctly
- ✅ Spaced repetition now ONLY uses last session data (not all-time stats)
- ✅ Perfect algorithm implementation: Hard=1 day, Medium=2 days, Easy=4 days
- ✅ Last session counts properly reset to 0 after session completion
- ✅ Session mode to normal mode transition working flawlessly
- ✅ Real-time topic count updates reflecting completion status
- ✅ Database integrity maintained with proper next_review_date calculations
- ✅ Fallback system removed - system only processes cards with valid last session data
- ✅ All spaced repetition requirements successfully implemented and tested
- ✅ Session timer system fully restored to original working state
- ✅ Pending cards mechanism working perfectly: Timer → Pending → onNextCard → Review queue
- ✅ Both systems working independently: Session mode (30s/1min timers) + Normal mode (1day/2day/4day intervals)
- ✅ All timer functionality verified working: Hard cards 30sec, Medium cards 1min, Easy cards no repeat
- ✅ **UNIVERSAL TIMER SYSTEM**: Timer işləmir problemi həll edildi - bütün session mode'lərdə işləyir
- ✅ **CACHE INVALIDATION FIX**: Kart sayı yanlış göstərilməsi problemi həll edildi (15→5 səhvi düzəldi)
- ✅ **REAL-TIME UPDATES**: WebSocket topic count refetch sistemi əlavə edildi
- ✅ **TIMER PROBLEM ROOT CAUSE**: Timer yalnız aktiv kartları olan konularda işləyir (0/5 aktif=timer yox, 74/76 aktiv=timer var)
- ✅ **ABSOLUTE TIMER**: sessionMode şərti tamamilə silindi, timer indi isFlipped && !showAnswerDisabled şərtləri ilə işləyir
- ✅ **UNIVERSAL ACTIVE SYSTEM**: UTC timezone fix, cache priority system, və edge case protection bütün konulara tətbiq edildi
- ✅ **ROBUST COUNT CALCULATION**: Backend priority, negative value protection, və 1+ yıllık kartlar üçün auto-active sistemi