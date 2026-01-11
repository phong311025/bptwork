
import React from 'react';
import { LayoutDashboard, KanbanSquare, Users, Settings, LogOut, Hexagon, Database, CalendarRange } from 'lucide-react';

interface SidebarProps {
  currentTab: string;
  setTab: (tab: 'dashboard' | 'kanban' | 'members' | 'data' | 'production') => void;
}

const Sidebar: React.FC<SidebarProps> = ({ currentTab, setTab }) => {
  const menuItems = [
    { id: 'dashboard', icon: LayoutDashboard, label: 'Tổng quan' },
    { id: 'production', icon: CalendarRange, label: 'Lịch Sản Xuất' },
    { id: 'kanban', icon: KanbanSquare, label: 'Dự án & Task' },
    { id: 'members', icon: Users, label: 'Thành viên' },
    { id: 'data', icon: Database, label: 'Dữ liệu nguồn' },
  ];

  return (
    <aside className="w-64 bg-blue-800 text-white flex flex-col h-full shadow-2xl z-20">
      {/* Brand */}
      <div className="p-6 flex items-center gap-3 border-b border-blue-700">
        <div className="bg-blue-500 p-2 rounded-lg">
          <Hexagon className="w-6 h-6 text-white fill-current" />
        </div>
        <div>
          <h1 className="text-xl font-bold tracking-tight">BPT Work</h1>
          <p className="text-xs text-blue-300">Không gian làm việc</p>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-4 space-y-2 mt-4">
        {menuItems.map((item) => (
          <button
            key={item.id}
            onClick={() => setTab(item.id as any)}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group ${
              currentTab === item.id
                ? 'bg-blue-900 text-white shadow-lg shadow-blue-900/50 translate-x-1'
                : 'text-blue-100 hover:bg-blue-700 hover:text-white'
            }`}
          >
            <item.icon className={`w-5 h-5 ${currentTab === item.id ? 'text-blue-400' : 'text-blue-200'}`} />
            <span className="font-medium text-sm">{item.label}</span>
            {currentTab === item.id && (
              <div className="ml-auto w-1.5 h-1.5 rounded-full bg-blue-400 shadow-[0_0_8px_rgba(59,130,246,0.8)]"></div>
            )}
          </button>
        ))}
      </nav>

      {/* Bottom Actions */}
      <div className="p-4 border-t border-blue-700 space-y-1">
        <button className="w-full flex items-center gap-3 px-4 py-2.5 rounded-lg text-blue-200 hover:bg-blue-700 hover:text-white transition-colors text-sm">
          <Settings className="w-4 h-4" /> Cài đặt
        </button>
        <button className="w-full flex items-center gap-3 px-4 py-2.5 rounded-lg text-blue-200 hover:bg-red-500/20 hover:text-red-300 transition-colors text-sm">
          <LogOut className="w-4 h-4" /> Đăng xuất
        </button>
      </div>
      
      {/* User Mini Profile */}
      <div className="p-4 bg-blue-900/50">
        <div className="flex items-center gap-3">
            <img src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=100&q=80" className="w-8 h-8 rounded-full border border-blue-500" alt="Admin" />
            <div className="flex-1 overflow-hidden">
                <p className="text-sm font-bold truncate">Admin User</p>
                <p className="text-xs text-blue-400 truncate">Gói Pro</p>
            </div>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
