# Work Router

A work-request app for auto service shops. Staff submit requests, a manager assigns them, and technicians complete them.

It is the base for an **AI work-routing assistant**: AI will classify requests, look up shop policy and recommend an action, while a person approves anything consequential.

> **Status:** in development. The manual workflow is built. **No AI features are implemented yet.**

## Why this project

Shop requests such as complaints, parts shortages, schedule changes and refund asks need an owner and a record. The workflow and its permission rules come first, so that AI is added on top of something that already controls who can do what.

## What works today

- Sign in and sign out
- Sign up to create a new shop, with you as its manager
- Submit a request
- Managers assign a request to an employee, with an optional due date
- Employees start a task and complete it with a note
- Managers see all of their shop's requests and tasks; employees see the requests they submitted and the tasks assigned to them

## Workflow

```mermaid
flowchart LR
  A[Employee or manager submits] --> B[Request: new]
  B --> C[Manager assigns]
  C --> D[Request: assigned<br/>Task: open]
  D --> E[Task: in progress]
  E --> F[Task: done<br/>Request: completed]
  D --> F
```

## Roles

| Action | Manager | Employee |
|---|---|---|
| Submit a request | Yes | Yes |
| View requests | All in shop | Own only |
| Assign a request | Yes | No |
| View tasks | All in shop | Assigned to them |
| Start or complete a task | No | Only their own |
| View the team page | Yes | No |

## Tech stack

- Next.js 16 (App Router, Server Actions), React 19, TypeScript
- Tailwind CSS 4
- PostgreSQL on Neon, Prisma 7 with the Neon driver adapter
- `jose` for signed session cookies, Node `scrypt` for password hashing

## Security and reliability design

- **Tenant separation.** Every record except the shop itself carries a `businessId`, and queries for shop data filter by the signed-in user's shop. Composite foreign keys make the database reject links between records of different shops. Reads are protected by the query filters, not by the database.
- **Server-side authorization.** The session cookie holds only a signed user ID. Role and shop are read from the database on each request.
- **Passwords.** Stored as salted `scrypt` hashes.
- **Duplicate protection.** Each request form carries a one-time key that is unique per shop, so a retried submit is not saved twice. A request can be claimed for assignment only while it is new.
- **Consistency.** Assigning and completing work update the request and task in one transaction.
- **Failed saves.** If saving a request fails inside the server action, the form shows an error and keeps the typed text.

## Data model

| Table | Holds |
|---|---|
| `Business` | A shop |
| `User` | Name, email, password hash, role |
| `Request` | Text, status, author (category and priority are reserved for classification) |
| `Task` | Assignee, due date, status, completion note |

See [`prisma/schema.prisma`](prisma/schema.prisma).

## Getting started

**You need:** Node.js 20.9 or newer and a [Neon](https://neon.com) Postgres database.

1. Install dependencies:

   ```bash
   git clone https://github.com/jbass-dev/AI-work-routing-assistant-work-router.git
   cd AI-work-routing-assistant-work-router
   npm install
   ```

2. Create a `.env` file in the project root:

   ```
   DATABASE_URL=your-pooled-connection-string
   DIRECT_URL=your-direct-connection-string
   SESSION_SECRET=at-least-32-random-characters
   SEED_PASSWORD=password-for-demo-accounts
   ```

   To generate a session secret:

   ```bash
   node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
   ```

3. Set up the database and start the app:

   ```bash
   npx prisma migrate deploy
   npx prisma generate
   npx prisma db seed
   npm run dev
   ```

4. Open http://localhost:3000.

## Demo accounts

Created by the seed script. All use your `SEED_PASSWORD`.

| Shop | Manager | Employees |
|---|---|---|
| Demo Shop A | `manager@shop-a.test` | `tech1@shop-a.test`, `tech2@shop-a.test` |
| Demo Shop B | `manager@shop-b.test` | `tech1@shop-b.test` |

## Project structure

```
prisma/          schema, migrations, seed script
src/app/         pages and server actions (login, signup, requests, tasks, manager)
src/lib/db.ts        database client
src/lib/session.ts   sessions and role checks
src/lib/password.ts  password hashing
src/lib/workflow.ts  assignment and completion rules
```

## Known limitations

- No automated tests yet
- No rate limiting on sign-in or sign-up
- Sign-up reveals whether an email is already registered
- No way to add employees from the app
- Lists show only the 50 most recent items

## Roadmap

1. Manual workflow (built)
2. Tests for tenant separation, roles and duplicate protection
3. Approval gate and audit log
4. AI classification, scored against labeled examples
5. Policy retrieval with cited sources
6. Recommendations and routing, with human approval
7. Tracking and escalation
8. Google Sheets sync and deployment
