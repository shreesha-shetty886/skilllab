# StudySprint

StudySprint helps college students manage assignments across several courses and decide what to work on next. Add a deadline, pick an assignment, and turn the time you have into a checklist you can save and check off.

## Milestone 2 problem statement

Students often receive coursework through several channels and struggle to prioritize deadlines or break large assignments into manageable steps. StudySprint keeps coursework in a single dashboard and uses assignment notes, course information, and a study-time budget to suggest concrete next actions. The idea was inspired by deadline planning in [Duegooder on Product Hunt](https://www.producthunt.com/products/duegooder).

## Try it

1. Open **Dashboard** to see upcoming coursework and completion totals. The app starts with six example assignments.
2. Select **New assignment**, enter a title, course, due date, and any notes, then save. Use **Assignments** to search, filter, edit, mark complete, or delete coursework.
3. Open **Study plan**, choose an assignment, and enter how many minutes you have. Choose **Generate with Gemini** for assignment-specific steps. **Use guided checklist** provides a reusable template when Gemini is unavailable.
4. Save the checklist and check off steps as you go. Assignments and saved plans are stored in this browser.

## Run locally

Install Node.js 22.13 or later, then run the following in this folder.

```sh
npm ci
npm run dev
```

Open the local URL printed by Vite. For Gemini, copy `.env.example` to `.env.local`, set `GEMINI_API_KEY` to a key from [Google AI Studio](https://aistudio.google.com/api-keys), then restart Vite. On hosted deployments, set the same variable in the server's secret settings. Set `GEMINI_MODEL` if your Google AI project uses a different model with structured output support. Environment files with real values are ignored by Git.

```sh
npm test
npm run build
npm run preview
```

## How it works

| Requirement | Implementation |
| --- | --- |
| React components and routing | Functional JSX components with destructured props and React Router for `/`, `/assignments`, and `/plan` |
| Hooks and Context | `AssignmentProvider` uses `createContext`, `useState`, and `useEffect`. Components use `useContext` for shared CRUD operations and browser persistence. |
| Forms and dynamic data | Controlled forms validate titles, courses, dates, and study durations. Search, status filters, assignment rows, and checklist steps update from React state. |
| Responsive UI | Tailwind CSS, Flexbox, and Grid adapt the layout and reusable controls for desktop and mobile. |
| REST and AI integration | `POST /api/plan` validates the request, sends selected assignment details and the time budget to Gemini, and returns a validated checklist. `GET /api/plan/status` reports whether the server is configured. |
| Deployment | `npm run build` builds the React client and packages the server routes and assets as a deployable Cloudflare Worker. |

## Screenshots

- [Desktop dashboard](screenshots/01-dashboard.png)
- [Assignment manager](screenshots/02-assignments.png)
- [Saved study checklist](screenshots/03-study-plan.png)
- [Mobile dashboard](screenshots/04-mobile-dashboard.png)
