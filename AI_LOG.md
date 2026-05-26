# AI Log — URL Shortener Assignment

A record of where I used AI tools during this project, what they gave me, and what I ended up changing. Kept honest — some suggestions were good, some needed fixing.

---

## Entry 1 — Express Server Boilerplate

**Tool:** ChatGPT  
**Date:** 2026-05-26

**What I asked:**  
How to set up a basic Express server using ES modules (import/export instead of require).

**What AI generated:**  
A working Express server with `import express from 'express'` and the `__dirname` workaround using `fileURLToPath` and `path.dirname`. Also included `dotenv` setup.

**What I changed:**  
The AI put `dotenv.config()` at the very top before importing other files, which was correct. But the path it passed to `dotenv.config()` was just `'.env'` — which only works if you run the server from the project root. Since I run it from inside `server/`, I had to change it to use `path.resolve(__dirname, '..', '.env')` to actually find the file. Spent more time debugging this than I expected.

---

## Entry 2 — MongoDB Connection Helper

**Tool:** ChatGPT  
**Date:** 2026-05-26

**What I asked:**  
Write a `connectDB` function using Mongoose that I can call before starting the server.

**What AI generated:**  
A function that called `mongoose.connect()` inside a try/catch and called `process.exit(1)` on failure.

**What I changed:**  
The AI put `process.exit(1)` inside the helper itself, which means the helper is now responsible for shutting down the app. That felt wrong — the helper should just connect, and the caller (`index.js`) should decide what to do on failure. I changed it to re-throw the error so `index.js` handles the exit. Small thing but made the code cleaner.

---

## Entry 3 — Mongoose URL Schema

**Tool:** GitHub Copilot (inline suggestion)  
**Date:** 2026-05-26

**What I asked:**  
Started typing `const urlSchema = new mongoose.Schema({` and let Copilot suggest the fields.

**What AI generated:**  
It suggested `originalUrl`, `shortUrl`, and `createdAt` as fields.

**What I changed:**  
The suggested schema stored the full `shortUrl` (like `http://localhost:5000/abc123`) in the database, which is wrong — if I ever change the domain, all stored links break. I changed it to only store the `shortCode` (e.g., `abc123`) and build the full short URL at response time using the `BASE_URL` env variable. Also added a `unique: true` index on `shortCode` which Copilot didn't include.

---

## Entry 4 — URL Validation Logic

**Tool:** ChatGPT  
**Date:** 2026-05-26

**What I asked:**  
How to check if a string is a valid URL in Node.js without installing a library.

**What AI generated:**  
A function using `new URL(value)` inside a try/catch. If it throws, the URL is invalid.

**What I changed:**  
The function it gave me returned `true` for things like `ftp://example.com` and `javascript:alert(1)` because the `URL` constructor accepts those. I added an explicit check for `parsed.protocol === 'http:' || parsed.protocol === 'https:'` to only allow web URLs. Also updated the error message to be more specific — the original message just said "Invalid URL" which doesn't tell the user what to fix.

---

## Entry 5 — nanoid for Short Code Generation

**Tool:** ChatGPT  
**Date:** 2026-05-26

**What I asked:**  
How to use nanoid to generate a short code and make sure it doesn't already exist in the database.

**What AI generated:**  
A `do...while` loop that kept generating codes until it found one not in the database.

**What I changed:**  
The `do...while` loop has no exit condition — if the database somehow fills up or a bug causes every check to return `true`, it would loop forever and hang the server. I replaced it with a `for` loop capped at 5 retries that throws an error if it can't find a unique code. In practice 5 retries is overkill for a 6-character nanoid, but it's safer.

---

## Entry 6 — React Component Structure

**Tool:** ChatGPT  
**Date:** 2026-05-26

**What I asked:**  
How to split a URL shortener form into multiple React components.

**What AI generated:**  
Suggested four components: `Header`, `UrlForm`, `ResultCard`, and `ErrorMessage`. Gave me skeleton code for each with props laid out.

**What I changed:**  
The skeletons were fine but the AI put all the state (`longUrl`, `shortUrl`, `error`, `isLoading`) inside `UrlForm` and passed callbacks around in a way that got messy. I moved all state up to `App.jsx` and just passed down what each component needs. Also the generated `ResultCard` didn't have a copy button — I added that myself since it's the most useful feature of a URL shortener.

---

## Entry 7 — Frontend Error Handling

**Tool:** ChatGPT  
**Date:** 2026-05-26

**What I asked:**  
How to handle axios errors in React and show a message to the user.

