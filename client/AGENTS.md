# AGENTS.md

## Project Guidelines

Build the frontend using React, TypeScript, Vite, Tailwind CSS, and
shadcn/ui. Follow the conventions below for all new code and when
modifying existing code.

## 1. Reusable UI Components

-   Organize reusable components in a shared location (for example,
    `src/components/ui/` for shadcn/ui components and
    `src/components/common/` for project-level reusable components).
-   Prefer composing reusable components over duplicating UI code.
-   Create shared components such as `Input`, `Button`, `Textarea`,
    `Select`, `Dialog`, and other commonly used UI elements when
    appropriate.
-   Reusable components must support consistent styling, clear
    TypeScript props, and accessible behavior.
-   The shared `Button` component must support these variants:
    -   `primary`
    -   `secondary`
    -   `tertiary`
-   Use the same variant naming consistently throughout the application.
    Map variants to shadcn/ui/Tailwind styles rather than creating
    unrelated button implementations in feature modules.
-   Shared `Input` components should support common props such as label,
    placeholder, type, disabled state, error message, and required state
    where applicable.
-   Keep reusable components generic; do not place product-, order-, or
    other module-specific business logic inside them.
-   Use Lucide React icons where icons are needed.
-   Do not use Material UI or Bootstrap. Use shadcn/ui and Tailwind CSS.

## 2. Module and View Folder Structure

Organize feature modules (such as `product`, `orders`, and `categories`)
under `src/view/`.

Each module must have a folder under `src/view/<module-name>/` and
contain exactly these three main files:

1.  `<module-name>.tsx` --- contains the module's UI/presentation.
2.  `use<ModuleName>.controller.ts` --- a custom React hook that
    contains the module's logic, state, variables, and functions.
3.  `index.ts` --- exports the UI file.

Example structure:

``` text
src/
├── components/
│   ├── ui/                  # shadcn/ui components
│   └── common/              # reusable project components (Input, Button, etc.)
├── view/
│   ├── product/
│   │   ├── product.tsx
│   │   ├── useProduct.controller.ts
│   │   └── index.ts
│   ├── orders/
│   │   ├── orders.tsx
│   │   ├── useOrders.controller.ts
│   │   └── index.ts
│   └── categories/
│       ├── categories.tsx
│       ├── useCategories.controller.ts
│       └── index.ts
├── services/                 # API service functions
├── schemas/                  # validation schemas
├── types/                    # shared TypeScript types
├── hooks/                    # shared hooks (not module-specific)
├── lib/                      # utilities and configuration
└── App.tsx
```

## 3. Responsibilities of the Three Module Files

### `<module-name>.tsx` --- UI

-   Contains the module's UI and presentation markup.
-   Calls the module controller hook to obtain data and handlers.
-   Keep business logic, API orchestration, and state management out of
    the UI file.
-   Use reusable components from `src/components/`.
-   Keep the UI readable and split into smaller reusable components when
    appropriate.

### `use<ModuleName>.controller.ts` --- Controller Hook

-   Must be a custom React hook.
-   Owns module-specific state, variables, and logic.
-   Returns the values, state, and functions required by the UI.
-   Handles module interactions, event handlers, loading/error state,
    and API orchestration as appropriate.
-   Use service files for API calls rather than embedding raw Axios
    requests throughout the UI.
-   Follow React hook rules and use TypeScript types.

### `index.ts` --- Export

-   Export the module's UI component from this file.
-   Use a consistent export style across modules.

Example:

``` ts
export { default } from "./product";
```

## 4. General Coding Rules

-   Use TypeScript and define clear types/interfaces for props, API
    data, and controller return values where helpful.
-   Keep module-specific code inside its module folder.
-   Keep shared logic in shared hooks, utilities, components, or
    services.
-   Avoid duplicated code and overly large components.
-   Use consistent naming conventions and import paths.
-   Ensure responsive layouts and accessible UI behavior.
-   Keep files focused on their defined responsibility.
