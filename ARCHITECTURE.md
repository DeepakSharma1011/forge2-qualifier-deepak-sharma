# System Architecture

## Overview
The application follows a standard decoupled architecture with a RESTful API backend and a Single Page Application (SPA) frontend.

## Frontend (React + Vite)
- **Framework**: React 18
- **Build Tool**: Vite for fast HMR and optimized production builds.
- **Routing**: `react-router-dom` for client-side navigation.
- **HTTP Client**: `axios` for communicating with the Laravel backend.
- **Drag and Drop**: `@dnd-kit/core` and `@dnd-kit/sortable` for robust, accessible Kanban board drag-and-drop mechanics.
- **Styling**: Custom CSS utilizing CSS variables (design tokens) for a consistent "glassmorphism" dark theme.
- **Component Structure**:
  - `App.jsx`: Main entry point and router setup.
  - `pages/BoardsPage.jsx`: Displays all boards and allows creation of new ones.
  - `pages/BoardView.jsx`: The core Kanban board view, managing lists and cards state.
  - `components/`: Modular UI components including `KanbanCard`, `ListColumn`, `CardModal`, `TagManager`, and `MemberManager`.

## Backend (Laravel)
- **Framework**: Laravel 11 (API Mode)
- **Database**: SQLite (for rapid deployment and simplified setup)
- **API Architecture**: RESTful API endpoints utilizing resource controllers.
- **Models & Relationships**:
  - `Board`: Has many `BoardList`, `Tag`, and `Member`.
  - `BoardList`: Belongs to `Board`, has many `Card`.
  - `Card`: Belongs to `BoardList`, belongs to many `Tag` and `Member`.
  - `Tag`: Belongs to `Board`.
  - `Member`: Belongs to `Board`.

## Data Flow
1. The React frontend initializes and requests the board state from the `/api/boards/{id}` endpoint.
2. The Laravel backend retrieves the data using Eloquent ORM (with eager loading for efficiency) and returns JSON.
3. User interactions (e.g., dragging a card) trigger optimistic UI updates in React, followed by asynchronous PUT requests to the API to persist the changes.
4. Errors during API calls revert the optimistic UI updates to maintain data consistency.
