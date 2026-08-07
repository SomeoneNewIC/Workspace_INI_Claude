export function ErrorMessage({ message, onDismiss }: { message: string; onDismiss?: () => void }) {
  return (
    <div className="bg-red-50 border border-red-200 rounded-md p-4 mb-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center">
          <span className="text-red-600 font-semibold">Error:</span>
          <span className="text-red-700 ml-2">{message}</span>
        </div>
        {onDismiss && (
          <button onClick={onDismiss} className="text-red-600 hover:text-red-800">
            ✕
          </button>
        )}
      </div>
    </div>
  );
}

export function ErrorBoundary({ children, error }: { children: React.ReactNode; error?: string }) {
  if (error) {
    return <ErrorMessage message={error} />;
  }
  return <>{children}</>;
}
