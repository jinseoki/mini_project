import { TabNav } from "./TabNav";

export function AppHeader({ title }: { title: string }) {
  return (
    <div className="mb-4.5 flex flex-wrap items-center gap-4">
      <h1 className="text-[17px] font-semibold whitespace-nowrap">{title}</h1>
      <TabNav />
    </div>
  );
}
