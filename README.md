# Forge 2 Edition 2 Qualifier - Kanban Application

This repository contains the complete implementation for the Forge 2 Edition 2 Qualifier, featuring a modern Kanban board application with a React frontend and a Laravel backend.

## Architecture

The project consists of two main components:

1.  **Frontend**: A React application built with Vite, utilizing `@dnd-kit` for drag-and-drop functionality and modern glassmorphic design principles.
2.  **Backend**: A Laravel API utilizing an SQLite database for seamless data persistence and rapid deployment.

For detailed architecture information, please refer to [ARCHITECTURE.md](ARCHITECTURE.md).

## Prerequisites

- Node.js (v18+)
- PHP (v8.2+)
- Composer

## Installation Guide

### Backend Setup

1.  Navigate to the backend directory:
    ```bash
    cd backend
    ```
2.  Install PHP dependencies:
    ```bash
    composer install
    ```
3.  Copy the `.env.example` file to `.env`:
    ```bash
    cp .env.example .env
    ```
4.  Generate the application key:
    ```bash
    php artisan key:generate
    ```
5.  Run the database migrations:
    ```bash
    php artisan migrate
    ```

### Frontend Setup

1.  Navigate to the frontend directory:
    ```bash
    cd frontend
    ```
2.  Install Node dependencies:
    ```bash
    npm install
    ```

## Run Guide

### Running the Backend

Start the Laravel development server:
```bash
cd backend
php artisan serve
```
The API will be accessible at `http://localhost:8000`.

### Running the Frontend

Start the Vite development server:
```bash
cd frontend
npm run dev
```
The frontend will be accessible at `http://localhost:5173`.

## Deployment Guide

### Frontend (Vercel)

1.  Install the Vercel CLI: `npm i -g vercel`
2.  Run `vercel` in the `frontend` directory and follow the prompts.
3.  Set the `VITE_API_URL` environment variable in the Vercel dashboard to your deployed backend URL.

### Backend (Render)

1.  Create a new Web Service on Render, connected to this repository.
2.  Set the Root Directory to `backend`.
3.  Set the Build Command to `composer install --no-dev --optimize-autoloader`.
4.  Set the Start Command to `php artisan serve --host=0.0.0.0 --port=$PORT`.
5.  Add the necessary environment variables (`APP_KEY`, `DB_CONNECTION=sqlite`, etc.).
