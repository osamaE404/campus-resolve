# ClassResolve

## Description

ClassResolve is a Next.js-based academic facility incident triage system for King Abdulaziz University. It lets professors report classroom issues, endorse prebuilt templates, and track tickets through a role-based dashboard. The project is centered on dependability: fast ticket creation, automatic triage, SLA tracking, repeat-issue detection, and controlled escalation for safety-critical incidents.

The Next.js frontend and the visual design were AI-assisted during development. The backend is implemented with Prisma, SQLite, service/repository layers, and API routes. External integrations for authentication, messaging, and storage are currently stubbed so the core workflow stays testable and easy to demo.

## Project Context

This project was built for CPIT-455 Software Engineering II under the HIMMA curriculum. The subject area is academic facility management, specifically incident reporting for classrooms, labs, and shared teaching spaces.

The original problem is the "Bottleneck of Silence": people report hazards through informal WhatsApp messages, incidents get lost, severity is not tracked consistently, and nobody has a reliable view of whether a room issue was handled. ClassResolve replaces that process with structured incident handling by room, status, and priority.


## Features
- Role-based login for reporters, admins, and contractors
- Ticket creation with room, class, category, and optional image support
- Template endorsement to speed up repeat reporting
- Keyword-based triage with priority assignment and SLA deadlines
- Repeat-issue detection for tickets in the same room
- Admin dashboard with ticket queue, stats, and contractor assignment
- Ticket comments, acknowledgements, resolution status, and SLA escalation
- Stubbed adapter layer for Entra ID auth, Twilio messaging, and storage

## Applied Principles in Code

The codebase is organized to show the subject principles in practice, not just in text.

- Reliability: ticket persistence is handled through Prisma repositories, and validation happens before ticket creation in `src/lib/middleware/validation.ts`.
- Safety: `src/lib/strategies/priority-strategy.ts` and `src/lib/services/ticket.service.ts` apply keyword triage so dangerous incidents can be escalated faster.
- Resilience: `src/lib/services/sla.service.ts` handles SLA deadlines and auto-escalation, while notification failures do not block ticket creation.
- Security: `src/lib/auth/middleware.ts` and `src/lib/services/auth.service.ts` enforce authentication and role checks.
- Separation of concerns: controllers stay thin in `src/app/api/*`, services hold business logic, and repositories isolate database access in `src/lib/repositories/*`.
- Reuse and abstraction: `src/lib/adapters/*` wraps external services behind interchangeable interfaces.
- User efficiency: `src/lib/services/endorsement.service.ts` auto-fills ticket context from class data so users can report recurring issues faster.

## Dependability Requirements

The project plan frames the system around five dependability targets.

- Availability: the system should be usable during university operating hours.
- Reliability: tickets should persist safely and not disappear after submission.
- Safety: fire, flood, smoke, gas, and electrical hazards should escalate immediately.
- Security: only authenticated university users should access the reporting and admin flows.
- Resilience: the core reporting path should continue even if external services fail.

The project plan originally described PostgreSQL, S3, Twilio, and Entra ID as the enterprise stack. The current implementation keeps the same design idea, but uses SQLite for local persistence and stubbed adapters for the external services so the workflow stays lightweight and demo-friendly.


## Architecture

ClassResolve follows a layered MVC-style structure adapted for Next.js App Router.

### Main Layers

- View layer: React UI in `src/app/page.tsx`
- Controller layer: thin Next.js API routes in `src/app/api/*`
- Service layer: business logic in `src/lib/services/*`
- Model layer: Prisma-backed repositories in `src/lib/repositories/*`

### Core Flow

1. The user logs in through the auth flow.
2. The UI calls an API route.
3. The route checks auth and forwards the request to a service.
4. The service validates input, triages the incident, and writes to the repository.
5. Notifications and events are triggered without blocking ticket creation.

### Design Patterns Used

- Strategy: priority triage in `src/lib/strategies/priority-strategy.ts`
- Factory: notification plans in `src/lib/factories/notification.factory.ts`
- Observer: ticket lifecycle events in `src/lib/observers/ticket-events.ts`
- Adapter: external integrations in `src/lib/adapters/*`
- Chain of Responsibility: input validation in `src/lib/middleware/validation.ts`
- Repository: database access in `src/lib/repositories/*`


### UI Flow

```mermaid
flowchart TD
  A[Login] --> B[Professor View]
  A --> C[Admin View]

  B --> D[Create Ticket]
  B --> E[Endorse Template]
  B --> F[View My Classes]
  D --> G[API Route]
  E --> G

  G --> H[Service Layer]
  H --> I[Validation]
  H --> J[Triage]
  H --> K[Repository Save]
  H --> L[Notification + Events]

  C --> M[Dashboard]
  C --> N[Ticket Queue]
  C --> O[Contractor Assignment]
  C --> P[SLA Monitoring]
```

## Risk Analysis

The project’s fault-tree thinking is centered on one high-impact scenario: a catastrophic lab flood or similar safety incident.

- Detection failure: nobody notices the issue in time.
- Routing failure: the issue is reported, but the triage system misclassifies it.
- Response failure: the issue reaches the queue, but humans are too slow to act.

