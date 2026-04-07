export function ErrorState({ message }: { message: string }) {
  return (
    <div className="rounded-[1.75rem] border border-red-200 bg-red-50/95 p-5 text-sm text-red-900 shadow-panel">
      {message}
    </div>
  );
}
