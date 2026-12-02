# React + D3.js – Interactive Data Visualization Dashboard

## Project Overview

This project is an interactive, responsive data visualization dashboard built using React, TypeScript, D3.js, Vite, and Tailwind CSS.   

The dashboard demonstrates the integration of D3.js with React, reusable component architecture, strict TypeScript practices, responsive design, and accessible chart interactions.

## Features

The dashboard includes the following five visualizations:

### 1. Monthly Revenue – Line Chart
- Displays monthly revenue trends using a D3 time scale and linear scale.
- Uses a D3 line generator to render the time-series data.
- Includes axes and horizontal gridlines.
- Interactive tooltips display the reporting date and revenue.
- Highlights the active data point on hover or keyboard focus.

### 2. Sales by Product Category – Bar Chart
- Displays sales across 12 product categories.
- Uses D3 band and linear scales.
- Includes category labels and numeric value labels.
- Highlights bars on hover or keyboard focus.
- Uses a D3 transition to animate bars on initial rendering.

### 3. Website Traffic Sources – Donut Chart
- Visualizes traffic distribution across acquisition channels.
- Uses the D3 pie layout and arc generator.
- Applies categorical colors to distinguish traffic sources.
- Includes a legend for identifying categories.
- Interactive tooltips display the category, raw value, and percentage.

### 4. Company Structure – Tidy Tree
- Visualizes the company hierarchy using D3 hierarchy and tree layouts.
- Displays parent-child relationships with horizontal links.
- Supports interactive branch collapse and expansion.
- Uses readable labels to identify hierarchy levels.

### 5. Campaign Performance – Scatter Plot
- Displays advertising spend against revenue.
- Uses independent linear scales for both axes.
- Differentiates campaign channels using an ordinal color scale.
- Includes a channel legend.
- Interactive tooltips display campaign ID, advertising spend, revenue, and channel.

## Technology Stack

| Technology | Purpose |
|---|---|
| React 18+ | Component-based UI development |
| TypeScript | Static typing and maintainable code |
| Vite | Development server and build tooling |
| D3.js v7 | Data visualization, scales, layouts, axes, and interactions |
| Tailwind CSS | Responsive styling and layout |
| JSON | Sample datasets |

## Architecture and Implementation Approach

### React and D3.js Integration

The application follows a clear separation of responsibilities:

- React manages the application component tree, chart components, props, and lifecycle.
- D3.js manages SVG elements within dedicated chart containers.
- React refs provide access to SVG elements.
- React effects trigger D3 rendering and updates when relevant data or dimensions change.
- Cleanup functions remove event listeners, observers, and active transitions when necessary.

This approach avoids mixing React-rendered SVG elements with D3-managed SVG elements within the same chart container.

### Reusable Components

Each visualization is implemented as an independent chart component. A reusable chart card provides consistent chart titles, layout, and presentation across the dashboard.

### Responsive Design

The dashboard uses Tailwind CSS for responsive layouts and styling. Chart dimensions are measured using a resize observer so visualizations can adapt to their available container space.

### TypeScript

Strict TypeScript is used to define data interfaces, component props, and chart-related types. This improves type safety and helps prevent runtime issues.

### Accessibility

The charts include accessible labels, appropriate ARIA attributes, and keyboard focus support for interactive elements. Focus and hover states help users identify selected chart elements.

### Loading and Error Handling

The application includes reusable loading and empty-state handling for charts, along with a global React Error Boundary. Lazy-loaded chart components can display individual loading fallbacks.

## Prerequisites

Ensure the following are installed:

- Node.js 18 or newer
- npm (or pnpm)

## Installation

Install dependencies:

npm install

## Run the Application

Start the local development server:

npm run dev

Open the local URL displayed in the terminal: http://localhost:5173


## Production Build

Run the TypeScript check: npx tsc --noEmit

Create the production build: npm run build

To preview the production build locally:npm run preview

## Design and Implementation Decisions

1. D3.js for visualization: D3 scales, generators, layouts, and transitions are used to create data-driven SVG visualizations.
2. React for application structure: React provides reusable components and manages the application lifecycle.
3. Separation of concerns: Data, types, reusable components, hooks, and chart rendering logic are organized separately.
4. Responsive rendering: Chart dimensions adapt to their container instead of relying entirely on fixed widths.
5. Interactive experience: Tooltips, hover and focus highlighting, chart transitions, and tree expansion make the visualizations interactive.
6. Maintainability: Shared components and typed interfaces help keep the implementation consistent and understandable.
