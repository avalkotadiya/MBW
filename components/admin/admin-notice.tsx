export function AdminNotice({
  title,
  message,
  tone = "neutral",
}: {
  title: string;
  message: string;
  tone?: "neutral" | "error";
}) {
  const isError = tone === "error";
  return (
    <div
      className={
        isError
          ? "rounded-card border border-maroon/30 bg-maroon/5 p-6"
          : "rounded-card border border-cream bg-ivory-100 p-6"
      }
    >
      <h1 className={isError ? "font-display text-xl text-maroon" : "font-display text-xl text-ink"}>
        {title}
      </h1>
      <p className="mt-2 text-sm text-ink-soft">{message}</p>
    </div>
  );
}
