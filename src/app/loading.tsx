export default function GlobalLoading() {
  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
      <div className="flex flex-col items-center gap-3">
        <div className="h-8 w-8 rounded-full border-3 border-blue-200 border-t-blue-600 animate-spin" />
        <p className="text-xs font-medium text-slate-500">Loading...</p>
      </div>
    </div>
  );
}
