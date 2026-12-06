import type { ReactNode } from "react";

export function AuthShell({
  eyebrow,
  title,
  lede,
  children,
  aside,
}: {
  eyebrow: string;
  title: string;
  lede: string;
  children: ReactNode;
  aside: ReactNode;
}) {
  return (
    <div className="page">
      <section className="grid gap-6 py-16 md:py-24 lg:grid-cols-[0.95fr_1.05fr] lg:items-start">
        <div className="panel p-7 md:p-9">
          <p className="eyebrow">{eyebrow}</p>
          <h1 className="h2 mt-4 text-3xl md:text-4xl">{title}</h1>
          <p className="lede mt-3 text-sm">{lede}</p>
          <div className="mt-7">{children}</div>
        </div>
        <aside className="panel p-7 md:p-9">{aside}</aside>
      </section>
    </div>
  );
}
