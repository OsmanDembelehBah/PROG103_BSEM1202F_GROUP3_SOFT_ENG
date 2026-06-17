import { Link, useLocation } from "wouter";
import { UserButton } from "@clerk/react";
import { 
  LayoutDashboard, 
  MessageSquare, 
  CheckSquare, 
  Calendar, 
  PieChart, 
  Activity, 
  BookOpen, 
  Mail, 
  User, 
  ShieldAlert,
  Menu
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { cn } from "@/lib/utils";
import { useState } from "react";

const navItems = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/ai", label: "AI Assistant", icon: MessageSquare },
  { href: "/tasks", label: "Tasks", icon: CheckSquare },
  { href: "/calendar", label: "Calendar", icon: Calendar },
  { href: "/finance", label: "Finance", icon: PieChart },
  { href: "/health", label: "Health", icon: Activity },
  { href: "/learning", label: "Learning", icon: BookOpen },
  { href: "/email", label: "Email", icon: Mail },
  { href: "/profile", label: "Profile", icon: User },
  { href: "/admin", label: "Admin", icon: ShieldAlert },
];

export function AppLayout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();
  const [open, setOpen] = useState(false);

  const NavLinks = () => (
    <>
      {navItems.map((item) => (
        <Link key={item.href} href={item.href}>
          <a
            onClick={() => setOpen(false)}
            className={cn(
              "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-all hover:text-primary",
              location === item.href 
                ? "bg-primary/10 text-primary" 
                : "text-muted-foreground hover:bg-muted"
            )}
          >
            <item.icon className="h-4 w-4" />
            {item.label}
          </a>
        </Link>
      ))}
    </>
  );

  return (
    <div className="flex min-h-screen flex-col md:flex-row bg-background">
      <header className="flex h-16 items-center gap-4 border-b bg-background px-4 md:hidden">
        <Sheet open={open} onOpenChange={setOpen}>
          <SheetTrigger asChild>
            <Button variant="outline" size="icon" className="md:hidden">
              <Menu className="h-5 w-5" />
              <span className="sr-only">Toggle navigation menu</span>
            </Button>
          </SheetTrigger>
          <SheetContent side="left" className="w-64 sm:max-w-none">
            <div className="flex h-16 items-center border-b px-4 mb-4">
              <Link href="/dashboard" className="flex items-center gap-2 font-semibold">
                <img src="/logo.svg" alt="Logo" className="h-6 w-6" />
                <span>AI LifeOS</span>
              </Link>
            </div>
            <nav className="grid gap-2 px-2 text-sm font-medium">
              <NavLinks />
            </nav>
          </SheetContent>
        </Sheet>
        <Link href="/dashboard" className="flex items-center gap-2 font-semibold">
          <img src="/logo.svg" alt="Logo" className="h-6 w-6" />
          <span>AI LifeOS</span>
        </Link>
        <div className="ml-auto">
          <UserButton />
        </div>
      </header>

      <div className="hidden border-r bg-muted/20 md:block md:w-64 lg:w-72 shrink-0">
        <div className="flex h-full max-h-screen flex-col gap-2 sticky top-0">
          <div className="flex h-16 items-center border-b px-6">
            <Link href="/dashboard" className="flex items-center gap-2 font-semibold">
              <img src="/logo.svg" alt="Logo" className="h-6 w-6" />
              <span className="text-lg">AI LifeOS</span>
            </Link>
          </div>
          <div className="flex-1 overflow-auto py-2">
            <nav className="grid items-start gap-1 px-4 text-sm font-medium">
              <NavLinks />
            </nav>
          </div>
          <div className="mt-auto border-t p-4 flex items-center justify-between">
            <span className="text-sm font-medium text-muted-foreground">My Account</span>
            <UserButton />
          </div>
        </div>
      </div>

      <main className="flex-1 p-4 md:p-6 lg:p-8 overflow-y-auto">
        <div className="mx-auto max-w-6xl">
          {children}
        </div>
      </main>
    </div>
  );
}