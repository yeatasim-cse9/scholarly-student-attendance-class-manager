"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import Ic from "@/components/Icons";
import { Empty } from "@/components/ui";
import DashboardView from "@/components/views/DashboardView";
import StudentsView from "@/components/views/StudentsView";
import AttendanceView from "@/components/views/AttendanceView";
import AnnouncementsView from "@/components/views/AnnouncementsView";
import ReportsView from "@/components/views/ReportsView";
import UsersView from "@/components/views/UsersView";
import AuditView from "@/components/views/AuditView";
import SystemView from "@/components/views/SystemView";
import SettingsView from "@/components/views/SettingsView";
import HelpView from "@/components/views/HelpView";

/* Thin route switch — the shell (sidebar/header/footer) lives in the root
   layout and stays mounted across client-side navigation. */
export default function Page() {
  const path = usePathname() || "/";
  switch (path) {
    case "/": return <DashboardView />;
    case "/students": return <StudentsView />;
    case "/attendance": return <AttendanceView />;
    case "/announcements": return <AnnouncementsView />;
    case "/reports": return <ReportsView />;
    case "/users": return <UsersView />;
    case "/audit": return <AuditView />;
    case "/system": return <SystemView />;
    case "/settings": return <SettingsView />;
    case "/help": return <HelpView />;
    default:
      return (
        <>
          <div className="head anim">
            <div className="headText"><h1>404</h1></div>
          </div>
          <Empty ic="search" text="Page not found." />
          <div style={{ textAlign: "center" }}>
            <Link href="/" className="btn"><Ic n="home" s={15} />Back to Dashboard</Link>
          </div>
        </>
      );
  }
}
