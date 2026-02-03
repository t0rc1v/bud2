import React from "react";
import Link from "next/link";
import { UserButton } from "@clerk/nextjs";
import { GraduationCap, BookOpen, FileText, FolderOpen, LayoutDashboard } from "lucide-react";
import { checkAdmin } from "@/lib/server-auth";

const navItems = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/grades", label: "Grades", icon: GraduationCap },
  { href: "/admin/subjects", label: "Subjects", icon: BookOpen },
  { href: "/admin/topics", label: "Topics", icon: FileText },
  { href: "/admin/resources", label: "Resources", icon: FolderOpen },
];

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // Check admin role from database
  await checkAdmin();
  return (
    <div className="min-h-screen bg-zinc-50">
      <div className="flex h-screen">
        {/* Sidebar */}
        <aside className="w-64 bg-white border-r border-zinc-200 flex flex-col">
          <div className="p-6 border-b border-zinc-200">
            <h1 className="text-xl font-bold text-zinc-900">Admin Panel</h1>
          </div>
          
          <nav className="flex-1 p-4 space-y-1">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="flex items-center gap-3 px-3 py-2 text-sm font-medium text-zinc-700 rounded-md hover:bg-zinc-100 transition-colors"
              >
                <item.icon className="h-5 w-5" />
                {item.label}
              </Link>
            ))}
          </nav>
          
          <div className="p-4 border-t border-zinc-200">
            <UserButton afterSignOutUrl="/" />
          </div>
        </aside>

        {/* Main content */}
        <main className="flex-1 overflow-auto">
          <div className="p-8">{children}</div>
        </main>
      </div>
    </div>
  );
}
