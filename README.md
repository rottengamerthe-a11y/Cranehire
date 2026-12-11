# CraneHire Desk

A fictional crane-hire enquiry workflow prototype. The demo starts with sample records and stores new enquiries, status changes, and internal notes in this browser's local storage. It does not represent D Lawlor Crane Hire or confirm bookings.

The workspace also includes per-enquiry customer conversations, editable quotations, follow-up tasks, and jobs. All records and their links are stored together in local browser storage. Outgoing messages and quotation delivery are simulated; demo quotations use fictional prices and are not estimates. A job can only be created after a quotation is marked accepted and a staff member explicitly converts it.

Simulated quotation sending moves New or Under Review enquiries to Quoted; completing a linked job moves its enquiry to Completed. Sending a quotation never creates a booking.

## Run locally

```sh
npm install
npm run dev
```

The dashboard and enquiry form work without Supabase or email credentials. New submissions display a unique reference and record both the office notification and customer acknowledgement as **simulated**. Communications and quote sending are also simulated; no email is sent.

## Design and implementation records

- [`docs/UI_LIBRARY_RESEARCH.md`](docs/UI_LIBRARY_RESEARCH.md) — candidate libraries, real source links, licensing and rejected components.
- [`docs/DESIGN_SYSTEM.md`](docs/DESIGN_SYSTEM.md) — colour, type, spacing, components, motion and accessibility rules.
- [`docs/UI_IMPLEMENTATION_REPORT.md`](docs/UI_IMPLEMENTATION_REPORT.md) — what changed, integrated-component sources, build and workflow verification, and remaining UX issues.
- [`DESIGN.md`](DESIGN.md) and [`PRODUCT.md`](PRODUCT.md) — original visual and product intent.

## Real email delivery

For a deployed version, route notifications through a server-side Supabase Edge Function (or another trusted backend) connected to an email provider such as Resend. Store `RESEND_API_KEY` and `OFFICE_EMAIL` as backend secrets (for Supabase, use `supabase secrets set RESEND_API_KEY=... OFFICE_EMAIL=...`); never put provider credentials in `VITE_*` variables or browser code. The function should send an office alert and a customer receipt that says the enquiry was received, not confirmed or booked. Replace the local notification simulation with a call to that function.

The current local-storage database is browser-specific demo persistence, not shared or production storage. A deployed multi-user version should write enquiries, communications, quotations, follow-ups, jobs, and activity to a server-side database such as Supabase and enforce its access policies there. Keep email provider credentials server-side and replace the simulated notification/message handlers with a trusted backend call.
# Cranehire
