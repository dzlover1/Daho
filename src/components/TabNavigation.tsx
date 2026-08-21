import React from 'react';
import { 
  Home, 
  Users, 
  Scale, 
  CheckSquare, 
  Activity, 
  Apple, 
  Trophy, 
  LineChart 
} from 'lucide-react';
import { ActiveTab } from '../types';

interface TabNavigationProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
}

export const TabNavigation: React.FC<TabNavigationProps> = ({
  activeTab,
  onTabChange,
}) => {
  const tabs = [
    { id: 'dashboard', label: 'Dashboard', icon: <Home className="w-3.5 h-3.5" />, emoji: '🏠' },
    { id: 'registration', label: 'Registration', icon: <Users className="w-3.5 h-3.5" />, emoji: '📋' },
    { id: 'inbody', label: 'InBody Tracking', icon: <Scale className="w-3.5 h-3.5" />, emoji: '⚖️' },
    { id: 'habits', label: 'Daily Habits', icon: <CheckSquare className="w-3.5 h-3.5" />, emoji: '🏃' },
    { id: 'exercise', label: 'Exercise', icon: <Activity className="w-3.5 h-3.5" />, emoji: '💪' },
    { id: 'nutrition', label: 'Nutrition', icon: <Apple className="w-3.5 h-3.5" />, emoji: '🍎' },
    { id: 'leaderboard', label: 'Leaderboard', icon: <Trophy className="w-3.5 h-3.5" />, emoji: '🏆' },
    { id: 'charts', label: 'Progress', icon: <LineChart className="w-3.5 h-3.5" />, emoji: '📈' },
  ];

  return (
    <nav className="bg-white border-b border-slate-200 px-4 sm:px-6 flex gap-4 sm:gap-8 shrink-0 overflow-x-auto shadow-sm sticky top-[61px] z-30">
      {tabs.map((tab) => {
        const isActive = activeTab === tab.id;
        return (
          <button
            key={tab.id}
            onClick={() => onTabChange(tab.id)}
            className={`py-3 text-xs uppercase tracking-wider transition-colors whitespace-nowrap font-bold flex items-center gap-1.5 cursor-pointer border-b-2 ${
              isActive
                ? 'text-teal-600 border-teal-600'
                : 'text-slate-500 hover:text-slate-900 border-transparent'
            }`}
          >
            <span>{tab.emoji}</span>
            <span>{tab.label}</span>
          </button>
        );
      })}
    </nav>
  );
};
