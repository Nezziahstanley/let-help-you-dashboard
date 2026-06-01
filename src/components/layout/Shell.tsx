import React, { useState } from 'react';
import { useNavigate, useLocation, Outlet, Link } from 'react-router-dom';
import { useAuth } from '../../lib/auth-context';
import { 
  LayoutDashboard, 
  Users, 
  Vote, 
  LogOut, 
  Menu, 
  X, 
  Settings,
  ShieldCheck,
  FileText,
  BarChart3
} from 'lucide-react';
import { Button } from '../ui/button';
import { 
  Sidebar, 
  SidebarContent, 
  SidebarHeader, 
  SidebarFooter, 
  SidebarMenu, 
  SidebarMenuItem, 
  SidebarMenuButton,
  SidebarProvider,
  SidebarTrigger
} from '../ui/sidebar';

export const Shell: React.FC = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const isAdmin = user?.role === 'ADMIN';

  const adminMenu = [
    { title: 'Dashboard', icon: LayoutDashboard, path: '/admin' },
    { title: 'Elections', icon: Vote, path: '/admin/elections' },
    { title: 'Candidates', icon: Users, path: '/admin/candidates' },
    { title: 'Voters', icon: ShieldCheck, path: '/admin/voters' },
    { title: 'Logs', icon: FileText, path: '/admin/logs' },
  ];

  const studentMenu = [
    { title: 'Elections', icon: Vote, path: '/student' },
    { title: 'My Votes', icon: ShieldCheck, path: '/student/history' },
  ];

  const menuItems = isAdmin ? adminMenu : studentMenu;

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <SidebarProvider>
      <div className="flex min-h-screen w-full bg-slate-50/50">
        <Sidebar className="border-r border-slate-200">
          <SidebarHeader className="p-4 flex items-center gap-2 border-b">
            <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center text-primary-foreground">
              <Vote size={20} />
            </div>
            <div className="flex flex-col">
              <span className="font-bold text-sm leading-tight">UniVote</span>
              <span className="text-xs text-muted-foreground">{isAdmin ? 'Admin Portal' : 'Student Portal'}</span>
            </div>
          </SidebarHeader>
          <SidebarContent className="p-4">
            <SidebarMenu>
              {menuItems.map((item) => (
                <SidebarMenuItem key={item.path}>
                  <SidebarMenuButton 
                    asChild 
                    isActive={location.pathname === item.path}
                    tooltip={item.title}
                  >
                    <Link to={item.path} className="flex items-center gap-3 px-3 py-2">
                      <item.icon size={18} />
                      <span>{item.title}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarContent>
          <SidebarFooter className="p-4 border-t">
            <div className="flex flex-col gap-4">
              <div className="flex items-center gap-3 px-3 py-2 bg-slate-100 rounded-lg overflow-hidden">
                <div className="w-8 h-8 rounded-full bg-slate-300 flex items-center justify-center text-xs font-bold shrink-0">
                  {user?.name.charAt(0)}
                </div>
                <div className="flex flex-col overflow-hidden">
                  <span className="text-xs font-medium truncate">{user?.name}</span>
                  <span className="text-[10px] text-muted-foreground truncate">{user?.matricNumber}</span>
                </div>
              </div>
              <Button 
                variant="ghost" 
                size="sm" 
                className="w-full justify-start text-destructive hover:text-destructive hover:bg-destructive/10"
                onClick={handleLogout}
              >
                <LogOut size={16} className="mr-2" />
                Logout
              </Button>
            </div>
          </SidebarFooter>
        </Sidebar>

        <main className="flex-1 flex flex-col min-w-0 overflow-hidden">
          <header className="h-16 border-b bg-white flex items-center justify-between px-6 lg:px-8">
            <div className="flex items-center gap-4">
              <SidebarTrigger className="lg:hidden" />
              <h1 className="text-lg font-semibold text-slate-900">
                {menuItems.find(i => i.path === location.pathname)?.title || 'Voting System'}
              </h1>
            </div>
            <div className="flex items-center gap-4">
              <div className="hidden md:flex flex-col items-end">
                <span className="text-xs font-medium text-slate-500">{new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</span>
              </div>
            </div>
          </header>
          
          <div className="flex-1 overflow-y-auto p-6 lg:p-8">
            <div className="max-w-6xl mx-auto">
              <Outlet />
            </div>
          </div>
        </main>
      </div>
    </SidebarProvider>
  );
};