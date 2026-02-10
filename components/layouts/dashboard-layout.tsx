// components/dashboard-layout.tsx
"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Sheet,
  SheetContent,
  SheetTrigger,
} from "@/components/ui/sheet";
import {
  Gamepad2,
  PlusCircle,
  Trophy,
  Home,
  LogOut,
  Menu,
  X,
  Calendar,
  BarChart3,
  Users,
  Settings,
  Bell,
  Search
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";

interface DashboardLayoutProps {
  children: React.ReactNode;
}

export default function DashboardLayout({ children }: DashboardLayoutProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navigation = [
        { name: 'Website', href: '/', icon: Gamepad2, current: pathname === '/all-games' },
        
        
        { name: 'All Games', href: '/games', icon: Gamepad2, current: pathname === '/all-games' },
        { name: 'Predictions', href: '/predictions', icon: Gamepad2, current: pathname === '/predictions' },
    { name: 'Calendar', href: '/game-calendar', icon: Calendar, current: pathname === '/calendar' },
  ];

  const quickActions = [
    { name: 'Create Game', href: '/admin/create-game', icon: PlusCircle },
    { name: 'Add Result', href: '/admin/add-result', icon: Trophy },
    { name: 'Add prediction', href: '/admin/create-prediction', icon: Calendar },
    { name: 'Game Calendar', href: '/game-calendar', icon: Calendar },

  ];

  const handleLogout = () => {
    // Implement logout logic here
    console.log('Logging out...');
    router.push('/login');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      {/* Top Navigation Bar */}
      <header className="sticky top-0 z-50 border-b bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/60">
        <div className="mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex h-16 items-center justify-between">
            {/* Left section - Logo and Desktop Navigation */}
            <div className="flex items-center">
              {/* Mobile menu button */}
              <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
                <SheetTrigger asChild className="lg:hidden">
                  <Button variant="ghost" size="icon">
                    <Menu className="h-5 w-5" />
                  </Button>
                </SheetTrigger>
                <SheetContent side="left" className="w-64 p-0">
                  <div className="flex h-16 items-center justify-between border-b px-4">
                    <div className="flex items-center gap-2">
                      <Gamepad2 className="h-6 w-6 text-primary" />
                      <span className="text-lg font-bold">GameTracker</span>
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => setMobileMenuOpen(false)}
                    >
                      <X className="h-5 w-5" />
                    </Button>
                  </div>
                  <div className="p-4">
                    <nav className="space-y-2">
                      {navigation.map((item) => (
                        <Link
                          key={item.name}
                          href={item.href}
                          onClick={() => setMobileMenuOpen(false)}
                          className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                            item.current
                              ? 'bg-primary text-primary-foreground'
                              : 'hover:bg-accent hover:text-accent-foreground'
                          }`}
                        >
                          <item.icon className="h-4 w-4" />
                          {item.name}
                        </Link>
                      ))}
                      <div className="my-4 border-t pt-4">
                        <p className="px-3 text-xs font-semibold text-muted-foreground">Quick Actions</p>
                        {quickActions.map((action) => (
                          <Link
                            key={action.name}
                            href={action.href}
                            onClick={() => setMobileMenuOpen(false)}
                            className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground hover:bg-accent hover:text-accent-foreground"
                          >
                            <action.icon className="h-4 w-4" />
                            {action.name}
                          </Link>
                        ))}
                      </div>
                    </nav>
                  </div>
                </SheetContent>
              </Sheet>

              {/* Logo */}
              <Link href="/admin" className="ml-2 lg:ml-0 flex items-center gap-2">
                <Gamepad2 className="h-6 w-6 text-primary" />
                <span className="text-lg font-bold hidden sm:inline">GameTracker</span>
                <Badge variant="outline" className="ml-2 hidden sm:inline">Admin</Badge>
              </Link>

              {/* Desktop Navigation */}
              <nav className="hidden lg:ml-8 lg:flex lg:space-x-1">
                {navigation.map((item) => (
                  <Link
                    key={item.name}
                    href={item.href}
                    className={`rounded-md px-3 py-2 text-sm font-medium transition-colors ${
                      item.current
                        ? 'bg-primary text-primary-foreground'
                        : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground'
                    }`}
                  >
                    {item.name}
                  </Link>
                ))}
              </nav>
            </div>

          

            {/* Right section - Quick Actions and User Menu */}
            <div className="flex items-center gap-2">
              {/* Quick Actions Dropdown */}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" size="sm" className="hidden flex">
                    <PlusCircle className="h-4 w-4 mr-2" />
                    Quick Actions
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-48">
                  <DropdownMenuLabel>Quick Actions</DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  {quickActions.map((action) => (
                    <DropdownMenuItem key={action.name} asChild>
                      <Link href={action.href} className="cursor-pointer">
                        <action.icon className="h-4 w-4 mr-2" />
                        {action.name}
                      </Link>
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>

              

              {/* User Menu */}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="relative h-8 w-8 rounded-full">
                    <div className="h-8 w-8 rounded-full aspect-square bg-primary/10 flex items-center justify-center">
                      <span className="text-sm font-semibold ">A</span>
                    </div>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56">
                  <DropdownMenuLabel>
                    <div className="flex flex-col space-y-1">
                      <p className="text-sm font-medium leading-none">Admin User</p>
                      <p className="text-xs leading-none text-muted-foreground">
                        admin@gametracker.com
                      </p>
                    </div>
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem asChild>
                    <Link href="/settings" className="cursor-pointer">
                      <Settings className="h-4 w-4 mr-2" />
                      Settings
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link href="/profile" className="cursor-pointer">
                      <Users className="h-4 w-4 mr-2" />
                      Profile
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    className="text-destructive focus:text-destructive cursor-pointer"
                    onClick={handleLogout}
                  >
                    <LogOut className="h-4 w-4 mr-2" />
                    Log out
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        </div>

        {/* Secondary Navigation - Quick Action Buttons */}
        <div className="border-t bg-muted/40">
          <div className="mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex h-12 items-center justify-between">
              <div className="flex items-center space-x-4">
                <span className="text-sm font-medium text-muted-foreground hidden md:inline">
                  Quick Access:
                </span>
                <div className="flex items-center space-x-2 overflow-x-auto py-2">
                  {quickActions.map((action) => (
                    <Link key={action.name} href={action.href}>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="flex items-center gap-2"
                      >
                        <action.icon className="h-4 w-4" />
                        <span className="hidden sm:inline">{action.name}</span>
                      </Button>
                    </Link>
                  ))}
                </div>
              </div>
              <div className="flex items-center space-x-2">
                <Badge variant="secondary" className="hidden md:inline">
                  Today: {new Date().toLocaleDateString()}
                </Badge>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {children}
      </main>

      {/* Footer */}
      <footer className="border-t bg-white">
        <div className="mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex flex-col md:flex-row justify-between items-center">
            <div className="flex items-center gap-2 mb-4 md:mb-0">
              <Gamepad2 className="h-5 w-5 text-primary" />
              <span className="text-sm font-medium">GameTracker Admin Dashboard</span>
            </div>
            <div className="flex items-center gap-4">
              <Link href="/privacy" className="text-sm text-muted-foreground hover:text-foreground">
                Privacy
              </Link>
              <Link href="/terms" className="text-sm text-muted-foreground hover:text-foreground">
                Terms
              </Link>
              <Link href="/help" className="text-sm text-muted-foreground hover:text-foreground">
                Help
              </Link>
              <span className="text-sm text-muted-foreground">
                v1.0.0 • {new Date().getFullYear()}
              </span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}