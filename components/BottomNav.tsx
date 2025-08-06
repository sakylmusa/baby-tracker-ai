
import React from 'react';
import { View } from '../types';
import { ICONS } from '../constants';

interface BottomNavProps {
  activeView: View;
  onNavigate: (view: View) => void;
}

const NavItem: React.FC<{
  icon: React.ReactNode;
  label: string;
  isActive: boolean;
  onClick: () => void;
}> = ({ icon, label, isActive, onClick }) => {
  const activeClasses = isActive ? 'text-brand-primary' : 'text-brand-subtle';
  return (
    <button onClick={onClick} className={`flex flex-col items-center justify-center w-full transition-colors ${activeClasses}`}>
      {icon}
      <span className="text-xs font-medium">{label}</span>
    </button>
  );
};

export const BottomNav: React.FC<BottomNavProps> = ({ activeView, onNavigate }) => {
  return (
    <div className="fixed bottom-0 left-0 right-0 h-16 bg-white/80 backdrop-blur-md shadow-[0_-2px_5px_rgba(0,0,0,0.05)]">
      <div className="max-w-md mx-auto flex justify-around items-center h-full">
        <NavItem
          icon={ICONS.LOG}
          label="Log"
          isActive={activeView === 'log'}
          onClick={() => onNavigate('log')}
        />
        <NavItem
          icon={ICONS.STATS}
          label="Stats"
          isActive={activeView === 'stats'}
          onClick={() => onNavigate('stats')}
        />
        <NavItem
          icon={ICONS.SUMMARY}
          label="Summary"
          isActive={activeView === 'summary'}
          onClick={() => onNavigate('summary')}
        />
      </div>
    </div>
  );
};