The code addresses the routing and response parts through automatic keyword triage and SLA escalation. Detection is still a separate problem and would need sensors or another upstream source of truth.


### Fault Tree

```mermaid
flowchart TD
  A[Catastrophic Lab Flood] --> B[Detection Failure]
  A --> C[Routing Failure]
  A --> D[Response Failure]

  B --> B1[No sensor or no report]
  B --> B2[Issue occurs off-hours]

  C --> C1[Triage misses keyword]
  C --> C2[Ticket saved with wrong priority]
  C --> C3[Room context not linked]

  D --> D1[Human queue delay]
  D --> D2[SLA not acknowledged]
  D --> D3[Notification not delivered]

  C3 --> E[Unsafe incident stays hidden]
  D2 --> E
  D3 --> E
  B1 --> E
  B2 --> E
```

## ALARP And Safety

ALARP means As Low As Reasonably Practicable. In this project, that principle shows up in the keyword safety net and the SLA timer.

- Priority 1 keywords such as fire, flood, smoke, gas, and exposed wire trigger immediate escalation.
- The ticket is not left to human judgment when the risk is obvious.
- Priority 1 tickets get a short SLA window so a missed acknowledgment becomes an explicit escalation event.

This is the main safety argument for the system: the logic reduces the chance of a dangerous incident being ignored for too long.

## Graceful Degradation

The system is designed so the core reporting path does not depend on every external service being healthy.

- If storage is unavailable, the ticket can still be created without blocking the user flow.
- If messaging fails, the notification attempt can fail without stopping ticket persistence.
- If auth is stubbed or replaced later, the adapter boundary keeps the rest of the code stable.

That means the app should still accept and process the important part of the workflow even when peripheral services are degraded.

## Summary

ClassResolve turns facility safety from an informal, untracked message chain into a structured incident process. The current implementation demonstrates the main dependability ideas in code: validation, triage, SLA handling, role checks, repeat detection, and decoupled service boundaries.


## API and Domain Model

The database schema models the main workflow:

- `User`: reporters, admins, contractors
- `Class`: course, room, schedule, instructor
- `TicketTemplate`: reusable templates for common issues
- `Ticket`: incident record with priority, status, and SLA data
- `TicketEndorsement`: template adoption record
- `Notification`: outbound alert log
- `SlaEscalation`: escalation history
- `Comment`: discussion on a ticket
- `AuditLog`: compliance trail

The main API groups are:

- `/api/auth/*` for login/logout and callback handling
- `/api/tickets/*` for creation, updates, comments, assignment, and SLA actions
- `/api/templates/*` for template management
- `/api/endorse` for template endorsement
- `/api/classes/*` for class and instructor data
- `/api/notifications/*` for notification history and retry
- `/api/dashboard/stats` for admin metrics
- `/api/seed` for demo data

## Usage

To build and run the app, use:

```shell
bun install
bun run db:generate
bun run db:push
bun run dev

# Production build
bun run build
bun run start
```

To load demo data:

```shell
curl -X POST http://localhost:3000/api/seed
```

## Screenshots

Add screenshots here for:

- Login screen
- Professor dashboard
- Template endorsement flow
- Admin ticket queue
- SLA escalation view

## Project Structure

```text
src/
├── app/
│   ├── api/              # API routes / controllers
│   ├── layout.tsx        # root layout and metadata
│   ├── page.tsx          # main view layer
│   └── globals.css       # global styles
├── lib/
│   ├── adapters/         # auth, messaging, storage adapters
│   ├── auth/             # auth helpers and middleware
│   ├── factories/        # notification factory
│   ├── middleware/       # validation chain
│   ├── observers/        # ticket event emitter
│   ├── repositories/     # Prisma data access
│   ├── services/         # ticket, auth, SLA, template, class services
│   ├── strategies/       # triage strategy
│   ├── stores/           # Zustand auth store
│   └── utils/            # helpers
└── prisma/
    └── schema.prisma     # database schema
```

## Demo Accounts

Demo users are defined in the auth adapter and seeded into the database.

- Admin: `admin@kau.edu.sa`
- Admin: `sara@kau.edu.sa`
- Reporter: `ahmed@kau.edu.sa`
- Reporter: `fatima@kau.edu.sa`
- Reporter: `omar@kau.edu.sa`
- Contractor: `hvac@contractor.sa`
- Contractor: `electric@contractor.sa`
- Contractor: `plumbing@contractor.sa`
- Contractor: `general@contractor.sa`

## Dependability Notes

- Safety-critical issues are prioritized by keyword rules.
- SLA deadlines are assigned automatically from priority.
- Repeat issues are flagged using room and ticket type context.
- Authentication is isolated behind an adapter so it can be replaced later.
- Notification failures do not block ticket creation.
- The seed route exists so the system can be shown with realistic demo data immediately.

## V2 Roadmap

- Real Entra ID integration
- Real Twilio messaging
- Real object storage for uploaded images
- More detailed analytics dashboards
- Arabic localization
- Smarter priority analysis
- Better notification retry handling

## License

MIT License
