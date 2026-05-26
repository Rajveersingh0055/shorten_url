import { useState } from "react";
import axios from "axios";
import Header from "./components/Header";
import UrlForm from "./components/UrlForm";
import ResultCard from "./components/ResultCard";
import ErrorMessage from "./components/ErrorMessage";
import RecentUrls from "./components/RecentUrls";

// Key used to read/write to localStorage
const STORAGE_KEY = "recentUrls";
const MAX_RECENT = 5;

// Read saved URLs from localStorage on page load.
// Returns an empty array if nothing is saved yet or if the data is corrupted.
const loadFromStorage = () => {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : [];
  } catch {
    return [];
  }
};

// Save the updated list back to localStorage.
const saveToStorage = (list) => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
};

// Add a new entry to the list:
//  - If the same shortUrl already exists, remove the old one first (avoid duplicates)
//  - Put the newest entry at the top
//  - Keep only the latest MAX_RECENT entries
const addToRecent = (list, newEntry) => {
  const filtered = list.filter((item) => item.shortUrl !== newEntry.shortUrl);
  const updated = [newEntry, ...filtered];
  return updated.slice(0, MAX_RECENT);
};

function App() {
  const [longUrl, setLongUrl] = useState("");
  const [shortUrl, setShortUrl] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  // Load saved recent URLs once when the component first mounts
  const [recentUrls, setRecentUrls] = useState(loadFromStorage);

  const apiBaseUrl = import.meta.env.VITE_API_BASE_URL || "";

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setShortUrl("");

    // 1. Client-side: check for empty input (after trimming spaces)
    const trimmedUrl = longUrl.trim();
    if (!trimmedUrl) {
      setError("Please enter a URL.");
      return;
    }

    // 2. Client-side: basic format check before hitting the server
    try {
      const parsed = new URL(trimmedUrl);
      if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
        setError("URL must start with http:// or https://");
        return;
      }
    } catch {
      setError("That doesn't look like a valid URL. Example: https://example.com");
      return;
    }

    // 3. Send to backend
    try {
      setIsLoading(true);
      const response = await axios.post(`${apiBaseUrl}/api/shorten`, {
        originalUrl: trimmedUrl,
      });

      const newShortUrl = response.data.shortUrl;
      setShortUrl(newShortUrl);
      setLongUrl(""); // clear input on success

      // 4. Save to localStorage and update displayed list
      const newEntry = { originalUrl: trimmedUrl, shortUrl: newShortUrl };
      const updatedList = addToRecent(recentUrls, newEntry);
      setRecentUrls(updatedList);
      saveToStorage(updatedList);

    } catch (err) {
      // Network error — server is offline or unreachable
      if (!err.response) {
        setError("Cannot reach the server. Please check your connection.");
        return;
      }
      // Server returned a 4xx / 5xx with a message
      const message =
        err.response.data?.message || "Something went wrong. Please try again.";
      setError(message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-sky-50 via-teal-50 to-cyan-50 flex flex-col">
      <Header />

      <main className="flex-1 flex items-start justify-center pt-16 px-4 pb-16">
        <div className="w-full max-w-md">
          <div className="mb-6 text-center">
            <h1 className="text-2xl font-bold text-sky-900">Shorten a URL</h1>
            <p className="text-sm text-teal-400 mt-1">
              Paste a long link and get a short one instantly.
            </p>
          </div>

          <div className="bg-white/80 backdrop-blur-sm border border-sky-100 rounded-2xl p-6 shadow-lg shadow-sky-100">
            <UrlForm
              longUrl={longUrl}
              setLongUrl={setLongUrl}
              onSubmit={handleSubmit}
              isLoading={isLoading}
            />
            <ErrorMessage message={error} />
            {shortUrl && <ResultCard shortUrl={shortUrl} />}
          </div>

          {/* Recent URLs — shown below the card, only if there is history */}
          <RecentUrls recentUrls={recentUrls} />
        </div>
      </main>
    </div>
  );
}

export default App;
