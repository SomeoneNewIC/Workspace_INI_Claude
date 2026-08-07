export function Loading() {
  return (
    <div className="flex items-center justify-center p-8">
      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
      <span className="ml-2 text-gray-600">Loading...</span>
    </div>
  );
}

export function LoadingSpinner() {
  return <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>;
}
