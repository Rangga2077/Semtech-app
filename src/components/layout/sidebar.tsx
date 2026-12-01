import { getTranslations } from "next-intl/server";
import { Brand } from "./brand";
import { NavLink } from "./nav-link";
import { navItems } from "./nav-items";

/** Desktop sidebar (lg and up). On smaller screens the bottom bar and drawer take over. */
export async function Sidebar() {
  const t = await getTranslations("nav");
  return (
    <aside className="sticky top-0 hidden h-dvh w-60 shrink-0 flex-col border-r border-line bg-surface lg:flex">
      <div className="flex h-14 items-center border-b border-line px-4">
        <Brand />
      </div>
      <nav aria-label={t("label")} className="flex-1 overflow-y-auto p-3">
        <ul className="space-y-0.5">
          {navItems.map((item) => (
            <li key={item.key}>
              <NavLink navKey={item.key} />
            </li>
          ))}
        </ul>
      </nav>
    </aside>
  );
}
