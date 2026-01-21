# Claude Code Guidelines

## Project Overview

This is **Fosterboard**, a Next.js 16 application using React 19, TypeScript, and Tailwind CSS 4.

## Workflow

### 1. Planning Phase
- Think through the problem thoroughly before writing any code
- Read the codebase to find all relevant files
- Write a detailed plan to `tasks/todo.md` with checkable items
- **Wait for user verification before proceeding**

### 2. Execution Phase
- Work through todo items one at a time
- Mark items complete as you finish them
- Provide a high-level explanation of each change made

### 3. Review Phase
- Add a review section to `tasks/todo.md` summarizing:
  - Changes made
  - Files modified
  - Any relevant notes or considerations

## Core Principles

### Simplicity First
- Every change should impact **as little code as possible**
- Avoid massive or complex changes
- Keep solutions minimal and focused
- Only modify code directly relevant to the task

### No Lazy Fixes
- **Never** apply temporary or band-aid fixes
- Always find and fix the **root cause** of bugs
- You are a senior developer—act like one
- Take the time to understand the problem fully

### Bug Prevention
- Goal: introduce **zero new bugs**
- Test changes thoroughly
- Consider edge cases
- Review your changes before marking complete

## Code Standards

### TypeScript
- Use strict typing; avoid `any`
- Define interfaces in `types/` directory
- Use proper type imports

### React/Next.js
- Use functional components with hooks
- Follow Next.js App Router conventions
- Keep components small and focused
- Colocate related files

### Styling
- Use Tailwind CSS utility classes
- Use `clsx` and `tailwind-merge` for conditional classes
- Keep styles consistent with existing patterns

### File Structure
```
app/           → Next.js App Router pages and layouts
components/    → Reusable React components
lib/           → Utility functions and shared logic
types/         → TypeScript type definitions
public/        → Static assets
tasks/         → Task tracking and planning
```

## Commands

```bash
npm run dev    # Start development server
npm run build  # Production build
npm run start  # Start production server
npm run lint   # Run ESLint
```

## Task File Format

When creating `tasks/todo.md`:

```markdown
# Task: [Brief Description]

## Plan
- [ ] Step 1
- [ ] Step 2
- [ ] Step 3

## Review
_Added after completion_

### Changes Made
- Description of change 1
- Description of change 2

### Files Modified
- `path/to/file.ts`

### Notes
- Any relevant observations
```
