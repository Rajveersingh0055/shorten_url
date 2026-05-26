const UrlForm = ({ longUrl, setLongUrl, onSubmit, isLoading }) => {
  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <div>
        <label htmlFor="url" className="block text-sm font-medium text-teal-700 mb-1.5">
          Paste your long URL
        </label>
        <input
          id="url"
          type="url"
          placeholder="https://example.com/your/long/url"
          value={longUrl}
          onChange={(e) => setLongUrl(e.target.value)}
          disabled={isLoading}
          className="w-full px-4 py-2.5 text-sm text-gray-700 placeholder-teal-200
                     bg-teal-50 border border-teal-200 rounded-xl
                     focus:outline-none focus:ring-2 focus:ring-teal-300 focus:border-teal-300
                     disabled:opacity-50 transition-colors duration-150"
        />
      </div>

      <button
        type="submit"
        id="shorten-btn"
        disabled={isLoading}
        className="w-full py-2.5 px-4 text-sm font-semibold text-white
                   bg-gradient-to-r from-teal-400 to-sky-400
                   rounded-xl hover:from-teal-500 hover:to-sky-500
                   focus:outline-none focus:ring-2 focus:ring-sky-300 focus:ring-offset-1
                   disabled:opacity-50 disabled:cursor-not-allowed
                   transition-all duration-200 shadow-sm shadow-sky-200"
      >
        {isLoading ? "Shortening..." : "✨ Shorten URL"}
      </button>
    </form>
  );
};

export default UrlForm;
