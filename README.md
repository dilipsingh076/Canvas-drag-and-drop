# Funnel Builder Demo

A modern, canvas-based funnel builder for creating sales funnels with upsells, downsells, and order pages. Built with React, TypeScript, ReactFlow, and Tailwind CSS.

## Requirements Implementation

This project implements all requirements from the Cartpanda Front-end Engineer Practical Test:

### Core Requirements (MVP)

✅ **A) Canvas**
- Infinite canvas with pan capability
- Zoom controls (via ReactFlow Controls)
- Grid background
- Nodes are draggable

✅ **B) Node Types**
- Sales Page
- Order Page
- Upsell
- Downsell
- Thank You
- Each node shows: title, icon, and primary button label

✅ **C) Add Nodes (Drag from Palette)**
- Left sidebar "Palette" with node types
- Drag a type into the canvas to create a new node

✅ **D) Connections (Arrows)**
- Connect nodes visually with arrows/edges
- Connection handles on nodes
- Show arrow direction

✅ **E) Basic Funnel Rules**
- "Thank You" has no outgoing edges (enforced)
- "Sales Page" should have one outgoing edge to Order Page (validated with visual warnings)
- Node labels like "Upsell 1", "Upsell 2" auto-increment

✅ **F) Persist the Funnel**
- Save and load funnel state in localStorage
- Export JSON and Import JSON buttons

### Nice-to-Have (Bonus)

✅ Zoom in/out (via ReactFlow Controls)
✅ Grid background
✅ Mini-map
✅ Edge deletion (via ReactFlow)
✅ Node deletion (via Delete key)
✅ Validation panel showing issues

## Prerequisites

- Node.js 18+ and npm

## Installation

1. Install dependencies:

```bash
npm install
```

2. Run the development server:

```bash
npm run dev
```

3. Open your browser to the URL shown in the terminal (typically `http://localhost:5173`)

