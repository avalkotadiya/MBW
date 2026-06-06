import { cn } from "@/lib/utils/cn";

export function SectionHeading({
  title,
  subtitle,
  className,
}: {
  title: string;
  subtitle?: string;
  className?: string;
}) {
  return (
    <div className={cn(className)}>
      <h2 className="text-2xl text-ink md:text-3xl">{title}</h2>
      {subtitle ? <p className="mt-2 text-ink-soft">{subtitle}</p> : null}
    </div>
  );
}
