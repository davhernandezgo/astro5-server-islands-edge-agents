## Summary

<!-- Concise summary of the feature, Astro 5 Server Islands enhancement, edge security/routing improvement, or CI/CD change. -->

## Scope

- [ ] Domain entities & ports (`src/domain/`)
- [ ] Application use cases (`src/application/`)
- [ ] Infrastructure adapters & SSE streaming (`src/infrastructure/`)
- [ ] Astro 5 Server Islands & API routes (`src/components/`, `src/pages/`)
- [ ] CI/CD or documentation

## Verification Checklist

- [ ] `npm run typecheck` (`tsc --noEmit`) passes with 0 errors
- [ ] `npm test` (Vitest) passes all domain, use-case, and adapter tests
- [ ] `npm run build` (`astro build`) compiles cleanly
