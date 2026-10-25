# Paper Trade UI (frontend)

Angular admin application for Paper Trade. See [../PROJECT_REQUIREMENTS.md](../PROJECT_REQUIREMENTS.md).

This project was generated using [Angular CLI](https://github.com/angular/angular-cli) version 19.2.27.

## Development server

Start the Spring API on port `8080`, then:

```bash
npm start
```

Open `http://localhost:4200/`. Dev server proxies `/api` → `http://localhost:8080` (see `proxy.conf.json`). Login calls `POST /auth/login` and stores the JWT for `Authorization: Bearer` on later requests.

## Admin UI

| Screen | Route |
|--------|--------|
| Login | `/login` |
| Users (paginated) | `/users` |
| New user | `/users/new` |
| User hub (overview, purse, holdings, trades, reports) | `/users/:userId` |
| Purse import | `/purse/import` |
| Purse import history | `/purse/imports` |
| Trades + bulk import | `/trades` |
| Assets sync + catalog | `/assets` |
| Leaderboard | `/leaderboard` |

Sidebar layout; shared design tokens in `src/styles.scss`. API calls use `/api` proxy to the Spring backend.

Sample purse templates: `public/samples/purse-import-sample.csv` and `purse-import-sample.xlsx` (also under backend `samples/`). Regenerate Excel with `npm run generate:samples`.

## End-to-end test (local)

1. **Postgres** (from `../backend`):

   ```bash
   podman compose up -d
   ```

2. **API** (from `../backend`):

   ```bash
   mvn -s maven-settings-central.xml spring-boot:run
   ```

   Default admin: `admin` / `changeme` (override with `PAPER_TRADE_ADMIN_PASSWORD`).

3. **UI** (this directory):

   ```bash
   npm start
   ```

4. Sign in at `http://localhost:4200/login`.

5. **Purse import:** Upload **CSV, XLS, or XLSX**; rows reference traders by `username`. Create test users in Postgres (host port **5433**), reusing the admin password hash:

   ```bash
   podman exec -it paper-trade-postgres psql -U papertrade -d papertrade
   ```

   ```sql
   INSERT INTO users (username, password, role, onboarding_date)
   SELECT 'client_a', password, 'USER', NOW() FROM users WHERE username = 'admin';
   INSERT INTO users (username, password, role, onboarding_date)
   SELECT 'client_b', password, 'USER', NOW() FROM users WHERE username = 'admin';

   INSERT INTO user_profile (user_id, first_name, last_name, date_of_birth, status)
   SELECT user_id, 'Client', 'A', '1990-01-01', 'active' FROM users WHERE username = 'client_a';
   INSERT INTO user_profile (user_id, first_name, last_name, date_of_birth, status)
   SELECT user_id, 'Client', 'B', '1990-01-01', 'active' FROM users WHERE username = 'client_b';
   ```

   On **Purse import**, upload `public/samples/purse-import-sample.csv`. Status should go `QUEUED` → `PROCESSING` → `COMPLETED` within a few seconds (backend poller ~3s).

6. **Users & purse:** open **Users & purse**, click **View purse** on a trader to see balance and the full transaction table. After import, use the user ID link in the import results row.

7. **Logout** from the header clears the JWT via `POST /auth/logout`.

## Code scaffolding

Angular CLI includes powerful code scaffolding tools. To generate a new component, run:

```bash
ng generate component component-name
```

For a complete list of available schematics (such as `components`, `directives`, or `pipes`), run:

```bash
ng generate --help
```

## Building

To build the project run:

```bash
ng build
```

This will compile your project and store the build artifacts in the `dist/` directory. By default, the production build optimizes your application for performance and speed.

## Running unit tests

To execute unit tests with the [Karma](https://karma-runner.github.io) test runner, use the following command:

```bash
ng test
```

## Running end-to-end tests

For end-to-end (e2e) testing, run:

```bash
ng e2e
```

Angular CLI does not come with an end-to-end testing framework by default. You can choose one that suits your needs.

## Additional Resources

For more information on using the Angular CLI, including detailed command references, visit the [Angular CLI Overview and Command Reference](https://angular.dev/tools/cli) page.
