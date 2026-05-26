const ErrorMessage = ({ message }) => {
  if (!message) return null;

  return (
    <div className="mt-3 flex items-start gap-2 px-3 py-2.5 bg-rose-50 border border-rose-200 rounded-xl">
      <span className="text-rose-400 mt-px">⚠️</span>
      <p className="text-sm text-rose-600">{message}</p>
    </div>
  );
};

export default ErrorMessage;
