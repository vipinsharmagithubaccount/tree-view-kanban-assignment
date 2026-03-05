# Hierarchical Tree View & Kanban Board

![React](https://img.shields.io/badge/React-19-blue)
![TypeScript](https://img.shields.io/badge/TypeScript-5-blue)
![Vite](https://img.shields.io/badge/Vite-Build-purple)
![Drag and Drop](https://img.shields.io/badge/Drag--Drop-dnd--kit-orange)
![License](https://img.shields.io/badge/License-MIT-green)
[![Live Demo](https://img.shields.io/badge/Live-Demo-green)](https://tree-view-kanban-board.vercel.app)

A modern **React + TypeScript** application demonstrating advanced UI interactions through two independent components:

- A **Hierarchical Tree View system**
- A **Drag-and-Drop Kanban Board**

The project focuses on building **scalable UI components**, handling **complex state transformations**, and implementing **interactive behaviors** such as recursive rendering, lazy loading, inline editing, and cross-component drag-and-drop.

This repository demonstrates frontend engineering practices including **modular architecture, type-safe data modeling, and predictable state updates**.

---

# Tech Stack

- React
- TypeScript
- Vite
- @dnd-kit/core (Drag and Drop)
- CSS

---

# Features

## Tree View Component

- Recursive tree rendering with **unlimited nesting**
- Lazy loading of child nodes
- Expand / collapse functionality
- Inline editing of node labels
- Add and delete nodes dynamically
- Drag-and-drop support for **subtree movement**
- Path tracking and **DFS traversal** for safe tree restructuring
- Prevention of circular hierarchy during drag operations

---

## Kanban Board Component

- Multi-column task board (**Todo, In Progress, Done**)
- Drag-and-drop card movement between columns
- Inline editing of card titles
- Dynamic card creation and deletion
- Immutable state updates for predictable UI behavior
- Component-based architecture (Board → Column → Card)

---

# Architecture

The application is organized into **two independent UI modules** that share centralized type definitions.

**TreeView Module**
Handles hierarchical data structures and recursive rendering.

Responsibilities:

- Node expansion and collapse
- Lazy loading children
- Drag-and-drop subtree movement
- DFS traversal for node manipulation

**Kanban Module**
Implements a modular task board system.

Responsibilities:

- Column-based task organization
- Card drag-and-drop between columns
- Card editing and deletion
- Immutable state updates

---

# Project Structure

```text
src/
├─ components/
│  ├─ TreeView/
│  │  ├─ TreeView.tsx
│  │  ├─ TreeNodeItem.tsx
│  │  └─ tree.css
│  │
│  ├─ Kanban/
│  │  ├─ KanbanBoard.tsx
│  │  ├─ Column.tsx
│  │  ├─ Card.tsx
│  │  └─ kanban.css
│
├─ types.ts
├─ App.tsx
└─ main.tsx
```

---

# Key Engineering Challenges

### Preventing Circular Tree Structures

While implementing drag-and-drop for hierarchical nodes, it was necessary to prevent a node from being inserted inside its own subtree.
This was solved using **path tracking with DFS traversal**, ensuring structural integrity during node movement.

### Maintaining Immutable State

Both TreeView and Kanban state updates are implemented using **immutable transformations**, preventing unintended UI side effects and enabling predictable re-rendering.

### Handling Complex Drag-and-Drop Interactions

The project supports node reordering across different hierarchy levels while preserving correct insertion indexes and parent relationships.

---

## Screenshots

### Tree View Component

![Tree View](./screenshots/treeview.png)

### Kanban Board Component

![Kanban Board](./screenshots/kanbanBoard.png)

---

# Installation

Clone the repository

```bash
git clone https://github.com/vipinsharmagithubaccount/tree-view-kanban-board
```

Navigate to the project folder

```bash
cd tree-view-kanban-board
```

Install dependencies

```bash
npm install
```

---

# Running the Development Server

```bash
npm run dev
```

The application will start locally using Vite.

---

# Build for Production

```bash
npm run build
```

---

# Concepts Demonstrated

- Recursive component rendering
- Depth-First Search (DFS) traversal
- Drag-and-drop architecture
- Immutable state updates
- Modular component architecture
- Type-safe data modeling using TypeScript
- Interactive UI design patterns
