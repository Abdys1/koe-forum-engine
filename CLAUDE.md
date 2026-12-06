# CLAUDE.md

KOE Forum Engine: forum/RPG character management. Express + Prisma backend (`/backend`), Next.js 14 App Router frontend (`/frontend`).

## Commands and workflow

Vitest runs in watch mode by default; always pass `--run`. After every code change run the unit tests (and lint on the frontend):

```bash
# backend
npx dotenv -e .env.test -- vitest --project unit --run [path/to/file.unit.test.ts]
npx dotenv -e .env.test -- vitest --project integration --no-file-parallelism --run [path]  # needs Docker
npm run lint
npm run migrate:dev | migrate:test | seed:dev
npm run openapi:export        # regenerates backend/openapi.json

# frontend
npm run test:unit && npm run lint
npm run api:types             # regenerates src/lib/api/schema.d.ts from backend/openapi.json
```

Env files: backend `.env` (dev DB on 5432) and `.env.test` (test DB on 5433, started by TestContainers); frontend `.env.local`.

## Rules

- Do not add code comments unless the developer explicitly asks for them.
- **Scope discipline:** do only what the request asks. Never rename, remove or add helpers, types, files or abstractions beyond the request without asking first, including renaming existing code to match the conventions below. Mention violations you notice in the summary instead of fixing them.
- Prefer unit tests; write an integration test only for what a unit test cannot cover.

## Backend

Flow: route (`*.routes.ts`, express-validator) → controller → use case → repository → Prisma. Each component in `src/components/<name>/` has `<name>.module.ts`, `<name>.routes.ts`, `<name>.controller.ts`, `models/`, `repositories/`, `usecases/<snake_case>/` (`<kebab-case>.ts`, `types.ts`, optional `mapper.ts`). Path aliases: `@src/*`, `@test/*`.

### Layers

- **Use cases hold the business logic**: load → decide → write. Rules such as existence or ownership are checked explicitly before writing, never via conditional writes (`updateMany` + `count`) or DB constraints; constraints are only a safety net.
- Use cases return `{ status, ...payload }` with a `<Entity><Action>Result` enum for expected outcomes; exceptions are only for unexpected failures. They return their own output types, never domain models.
- **Mappers only change shape**: pure functions, no repository access, no permission decisions. `<component>-dto.mapper.ts` maps request DTO + `req.user` → use-case input; `usecases/<name>/mapper.ts` maps model ↔ input/output (`fromInput`, `toOutput`, `to<Target>`).
- **Controllers only do HTTP**: build the input, call the use case, `switch` on the status, send the code with `{ errorCode: ErrorMessages.X }` or the payload. They import only use-case types and the DTO mapper, never `models/`, repositories or Prisma.
- **Repositories** are plain data access returning domain models (never Prisma types). Interfaces compose `Readable`, `Creatable<T, TCreate>`, `Updatable<T, TUpdate>`, `Deletable` or `CrudRepository` from `src/types.ts`; never redeclare `create`/`update`/`delete`. Extra methods: `findAllByX`, `findByXAndY`, `existsByX`, `countXByY`, `replaceAllByX`. Each method is atomic by itself (one Prisma call, nested writes if needed); otherwise split it and open a transaction in the use case.

### Endpoints

- One dedicated endpoint and use case per user operation (e.g. `PUT /characters/{id}/equipment`); no generic `PATCH /<resource>/{id}` accepting any subset of fields. Request bodies are narrow and fully required.
- Every endpoint has an `@openapi` block in its routes file documenting every response code; afterwards run `openapi:export` and the frontend `api:types`.

### Naming

| What | Pattern |
|---|---|
| Use case interface / impl | `<Entity><Action>UseCase` / `…UseCaseImpl` (e.g. `CharacterModificationUseCase`) |
| Input / output | `<Verb><Entity>Input` / `<Verb><Entity>Output` (e.g. `ModifyCharacterInput`) |
| Repository interface / impl | `<Entity>Repository` / `<Entity>RepositoryImpl` |
| Create / update model (in `models/`) | `New<Entity>` / `<Entity>Changes` |
| Request DTO (component `types.ts`) | `<Entity><Action>RequestDto` |
| Registrations | use case: camelCase without `UseCase` (`characterModification`); repository provider: `<entity>Repositories` |

