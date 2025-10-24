# Overview

This is an AI-powered educational resource generation platform called EduGen AI. It allows teachers to create curriculum-aligned teaching resources like presentations, worksheets, quizzes, exam papers, and lesson plans using artificial intelligence. The system integrates with UK exam board specifications and provides features for resource management, file storage, analytics, and user authentication.

## Recent Updates (October 24, 2025)

### Navigation and Page Integration
- Connected all resource type pages (Presentations, Worksheets, Quizzes, Exams) to AI Generator with proper navigation
- Added user's recent resources display on each resource type page with proper filtering
- Updated Sidebar to display actual logged-in user information (name, initials, profile picture, role) from auth
- Fixed Header "Quick Generate" button to navigate to Generator page
- Implemented proper empty states with "Get Started" CTA buttons on all resource pages
- Fixed critical bug where empty state wasn't showing when user had no resources of specific type

### Database Schema Fixes
- Fixed schema mismatch between code and database
- Removed `preferences`, `schoolId` fields from users schema to match existing database
- Database now correctly has: id, email, first_name, last_name, profile_image_url, subject, school, created_at, updated_at
- Added error handling in storage layer for database unavailability with graceful fallbacks

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
- **Framework**: React with TypeScript using Vite as the build tool
- **Styling**: Tailwind CSS with shadcn/ui component library for consistent UI design
- **Routing**: Wouter for lightweight client-side routing
- **State Management**: TanStack Query (React Query) for server state management and API caching
- **Forms**: React Hook Form with Zod validation schemas
- **File Uploads**: Uppy library integrated with Google Cloud Storage for file handling

## Backend Architecture
- **Runtime**: Node.js with Express.js framework
- **Language**: TypeScript with ES modules
- **Database ORM**: Drizzle ORM for type-safe database operations
- **Authentication**: OpenID Connect (OIDC) integration with Replit's authentication system using Passport.js
- **Session Management**: Express sessions stored in PostgreSQL using connect-pg-simple
- **API Design**: RESTful APIs with structured error handling and logging middleware

## Data Storage Solutions
- **Primary Database**: PostgreSQL via Neon Database service for relational data
- **File Storage**: Google Cloud Storage for educational resource files and media
- **Session Storage**: PostgreSQL sessions table for user session persistence
- **Schema Management**: Drizzle migrations for database schema versioning

## Authentication and Authorization
- **Provider**: Replit OIDC for single sign-on authentication
- **Session Management**: Secure HTTP-only cookies with PostgreSQL backing
- **Access Control**: Object-level ACL system for file permissions with group-based access
- **User Management**: User profiles with subject, school, and preference storage

## External Dependencies

### Third-Party Services
- **Neon Database**: Serverless PostgreSQL database hosting
- **Google Cloud Storage**: Object storage for files with ACL-based access control
- **OpenAI API**: GPT-5 integration for AI-powered educational content generation
- **Replit Authentication**: OIDC provider for user authentication and authorization

### Key Libraries
- **Frontend**: React, TypeScript, Tailwind CSS, shadcn/ui, TanStack Query, React Hook Form, Zod, Wouter, Uppy
- **Backend**: Express.js, Drizzle ORM, Passport.js, OpenAI SDK, Google Cloud Storage client
- **Database**: PostgreSQL with Neon serverless driver
- **Development**: Vite, esbuild, TypeScript compiler, Replit development tools

### API Integrations
- **AI Generation**: OpenAI GPT-5 for creating educational content based on curriculum requirements
- **File Management**: Google Cloud Storage API for secure file uploads and access control
- **Authentication**: Replit OIDC endpoints for user login and profile management
- **Database**: Neon Database API for serverless PostgreSQL connections