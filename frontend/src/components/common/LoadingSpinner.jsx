const LoadingSpinner = ({ size = "md", fullScreen = false }) => {
  const sizes = { sm: "h-5 w-5", md: "h-8 w-8", lg: "h-12 w-12" };

  if (fullScreen) {
    return (
      <div className="fixed inset-0 bg-indigo-950/80 flex items-center justify-center z-50">
        <div className="flex flex-col items-center gap-4">
          <div className={`${sizes[size]} border-4 border-indigo-200/30 border-t-indigo-400 rounded-full animate-spin`} />
          <p className="text-indigo-300 text-sm font-medium">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-center justify-center py-10">
      <div className={`${sizes[size]} border-4 border-indigo-200/30 border-t-indigo-400 rounded-full animate-spin`} />
    </div>
  );
};

export default LoadingSpinner;
