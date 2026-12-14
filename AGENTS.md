# AGENTS.md — SiteCore

## Project overview

SiteCore is a Node.js/ES-module website server and browser framework with installable modules under `mods/`. The server starts in combined mode by default; `MODE=api`, `MODE=www`, or `MODE=combined` selects API-only, static-client-only, or combined operation. See `README.md`, `server.mjs`, and `loaders/` for the startup/configuration flow.

### Client/browser

Core browser assets live in root `www/`. Each module can also provide `www/` assets; module assets are exposed at the site root in the same URL namespace as core assets and can override matching public paths. Use module-specific subfolders to avoid collisions unless overriding a core asset is intentional.

#### Component model and CSS

Client pages and reusable UI components are generally implemented as custom elements (`HTMLElement` subclasses) with their own Shadow DOM. A component's template, markup, and local styles are therefore scoped to its shadow root rather than being ordinary shared document markup. Do not expect page/component CSS or selectors to leak into sibling components, or document-level CSS to style shadow contents automatically.

There is an opt-in shared stylesheet mechanism: `www/system/core.mjs` loads the common CSS files into constructable stylesheets, including `global.css`, and exposes them through `stylesheets`. Components that need the common baseline explicitly adopt `stylesheets.global` on their shadow root (usually via `adoptedStyleSheets`). This is not automatic for every custom element: inspect the component before relying on inherited common styles. Component-specific CSS remains local to its template/shadow root. When changing a shared stylesheet, consider its effects across every component that adopts it; when changing a component, prefer local styles unless the rule is intentionally common.

### Server, API, and data

The API is in `api/`: REST route handlers are under `api/routes/`, and GraphQL schema/resolvers are organized under `api/graphql/` and `api/routes/graphql.mjs`. The two APIs do not necessarily expose identical functionality. Modules can add API handlers under `mods/<id>/api/`; inspect the module's entry point and the core route assembly before deciding where a change belongs.

OpenAPI documentation is served as a combined spec by a `GET` to the API endpoint root (default `/api/`; the prefix may be configured). The core contract is `api/spec.yaml`; a module contributes its fragment in `mods/<id>/api/spec.yaml`. The runtime endpoint merges the core spec with fragments from loaded modules. Treat these YAML files as part of the API contract: whenever an API change adds, removes, or changes an externally observable route, method, parameter, request/response payload, authentication requirement, or relevant schema, update the matching core or module spec in the same change. Keep module paths and component names collision-free. Verify YAML validity and, when the server is available, check the combined endpoint so the served spec reflects the change.

`models/` contains JavaScript model/class views of some database entities. Persistence is provided by the project’s `entitystorage` package (the in-memory, synchronous entity store described by the maintainer; its source is mirrored in `../entitystorage`). Do not assume database operations are asynchronous merely because surrounding server setup is asynchronous. Inspect the package/source and existing call sites before changing persistence behavior.

Other notable areas: `services/` contains shared services, `loaders/` assembles server features and modules, `config/` contains configuration, and `tools/` contains project utilities.

## Working conventions

- Use the existing JavaScript ES-module style and neighboring patterns. Check `package.json` and nearby code before introducing dependencies or APIs.
- Keep changes scoped to the requested behavior. Do not edit `.env`, credentials, or runtime storage data unless explicitly requested; never disclose secrets.
- Preserve the distinction between core and module behavior. For module work, inspect that module’s `package.json`, `routes.mjs`, `services.mjs`, `api/`, and `www/` as relevant, plus any declared `sitecore.dependencies`.
- For browser changes, check both core and module assets for same-path collisions because they share a URL namespace.
- For API changes, verify the intended REST and/or GraphQL surface explicitly; do not assume one implementation automatically provides the other.
- Keep OpenAPI specs synchronized with API changes: edit `api/spec.yaml` for core endpoints or `mods/<id>/api/spec.yaml` for module endpoints, and verify the combined API-root spec when possible.
- Treat the `entitystorage` API as synchronous and in-memory unless inspection of its implementation demonstrates otherwise. Follow established query/model patterns.
- Do not commit, push, deploy, or modify the running test site unless the user asks.

## Running and verification

- Install dependencies with the repository’s npm lockfile (`npm ci` when a clean install is appropriate).
- Start the server with `npm start`; development uses `npm run dev`.
- `npm test` is currently a placeholder that exits with “Error: no test specified”; do not report it as a passing test suite. Run suitable targeted checks for changes and report this limitation.
- A test site may be available at `http://localhost:8080`. Use it for read-only behavior checks when useful; do not make persistent changes without authorization.

## Notes on confidence

This file is a working draft based on the root README, package manifest, server startup, API assembly, and module loader. Update it when repository conventions or architecture change, and keep guidance grounded in inspected source rather than assumptions.