### Dependency injection (Awilix, CLASSIC, strict)

- CLASSIC injects by **constructor parameter name**: a parameter must match its registration name exactly. `__tests__/container.unit.test.ts` catches mismatches.
- `asFunction` factories that destructure the cradle are marked `.proxy()` and type their parameter with only what they need (`({ db }: { db: DbClient })`), never `Cradle` (circular type).
- Implementations never import the container; no module-level singletons. Repository providers use `repositoryProvider(factory)`; `transactionManager` must stay a single instance.
- Integration tests import shared dependencies (`db`, `transactionManager`, repository providers, `uploadsDir`, …) from `__tests__/utils/test-container.ts`, not from `testContainer.cradle`; add new ones to its export list.

### Transactions

Use cases get repositories as `RepositoryProvider<R>`: `get()` outside, `inTransaction(tx)` inside `transactionManager.execute(async (tx) => …)`. Return `rollback(result)` to roll back and return `result`; a thrown error rolls back and propagates.
- The callback contains only `inTransaction(tx)` repository calls and pure functions, never another use case (it would run outside the transaction).
- Logic needed inside a transaction is split into a repository load and a pure decision function.
- Only the opening use case calls `execute`; nesting throws `NestedTransactionError`.

### Storage

`storageService` is `LocalStorageService` or `S3StorageService` (`STORAGE_TYPE=local|aws`). Uploads are parsed into memory by `createImageUploadMiddleware`, validated, and stored only by the use case; the use case deletes the file if the DB write fails.

## Frontend

### Structure and boundaries (enforced by `boundaries/*` in `.eslintrc.json`)

- `components/atoms|molecules|organisms/<domain>|templates/<Name>/`: presentation only, each with `<Name>.tsx`, `<Name>.css.ts` and, except templates, `<Name>.stories.tsx`. Templates have no stories.
- `features/<domain>/`: logic without markup: `model/` (types, pure functions, `__fixtures__/`), `hooks/`, `actions/` (server actions), `queries/`.
- `lib/`: API clients and auth. `utils/`: dependency-free helpers. `hooks/`: generic UI hooks. `styles/`: tokens.
- `app/`: routing only; pages load data via `features/*/queries` and render a template.
- A level only imports lower levels. Atoms and molecules are domain-agnostic (no `features`, `lib`, dummy data, server actions); organisms may use `features` and only type-import `lib`; features never import components; `src/dummydata/` is importable only from `app`, `features`, `lib` (stories get it re-exported via `features/*/model/__fixtures__/`).

### Component rules

- Organisms may call `features/*/hooks` that use server actions. In Storybook every such action is mocked: register it with `sb.mock(import("../src/features/<domain>/actions/<name>.ts"))` in `.storybook/preview.tsx` and add a manual mock in `features/<domain>/actions/__mocks__/<name>.ts` (automocking still loads the real module, which breaks in the browser); stories override it with `mocked(action)` in `beforeEach`.
- An organism needing the session is split into a thin container (calls `features/*/hooks`) and a presentational `<Name>View`; stories target the view.
- Atoms/molecules rendering domain data declare their own minimal prop type and take domain labels/options as props.
- Icons always via the `Icon` atom. Styles use tokens from `styles/tokens.ts`, never raw colors; `styles/shared.css.ts` holds only generic styles; style files never import components.
- Every new atom, molecule and organism gets a story.
- An organism folder may hold private sub-components (`<Sub>/<Sub>.tsx`, `<Sub>.css.ts`) used only by that organism and needing its domain logic; they get no own story, the organism's story covers them. A part that is domain-agnostic, or becomes so by taking ready-made names and links as props (mapped by a `features/*/model` function), is an atom or molecule instead.

### Data and logic

- API types are aliases of `lib/api/schema.d.ts` in `lib/api/<domain>/types.ts`, never hand-written.
- Business logic is tested through pure functions in `features/*/model`; actions and queries stay thin wrappers. Server actions export only async functions, so their result types (`{ success: true, … } | { success: false, errorCodes }`) and constants live in the model.
- Backend error codes become user-facing messages in `features/*/model`, never in components.
