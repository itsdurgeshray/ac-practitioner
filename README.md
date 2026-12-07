# Autonomic Coaching practitioner platform

Where Justin, Dr Ngoie and Danielle work each client through the practitioner workflow
(Miro board **AC Workflow · 2 · Practitioner workflow**). Part of the same ecosystem as the admin
platform, with the same design: built on **Tailwind and shadcn/ui**, themed so every component
measures the same as the admin's design system components.

## Run it

```bash
npm install
npm run dev
```

Open http://localhost:5194 and sign in as:

| Email                              | Who            | Role                            |
| ---------------------------------- | -------------- | ------------------------------- |
| `justin@autonomicwellness.co.za`   | Justin Maguire | Coach and preventative medicine |
| `ngoie@autonomicwellness.co.za`    | Dr B. Ngoie    | Medical doctor                  |
| `danielle@autonomicwellness.co.za` | Danielle       | Lifestyle coach                 |

Any 6 digit code passes the two-step check in this prototype.

## The workflow

| Board                  | Where                                                                                                                                                                                                                                          |
| ---------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| P1 · New client        | Client › Intake and discovery: intake answers, preparation notes, book the discovery call, outcome Proceed (6, 12 or 18 months) or Not proceeding (reason marked in the CRM).                                                                  |
| P2 · Tests             | Client › Tests: questionnaire scores beside a Zoho Inventory test picker, the quote builds itself, admin team as fallback. Optional Dr Ngoie approval (open question, a setting).                                                              |
| P3 · Findings and plan | Client › Findings and plan: results and raw lab data, free-text overview, recommendation lines from dropdowns (item, period of intervention, period of application, dosing). Quantity is worked out and rounded up to whole packs.             |
| P4 · Medical review    | Client › Medical review and the Medical reviews queue: accept, amend or reject with a required reason; a new version each resubmission; version history; Dr Ngoie's prescriptions for compounded medication, peptides and scheduled medicines. |
| P5 · Review call       | Client › Review call and the Review calls list: unlocks after both approve; collective booking only offers times both are free; script owner and call length are settings; consent is required to close the call, and recording is noted.      |
| P6 · Coaching track    | Client › Coaching track: Danielle's weekly lifestyle sessions, Justin's fortnightly preventative medicine sessions, the Caspian rhythm assessment after interventions start, and medical concerns that go to Dr Ngoie.                         |

**Today** gives each practitioner their own queue. **Calendar** lists discovery calls, review calls
and sessions. **Workflow settings** holds the board's open questions.

## Design parity with the admin

- `src/styles/globals.css` copies every design system token into Tailwind's theme
  (colours, 2px spacing, radii 4–24, elevation e1–e4, type 12/14/16/20/32).
- `src/components/ui/*` are shadcn components restyled to the design system values: 40px controls,
  10px radius, the green CTA, 18px checkboxes, 36 × 20 switches, 24px badges, 480px dialogs, 440px sheets,
  44px table headers and 60px rows.
- `src/lib/utils.ts` teaches `tailwind-merge` the custom scales; without it `text-14` is dropped next
  to a colour class.
- Measured against the admin in the browser: side rail, top bar, page title, cards, KPIs, buttons,
  search, pills, table header and cells, badges, avatars, pagination and breadcrumbs compute to the same
  sizes, spacing, type and colours.

## Prototype limits

Data lives in the browser (`localStorage`, key `ac-practitioner`); swap `load` and `commit` in
`src/lib/store.ts` for API calls. "Mark quote paid (admin)" and "Receive results (lab feed)" stand in
for the admin platform and the lab integration.
