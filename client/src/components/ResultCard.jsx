import { useState } from "react";

const ResultCard = ({ shortUrl }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(shortUrl);
    } catch {
      const el = document.createElement("textarea");
      el.value = shortUrl;
      document.body.appendChild(el);
      el.select();
      document.execCommand("copy");
      document.body.removeChild(el);
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="mt-4 p-4 bg-green-50 border border-green-200 rounded-xl">
      <p className="text-xs font-semibold text-green-600 uppercase tracking-wide mb-2">
        🎉 Your short link
      </p>
      <div className="flex items-center gap-2">
        <a
          href={shortUrl}
          target="_blank"
          rel="noreferrer"
          className="flex-1 text-sm font-medium text-emerald-700 hover:text-emerald-900 hover:underline truncate transition-colors"
        >
          {shortUrl}
        </a>
        <button
          id="copy-btn"
          onClick={handleCopy}
          className={`flex-shrink-0 text-xs font-medium px-3 py-1.5 rounded-lg border transition-all duration-200
            ${copied
              ? "bg-green-200 border-green-300 text-green-700"
              : "bg-white border-green-200 text-green-600 hover:bg-green-100"
            }`}
        >
          {copied ? "✓ Copied!" : "Copy"}
        </button>
      </div>
    </div>
  );
};

export default ResultCard;