**What AI generated:**  
A catch block that read `err.response?.data?.message` and fell back to a generic string.

**What I changed:**  
The generated code treated all errors the same. But there are actually two different situations: the server returned an error (4xx/5xx), and the server is completely unreachable (network error). For the second case, `err.response` is `undefined`, so I added a separate check for that and showed "Cannot reach the server. Please check your connection." instead of a generic message. Also added a client-side URL format check before the request even goes out, so obvious invalid input gets caught without a round trip.

---

## Entry 8 — Tailwind CSS Setup

**Tool:** ChatGPT  
**Date:** 2026-05-26

**What I asked:**  
How to add Tailwind CSS to a Vite + React project.

**What AI generated:**  
Installation steps: `npm install -D tailwindcss postcss autoprefixer`, then `npx tailwindcss init -p`, then update `tailwind.config.js` content paths and add the `@tailwind` directives to `index.css`.

**What I changed:**  
The steps themselves were correct. The config it generated had an empty `content: []` array which meant Tailwind wasn't scanning any files and none of the classes would show up. I updated it to `["./index.html", "./src/**/*.{js,jsx}"]`. Easy fix once I saw nothing was working in the browser.

---

## Entry 9 — README Formatting

**Tool:** Antigravity (AI coding assistant)  
**Date:** 2026-05-26

**What I asked:**  
Help me write a README that sounds honest and beginner-friendly, not corporate.

**What AI generated:**  
A full README with sections for stack, folder structure, API docs, environment variables, setup instructions, edge cases handled, and a "what I'd improve" section.

**What I changed:**  
The first draft used some phrasing that felt too polished — things like "seamlessly integrates" and "robust validation pipeline." I simplified those to plain English. Also rewrote the AI usage section because the draft made it sound like I barely touched the code, which wasn't accurate. The structure and most of the content stayed the same.

---

## Entry 10 — Debugging the dotenv Path Issue

**Tool:** Antigravity (AI coding assistant)  
**Date:** 2026-05-26

**What I asked:**  
The server was crashing with "MONGO_URI is missing" even though the `.env` file had it. Asked for help figuring out why.

**What AI generated:**  
Spotted that `dotenv.config()` was pointing to `path.resolve(__dirname, '..', '..', '.env')` — two levels up from `src/`, which lands at the project root, not `server/`. The `.env` file was actually in `server/`, one level up from `src/`. Changed `'..'` twice to `'..'` once.

**What I changed:**  
Nothing — that diagnosis was correct and the one-line fix worked immediately. This was probably the most useful thing AI helped with during the project because I'd been staring at it for 20 minutes.



## Entry 11 — Fixing Duplicate URL Entries

**Tool:** ChatGPT  
**Date:** 2026-05-26

**What I asked:**  
"In my URL shortener app, shortening the same URL multiple times creates different short links every time. How can I fix this properly using Express and MongoDB?"

**What AI generated:**  
Suggested checking the database first before generating a new short code — use `findOne()` to search for an existing entry with the same `originalUrl`, and return it if found instead of always inserting a new document.

**What I changed:**  
The suggested code put the `findOne()` check in the right place but didn't update the Mongoose schema. I also added `unique: true` and `index: true` on `originalUrl` in the schema as a database-level safety net — if two requests somehow slip past the app-level check at the same time, MongoDB will reject the duplicate insert rather than silently storing it. Also changed the response status for returning an existing URL to `200` instead of `201`, since `201` means something was created and nothing was in this case.

---

## Entry 12 — Recent Links Feature (localStorage)

**Tool:** Antigravity (AI coding assistant)  
**Date:** 2026-05-26

**What I asked:**  
How to add a "last 5 shortened URLs" panel to the React frontend using localStorage, without any extra libraries or complex state.

**What AI generated:**  
Three helper functions (`loadFromStorage`, `saveToStorage`, `addToRecent`) kept outside the component, a new `RecentUrls` component that just receives the list as a prop and renders it, and `useState(loadFromStorage)` to initialize state from localStorage without a `useEffect`.

**What I changed:**  
The `addToRecent` function looked correct but I spent a few minutes reading through it to make sure the deduplication logic was right — it filters out any existing entry with the same `shortUrl` before prepending the new one, so if you shorten the same URL again it moves to the top instead of appearing twice. That behaviour made sense so I kept it. I also added a `title` attribute on the truncated original URL in `RecentUrls.jsx` so hovering shows the full URL — small thing but useful when the original is very long.