# Sacrament Meeting Planner

WDD 430 Weeks 02–05 assignment by Thubelihle Dlamini. A Next.js (App Router) app that helps bishoprics plan sacrament meeting agendas and lets members view and print the program for the current or any past week.

## Routes

Pages are organized with route groups. The folder names in parentheses don't appear in URLs.

| Route | Folder | Description |
| --- | --- | --- |
| `/` | `app/page.tsx` | Landing page |
| `/meetings` | `app/(public)/meetings` | Meetings, newest first, with search (`?query=`) and pagination (`?page=`, 5 per page) |
| `/meetings/[id]` | `app/(public)/meetings/[id]` | Full program for one meeting, with a print button |
| `/meetings/current` | `app/(public)/meetings/current` | Redirects to the most recent Sunday's meeting, or to `/meetings` if none is planned |
| `/meetings/new` | `app/(admin)/meetings/new` | Form to plan a new meeting (**sign-in required**) |
| `/meetings/[id]/edit` | `app/(admin)/meetings/[id]/edit` | Form to edit a meeting; shows "Meeting not found" for unknown ids (**sign-in required**) |
| `/login` | `app/login` | Bishopric sign-in |

The search matches the presiding or conducting leader, the meeting type, and speaker names or topics. Search and page live in the URL, so results survive a refresh, can be shared, and work with the back button.

## API

| Method & path | Response |
| --- | --- |
| `GET /api/meetings` | `200` with the first page of meetings; supports `?query=` and `?page=` (`400` for an invalid page) |
| `GET /api/meetings?date=YYYY-MM-DD` | `200` with meetings on that date; `400` if the date is not a real date |
| `GET /api/meetings/[id]` | `200` with the meeting; `400` if the id is not a positive whole number; `404` if not found |

## Database

Meetings are stored in a Neon PostgreSQL database connected through Vercel (Storage → Neon).

- `db/schema.sql` creates the `meetings` table; `db/seed.sql` inserts 12 meetings. Run both in Vercel → Storage → your database → Query.
- `lib/meetings-db.ts` queries it with `@neondatabase/serverless`. Every query uses the `sql` tagged template, so values are sent as parameters and can't inject SQL. Column aliases turn snake_case columns into the camelCase `SacramentMeeting` type.
- `addMeeting`, `updateMeeting` and `deleteMeeting` run live SQL (`INSERT`, `UPDATE`, `DELETE`).

## Creating, editing and deleting meetings (Week 04)

- **Server Actions** (`lib/actions.ts`): `createMeeting`, `updateMeeting` (bound to the meeting id) and `deleteMeeting`. Each validates with the `MeetingFormSchema` Zod schema, writes inside `try/catch`, calls `revalidatePath('/meetings')` and redirects.
- **Validation:** dates must be Sundays, required names and hymns are checked, the sacrament hymn is optional only on stake and General Conference Sundays, half-filled speaker rows are reported, and a duplicate date shows "A meeting is already planned for this date."
- **Accessible form** (`components/MeetingForm.tsx`): `useActionState`, a `<label>` for every input, grouped `<fieldset>`s, errors linked with `aria-describedby` in `aria-live="polite"` containers, and ids from `useId()` so they stay unique.
- **Error handling:** `error.tsx` in both route groups shows a friendly message with "Try Again" and a link back to `/meetings`; `not-found.tsx` handles unknown meeting ids on the edit page.
- **Checks:** `npm run lint` and `npm run build` pass; Lighthouse scores 100 for Accessibility, Best Practices and SEO on `/meetings` and `/meetings/new` (mobile and desktop).

## Bishopric sign-in (Week 05)

Members can view, search and print every program without signing in. Planning, editing and deleting meetings is limited to signed-in bishopric members.

- **Auth.js (NextAuth v5), Credentials provider:** `auth.config.ts` (shared settings and the `authorized` callback), `auth.ts` (checks the email and password with Zod, then `bcrypt.compare` against the stored hash) and `proxy.ts`.
- **Protected routes:** `/meetings/new` and `/meetings/[id]/edit`. Visitors who aren't signed in are redirected to `/login`, then returned to the page they wanted. Next.js 16 renamed `middleware.ts` to `proxy.ts`; it does the same job.
- **Server-side checks:** `createMeeting`, `updateMeeting` and `deleteMeeting` call `requireLeader()` first, so a request sent without a session is rejected even if someone bypasses the page.
- **UI:** "Plan a meeting", Edit and Delete only appear for signed-in leaders. The header shows "Bishopric sign in", or the leader's name and a Sign out button. Sessions are signed JWT cookies (the Auth.js default).
- **Accounts:** stored in a `users` table (`db/users.sql`) with bcrypt hashes only. There is no public sign-up; add each bishopric member with the script below.

### Set up sign-in

1. Create a secret and add it to `.env.local`: `npx auth secret` (or any random 32-byte base64 value as `AUTH_SECRET=...`).
2. Add a bishopric member: `node --env-file=.env.local scripts/create-leader.mjs` (asks for name, email and password; run again to change a password).
3. In Vercel, add the same `AUTH_SECRET` under Settings, Environment Variables, then redeploy.

## Metadata (Week 05)

- `app/layout.tsx`: default title, title template (`%s | Mbabane Ward`), description, `metadataBase` and Open Graph site name.
- `app/opengraph-image.png` (temple photo with the app name), `app/apple-icon.png` and `app/favicon.ico` are picked up by file name.
- `app/(public)/meetings/[id]/page.tsx`: `generateMetadata()` builds each program's title (the meeting date) and description (meeting type, who is conducting, speakers) from the database, with a "Meeting not found" title for unknown ids.
- `/meetings` and `/login` have their own titles and descriptions; the login and planning pages are marked `noindex`.

## Project structure

- `lib/types.ts`: `SacramentMeeting`, `Hymn`, `SpeakerItem`, `WardBusinessItem`, `MeetingType`
- `lib/meetings-db.ts`: database queries (`getMeetings`, `getMeetingsTotalPages`, `getMeetingById`, `getMeetingsByDate`, `addMeeting`, `updateMeeting`, `deleteMeeting`)
- `lib/actions.ts`: Server Actions with Zod validation, plus `authenticate` for sign-in; `lib/meeting-form.ts`: shared form types and helpers
- `lib/users-db.ts`: looks up a bishopric member by email; `lib/session.ts`: `getSession()` for pages and actions
- `lib/meeting-utils.ts`: date formatting, "most recent Sunday", meeting-type labels
- `components/`: `Header`, `Footer`, `NavLinks`, `MeetingSearch` (debounced, URL-based search), `Pagination`, `MeetingForm`, `DeleteMeetingButton`, `MeetingsError`, `MeetingCard`, `MeetingDetail`, `MeetingTypeBadge`, `PrintButton`, `CurrentDate`, `LoginForm`, `AuthStatus`

## Run locally

```bash
npm install
vercel link                 # once, to connect this folder to the Vercel project
vercel env pull .env.local  # downloads DATABASE_URL (never commit .env.local)
# add AUTH_SECRET to .env.local and create a leader (see "Set up sign-in")
npm run dev
```

Open http://localhost:3000.
