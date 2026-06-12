import { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  Home,
  Users,
  Heart,
  Package,
  Car,
  Radio,
  AlertTriangle,
  BarChart3,
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface NavItem {
  key: string;
  label: string;
  icon: React.ReactNode;
  path: string;
}

const navItems: NavItem[] = [
  { key: 'home', label: '主页', icon: <Home size={20} />, path: '/' },
  { key: 'runners', label: '选手', icon: <Users size={20} />, path: '/runners' },
  { key: 'medical', label: '医疗', icon: <Heart size={20} />, path: '/medical' },
  { key: 'supply', label: '物资', icon: <Package size={20} />, path: '/supply' },
  { key: 'traffic', label: '交通', icon: <Car size={20} />, path: '/traffic' },
  { key: 'media', label: '媒体', icon: <Radio size={20} />, path: '/media' },
  { key: 'emergency', label: '应急', icon: <AlertTriangle size={20} />, path: '/emergency' },
  { key: 'reports', label: '报表', icon: <BarChart3 size={20} />, path: '/reports' },
];

export default function Sidebar() {
  const navigate = useNavigate();
  const location = useLocation();
  const [hoveredKey, setHoveredKey] = useState<string | null>(null);

  const activeKey = navItems.find((item) => {
    if (item.path === '/') {
      return location.pathname === '/';
    }
    return location.pathname.startsWith(item.path);
  })?.key || 'home';

  return (
    <div
      className="flex h-full w-20 flex-col items-center gap-2 border-r border-blue-500/20 bg-[#0A1628]/90 py-6 backdrop-blur-xl md:w-56"
      style={{ boxShadow: 'inset -2px 0 20px rgba(24, 144, 255, 0.05)' }}
    >
      <div className="mb-6 flex items-center gap-3 px-2">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-to-br from-blue-500 to-cyan-400 shadow-lg shadow-blue-500/30">
          <span className="text-lg font-bold text-white">赛</span>
        </div>
        <span className="hidden text-lg font-bold tracking-wider text-blue-400 md:block">
          马拉松指挥中心
        </span>
      </div>

      <nav className="flex flex-1 flex-col gap-1 px-2 w-full">
        {navItems.map((item) => {
          const isActive = activeKey === item.key;
          const isHovered = hoveredKey === item.key;

          return (
            <button
              key={item.key}
              onClick={() => navigate(item.path)}
              onMouseEnter={() => setHoveredKey(item.key)}
              onMouseLeave={() => setHoveredKey(null)}
              className={cn(
                'group relative flex w-full items-center gap-3 rounded-lg px-3 py-3 transition-all duration-300',
                isActive
                  ? 'bg-blue-500/15 text-blue-400'
                  : 'text-gray-400 hover:text-blue-300 hover:bg-white/5'
              )}
            >
              {isActive && (
                <span
                  className="absolute inset-0 rounded-lg border border-blue-500/40"
                  style={{
                    boxShadow: '0 0 15px rgba(24, 144, 255, 0.3), inset 0 0 15px rgba(24, 144, 255, 0.1)',
                  }}
                />
              )}
              <span
                className={cn(
                  'relative z-10 transition-transform duration-300',
                  isHovered && !isActive && 'scale-110'
                )}
              >
                {item.icon}
              </span>
              <span
                className={cn(
                  'relative z-10 hidden text-sm font-medium transition-opacity duration-300 md:block',
                  isActive ? 'text-blue-400' : 'text-gray-400 group-hover:text-blue-300'
                )}
              >
                {item.label}
              </span>
              {isActive && (
                <span className="absolute right-2 top-1/2 h-6 w-0.5 -translate-y-1/2 rounded-full bg-blue-400 shadow-[0_0_8px_rgba(24,144,255,0.8)]" />
              )}
            </button>
          );
        })}
      </nav>

      <div className="mt-auto px-2">
        <div className="hidden rounded-lg border border-blue-500/20 bg-blue-500/5 p-3 text-xs text-gray-400 md:block">
          <div className="mb-1 flex items-center gap-2">
            <span className="h-2 w-2 animate-pulse rounded-full bg-green-400 shadow-[0_0_6px_rgba(82,196,26,0.8)]" />
            <span className="text-green-400">系统运行正常</span>
          </div>
          <p>v1.0.0 · 指挥中心</p>
        </div>
      </div>
    </div>
  );
}
