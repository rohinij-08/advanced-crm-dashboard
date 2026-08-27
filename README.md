# Advanced CRM Dashboard

A task-ready CRM dashboard built with the required stack:

- Next.js App Router + TypeScript
- Tailwind CSS
- shadcn/ui-style primitives
- TanStack Query for fetching/caching/mutations
- dnd-kit for drag-and-drop customer reordering
- React Hook Form + Zod validation
- Sonner toasts

## Features

Customer list, debounced search, sorting, 10/25/50 pagination, advanced filters, saved/pre-built filters, active-filter count, add/edit/detail/delete flows, validation, loading/error/empty states, TanStack Query mutations, drag-and-drop reordering, bulk selection/delete, CSV export, dark/light mode, and Cmd/Ctrl+K filter shortcut.

## Run locally

```bash
npm install
npm run dev
```

Open http://localhost:3000.

The API is intentionally mocked with Next.js route handlers so the task can run without a database. Data is seeded with 150 customers.
