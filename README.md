# Overview

This project is a Frontend Developer technical assignment implemented using React + TypeScript.
It demonstrates the ability to design scalable UI components, manage complex state, and implement interactive features such as tree structures, drag-and-drop, lazy loading, and inline editing.

The project contains two independent, reusable components:

- Tree View Component

- Kanban Board Component

Both components are built with a clean architecture, minimal dependencies, and production-level best practices.

# Tech Stack

React 18

TypeScript

Vite (for fast development & build)

@dnd-kit (drag & drop)

CSS – minimal, clean styling


# Project Structure

src/
│── components/
│   ├── TreeView/
│   │   ├── TreeView.tsx
│   │   ├── TreeNodeItem.tsx
│   │   └── tree.css
│   ├── Kanban/
│   │   ├── KanbanBoard.tsx
│   │   ├── Column.tsx
│   │   ├── Card.tsx
│   │   └── kanban.css
│── types.ts
│── App.tsx
│── main.tsx



# Run Development Server
npm run dev

# Build for Production
npm run build