# URL Shortener — Fresher Assignment Project

A full-stack URL shortener where you paste a long link and get a short one back. That short link redirects anyone who visits it to the original URL. Built as a fresher assignment to practice connecting a React frontend to a real backend with a database.

---

## Why I Built This

The assignment asked for a full-stack project. I picked a URL shortener because it's small enough to finish in a day but still touches everything: a frontend form, a REST API, a database, and redirect logic. It also gave me a reason to try `nanoid` which I'd been curious about.

---

## Stack

| Part | Technology | Reason |
|------|-----------|--------|
| Frontend | React + Vite | Fast to set up, good DX |
| Styling | Tailwind CSS | Utility classes are quicker than writing custom CSS for small projects |
| HTTP client | Axios | Simpler error handling than raw `fetch` for beginners |
| Backend | Express (Node.js) | Minimal boilerplate, easy to learn |
| Database | MongoDB + Mongoose | Flexible schema, free Atlas tier |
| Short code | nanoid | Generates short URL-safe random strings |

---

## Features

- Paste any `http://` or `https://` URL and get a 6-character short link
- Short links redirect to the original URL
- **Same URL shortened twice returns the same short link** — no duplicate entries in the database
- Validates the URL on both the frontend and backend
- Trims whitespace from the input so `" https://google.com "` still works
- Friendly error messages for empty input, bad URLs, and server errors
- Copy-to-clipboard button on the result
- **Recent links panel** — shows the last 5 URLs shortened in this browser, persisted across page refreshes using localStorage

---

## Folder Structure

```
assignment_project/
├── client/                        # React + Vite frontend
│   ├── src/
│   │   ├── components/
│   │   │   ├── Header.jsx         # Top bar with logo
│   │   │   ├── UrlForm.jsx        # Input + submit button
│   │   │   ├── ResultCard.jsx     # Shows the short URL + copy button
│   │   │   ├── ErrorMessage.jsx   # Displays error text
│   │   │   └── RecentUrls.jsx     # Last 5 shortened URLs from localStorage
│   │   ├── App.jsx                # State, form logic, API call
│   │   ├── main.jsx               # Entry point
│   │   └── index.css              # Tailwind directives
│   ├── tailwind.config.js
│   ├── vite.config.js             # Proxies /api to localhost:5000
│   └── package.json
│
├── server/
│   ├── src/
│   │   ├── config/
│   │   │   └── db.js              # MongoDB connection
│   │   ├── models/
│   │   │   └── Url.js             # Mongoose schema
│   │   └── index.js               # Express routes
│   ├── .env                       # Your environment variables (not committed)
│   ├── .env.example               # Template to share what vars are needed
│   └── package.json
│
├── README.md
└── AI_LOG.md
```

---

## API

### `POST /api/shorten`

Takes a long URL. If the URL has been shortened before, returns the existing short link. If it's new, creates and saves one.

**Request body**
```json
{ "originalUrl": "https://example.com/some/long/path" }
```

**Success — 201** (new URL, created)
```json
{
  "originalUrl": "https://example.com/some/long/path",
  "shortCode": "aB3xYz",
  "shortUrl": "http://localhost:5000/aB3xYz"
}
```

**Success — 200** (URL already existed, returning existing record)
```json
{
  "originalUrl": "https://example.com/some/long/path",
  "shortCode": "aB3xYz",
  "shortUrl": "http://localhost:5000/aB3xYz"
}
```

**Errors**
| Status | Message |
|--------|---------|
| 400 | `Please provide a URL.` |
| 400 | `Invalid URL. Make sure it starts with http:// or https://` |
| 500 | `Server error. Please try again later.` |

---

### `GET /:code`

Looks up the short code in the database and redirects to the original URL.

- **302** → redirects to original URL
- **400** → `Invalid short code.` (if the code looks malformed)
- **404** → `This short link does not exist.`
- **500** → `Server error. Please try again later.`

---

## Environment Variables

Create a file at `server/.env`. You can copy `server/.env.example` as a starting point.

```env
PORT=5000
MONGO_URI=mongodb+srv://<user>:<password>@cluster.mongodb.net/<dbname>
BASE_URL=http://localhost:5000
```

| Variable | What it does |
|----------|-------------|
| `PORT` | Port the Express server runs on |
| `MONGO_URI` | Your MongoDB connection string (Atlas or local) |
| `BASE_URL` | Prepended to short codes in the API response. Change this if you deploy. |

---

## Setup

### You need

- Node.js v18 or newer
- A MongoDB database — [Atlas free tier](https://www.mongodb.com/atlas) works fine

### Backend

```bash
cd server
npm install
```

Edit `server/.env` with your MongoDB URI, then:

```bash
npm run dev
```

Runs on `http://localhost:5000`. Nodemon watches for file changes.

### Frontend

Open a second terminal:

```bash
cd client
npm install
npm run dev
```

Runs on `http://localhost:5173`.

The Vite config already proxies `/api/*` calls to `localhost:5000`, so you don't need to touch CORS settings during development.

---

## Edge Cases Handled

| Case | How |
|------|-----|
| Empty input | Caught on the frontend before the request is sent |
| Spaces around the URL | `trim()` runs on both frontend and backend |
| Invalid URL format | `new URL()` check on frontend; same check on backend as a second layer |
| Non-http/https protocols | Explicitly rejected — `ftp://`, `javascript:`, etc. are blocked |
| **Duplicate URL submission** | Backend checks with `findOne()` first — returns the existing short link instead of creating a new entry |
| Short code collision | Backend retries up to 5 times before returning a 500 |
| Short code not in DB | Returns a clear 404 |
| Server offline | Frontend detects `err.response` is undefined and shows "Cannot reach the server" |
| Malformed short code (too long) | Backend rejects codes longer than 20 characters before querying the DB |

---

## What I'd Improve with More Time

A few things I noticed but didn't add because they felt out of scope for a fresher assignment:

- **Click tracking** — store a `clicks` counter in the Url model and increment it on each redirect. Useful data and only adds 2 lines to the schema.
- **Expiry dates** — let users optionally set a TTL on their short links. MongoDB has native TTL indexes for this.
- **Custom short codes** — let the user type their own code instead of getting a random one.
- **Input debouncing** — a simple `disabled` state on the button handles the worst case already, but proper debouncing would be cleaner.
- **Environment-based BASE_URL** — right now if you deploy the backend, you have to remember to update `.env`. Deriving it from `req.protocol + req.hostname` and only falling back to the env variable would be more robust.

---

## AI Usage

I used AI assistance during this project for the following things:

- Setting up the initial Express + MongoDB + ES module boilerplate (`__dirname` workaround with `import.meta.url`)
- Debugging a dotenv path issue where `.env` wasn't loading because the path pointed to the wrong directory
- Reviewing error handling edge cases — the `req.body` guard, the capped retry loop, and the offline server detection
- Fixing the duplicate URL bug — AI suggested the `findOne()` approach, I implemented it and added the schema-level `unique` index
- Adding the recent links feature — AI helped with the localStorage structure and the `useState` lazy initializer pattern
- Writing and formatting this README

All the core logic — the route structure, the Mongoose schema decisions, the component architecture, and how state flows through the app — I understood and wrote myself. I used AI more like a rubber duck that can also type.
