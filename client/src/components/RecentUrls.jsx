const RecentUrls = ({ recentUrls }) => {
  if (!recentUrls || recentUrls.length === 0) return null;

  return (
    <div className="mt-6">
      <h2 className="text-xs font-semibold text-sky-500 uppercase tracking-widest mb-3">
        🕐 Recent links
      </h2>

      <ul className="space-y-2">
        {recentUrls.map((entry) => (
          <li
            key={entry.shortUrl}
            className="bg-white/80 border border-sky-100 rounded-xl px-4 py-3
                       hover:border-sky-200 hover:shadow-sm transition-all duration-150"
          >
            <p
              className="text-xs text-sky-300 truncate mb-1"
              title={entry.originalUrl}
            >
              {entry.originalUrl}
            </p>
            <a
              href={entry.shortUrl}
              target="_blank"
              rel="noreferrer"
              className="text-sm font-medium text-teal-600 hover:text-teal-800 hover:underline transition-colors"
            >
              {entry.shortUrl}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default RecentUrls;
