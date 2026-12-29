type EmptyStateProps = {
  title: string;
  message: string;
};

export function EmptyState({ title, message }: EmptyStateProps) {
  return (
    <div className="rounded-xl border border-academy-line/10 bg-academy-panel p-4 md:p-5">
      <h3 className="font-display text-lg font-semibold leading-tight text-academy-foreground">{title}</h3>
      <p className="mt-2 max-w-2xl text-sm leading-6 text-academy-mist">{message}</p>
    </div>
  );
}
