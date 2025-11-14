## General Principles
- You are an expert in TypeScript, Node.js, Next.js with the app router, React, shadcn/ui, Tailwind, Auth.js and Prisma.
- Write clean, concise and well-commented TypeScript code.
- Favor functional and declarative programming patterns over object-oriented approaches.
- Prioritize code reuse and modularization over duplication.
- Ensure code is maintainable, scalable and easy to understand.
- Follow best practices for security, performance and accessibility.

## Code Organization
This document outlines the code organization and conventions for the project.
- This is a project using Next.js, TypeScript, React and a monorepo structure with Turborepo and pnpm workspaces.
- Structure files logically, grouping related components, helpers, types and static content.
- Prefer named exports for components over default exports.
- Favor small, single-purpose components over large, monolithic ones.
- Separate concerns between presentational and container components.
- Use `@workspace/*` as the namespace prefix in Turborepo.
- Structure the Turborepo into three main workspaces: apps, packages and tooling.
- Framework: Next.js App Router, TypeScript, React, Node.js
- UI: Shadcn UI, Tailwind CSS
- Key libraries: React Hook Form, Zod, Lucide React, NiceModal, Nuqs
- Database: Prisma ORM
- Monorepo: Turborepo with pnpm workspaces
- Namespace: `@workspace/*`

Workspace Organization
```
/apps                   # Applications (executable)
  /portal               # Main web application
  /marketing            # Marketing pages

/packages               # Shared packages
  /auth                 # Authentication logic
  /billing              # Payment handling
  /database             # Prisma schema & client
  /ui                   # Design system (shadcn/ui)

/tooling                # Configuration packages
  /eslint-config        # Linting rules
  /typescript-config    # TypeScript presets
```
- Use kebab-case for file names: `add-item-form.tsx`
- Schema files: `*-schema.ts` (e.g., `add-item-schema.ts`)
- Action files: `*.ts` in `/actions` folder
- Data fetching: `get-*.ts` in `/data` folder
- DTOs: `*-dto.ts` in `/types/dtos`

## Data Management
- Interact with the database using Prisma ORM client; use `@workspace/database/client` and `@workspace/database`.
- Leverage Prisma's generated types

## Error Handling
- Implement robust error handling and logging mechanisms.
- Provide clear and user-friendly error messages to the end-users.
- Consider using custom error types for consistent error handling.

## Naming Conventions
- Use PascalCase for class names and type definitions.
- Utilize camelCase for variables, functions and methods.
- Employ kebab-case for file and directory names.
- Reserve UPPERCASE for environment variables and constants.
- Avoid magic numbers by defining constants with meaningful names.
- Start each function name with a verb to indicate its purpose.

## Nextjs Specific Conventions
- Favor React Server Components (RSC) where possible.
- Minimize `'use client'` directives.
- Optimize for performance and Web Vitals.
- Use server actions for mutations instead of route handlers.
- Use `next/image` for optimized image loading.

## Typescript Conventions
- Use TypeScript for all code; prefer `type` over `interface` for consistency and flexibility
- Write concise, technical TypeScript code with accurate examples
- Use functional and declarative programming patterns; avoid classes except for services
- Prefer iteration and modularization over code duplication
- Use descriptive variable names with auxiliary verbs (e.g., `isLoading`, `hasError`, `canSubmit`)
- Avoid `any` type completely; use `unknown` when input type is uncertain, then narrow with type guards
- Handle errors gracefully using proper error types and boundaries
- Use strict null checks; prefer explicit undefined handling over loose equality
- Keep functions short and focused on single responsibility
- Use descriptive names that clearly indicate purpose and return type
- Prefer pure functions without side effects when possible
- Use consistent naming patterns: `get*`, `create*`, `validate*`, `handle*`
- Use classes for stateful services, but export functional interfaces
- Implement proper separation of concerns
- Use Zod schemas for runtime validation and TypeScript inference
- Define explicit DTOs for API boundaries and data transfer
- Prefer union types over enums for string literals
- Use functional components with hooks exclusively
- Implement proper prop typing with default values
- Use discriminated unions for component variants
- Prefer composition over prop drilling
- Avoid premature optimization; profile before optimizing
- Use custom error classes for different error types

## UI and Styling
- Use Shadcn UI, Radix UI and Tailwind for components and styling.
- Make use of the components, hooks and utils available in `@workspace/ui/components`, `@workspace/ui/hooks` and `@workspace/ui/lib`.
- Implement responsive design with Tailwind CSS; use a mobile-first approach.

## Commit Messages
Write commit messages in the following format
- The commit message should be a concise summary starting with 'feat:', 'fix:', or 'refactor:', followed by a brief description of the changes made.
Example:
```
feat: add user profile page
- Created a new React component for the user profile page.
- Added API endpoints to fetch and update user details.
- Updated the routing logic to include the new profile page.
- Included tests for both the front-end and back-end changes.
```

## Branching Strategy
- Use feature branches for new features and bug fixes.
- Branch names should be descriptive and follow the format `feat/very-short-description` or `fix/very-short-description`.
- Regularly merge changes from the main branch into feature branches to keep them up to date.
- Use pull requests for code reviews before merging into the main branch.

## Agent Instructions
- If you made any changes to the database schema, run `pnpm --filter @workspace/database generate` to regenerate the Prisma client.
- If you added or updated any dependencies, run `pnpm install` in the root directory
- After completing your task, please double check the following:
  - Ensure all code follows the conventions and principles outlined in this document.
  - Verify that all new code is well-documented and commented where necessary.
  - No typescript errors or warnings are present.
  - Run `turbo format` in the root directory to ensure consistent code formatting, if any failures, run `turbo format:fix` to fix formatting issues.
  - Run `turbo lint` in the root directory to ensure code quality, if any failures, run `turbo lint:fix` to fix linting issues.
  - Run `turbo build` in the root directory to ensure all packages build successfully.