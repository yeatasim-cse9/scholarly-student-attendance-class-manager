export interface NavItem { href: string; icon: string; key: string; adminOnly?: boolean }
export interface NavGroup { key: string; items: NavItem[] }

export const GROUPS: NavGroup[] = [
  { key: "overview", items: [{ href: "/", icon: "grid", key: "dashboard" }] },
  {
    key: "academics",
    items: [
      { href: "/students", icon: "users", key: "students" },
      { href: "/attendance", icon: "cal", key: "attendance" },
      { href: "/announcements", icon: "mega", key: "announcements" },
      { href: "/reports", icon: "chart", key: "reports" },
    ],
  },
  {
    key: "administration",
    items: [
      { href: "/users", icon: "users", key: "users", adminOnly: true },
      { href: "/audit", icon: "list", key: "audit", adminOnly: true },
      { href: "/system", icon: "monitor", key: "system", adminOnly: true },
    ],
  },
  {
    key: "support",
    items: [
      { href: "/settings", icon: "gear", key: "settings" },
      { href: "/help", icon: "help", key: "help" },
    ],
  },
];

export const NAV: NavItem[] = GROUPS.flatMap((g) => g.items);

export function crumbFor(path: string): { group: string; page: string } {
  for (const g of GROUPS) {
    const item = g.items.find((i) => i.href === path);
    if (item) return { group: g.key, page: item.key };
  }
  return { group: "overview", page: "dashboard" };
}
