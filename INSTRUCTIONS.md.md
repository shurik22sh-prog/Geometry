# Geometry Learning App – React Development Instructions (Updated)

## Overview
You are building a frontend geometry learning app using **React (Vite)**.

The goal is to transform a previously vanilla JS project into a **clean, modular, scalable React application** while keeping the system **simple and beginner-friendly**.

---

## Core Philosophy

### 1. Keep It Simple
- Do NOT overengineer
- Avoid unnecessary libraries (no Redux unless absolutely needed)
- Prefer readability over cleverness

### 2. Component-Based Architecture
- Break UI into small reusable components
- Each component = ONE responsibility

### 3. Single Source of Truth
- All geometry content lives in `data.js`
- UI should never hardcode content

### 4. Separation of Concerns
Clearly separate:
- Data (data.js)
- UI (components)
- Logic (helpers/hooks)

---

## Tech Stack

- React (with Vite)
- JavaScript (no TypeScript for now)
- CSS (simple, no frameworks required)

---

## Recommended Project Structure

src/
  components/
    Button.jsx
    TheoremCard.jsx
    DefinitionCard.jsx
    Navigation.jsx
  pages/
    Home.jsx
    Theorems.jsx
    Definitions.jsx
  data/
    data.js
  utils/
    parser.js
  App.jsx
  main.jsx

---

## State Management (IMPORTANT)

Use:
- useState (default)
- useEffect (if needed)

Only introduce Context if:
- Multiple components need the same state

DO NOT USE:
- Redux
- Complex state libraries

---

## Data Rules

- All content must be inside data.js
- No hardcoding text in components
- IDs must be unique

Example:

const DATA = {
  theorems: [],
  definitions: []
};

---

## Text Parsing Rules

Implement parser for:

1. @term@ → clickable definition link
2. *text* → emphasized text

Parser should:
- Convert raw text → JSX elements
- Be reusable (utils/parser.js)

---

## Component Design Rules

Each component must:
- Be small
- Be reusable
- Have clear props

Avoid:
- Giant components
- Mixed responsibilities

---

## Navigation

Use simple React state-based navigation OR React Router (optional)

Requirements:
- No page reloads
- Centralized navigation logic

---

## Rendering Strategy

- Map over data arrays
- Use reusable components
- Avoid duplicated JSX

---

## Migration Plan (VERY IMPORTANT)

1. Create fresh React app (Vite)
2. Move data.js first
3. Build static components (no logic)
4. Add rendering logic (map data → UI)
5. Add state (navigation, selection)
6. Implement parser
7. Gradually remove old vanilla JS

DO NOT:
- Rewrite everything at once
- Mix old and new logic randomly

---

## What to Avoid

- Global variables
- Inline JS in HTML
- Duplicate logic
- Quick hacks
- Overcomplicated structure

---

## Goal

A clean, simple, React-based geometry learning app that:
- Is easy to extend
- Is easy to understand
- Can scale without breaking
