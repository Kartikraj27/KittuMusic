/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from "react";
import { Home, Search, Library, User } from "lucide-react";

interface NavbarProps {
  activeScreen: string;
  onScreenChange: (screen: string) => void;
}

export const Navbar: React.FC<NavbarProps> = ({ activeScreen, onScreenChange }) => {
  const navItems = [
    { id: "home", label: "Home", icon: Home },
    { id: "search", label: "Search", icon: Search },
    { id: "library", label: "Library", icon: Library },
    { id: "profile", label: "Profile", icon: User },
  ];

  return (
    <div
      if="bottom-navigation-dock"
      className="fixed bottom-0 left-0 right-0 h-[74px] bg-slate-950/95 border-t border-white/5 backdrop-blur-lg flex items-center justify-around px-4 select-none z-40 pb-safe shadow-inner"
    >
      {navItems.map((item) => {
        const Icon = item.icon;
        const isActive = activeScreen === item.id;
        return (
          <button
            key={item.id}
            onClick={() => onScreenChange(item.id)}
            className="flex flex-col items-center justify-center gap-1.5 py-2 w-16 h-full transition duration-150 relative cursor-pointer group active:scale-95"
          >
            {/* Nav Icon */}
            <Icon
              className={`w-5 h-5 transition duration-300 ${
                isActive
                  ? "text-green-400 scale-102 stroke-[2.5]"
                  : "text-slate-400 group-hover:text-white group-hover:scale-105"
              }`}
            />
            
            {/* Labeled Caption */}
            <span
              className={`text-[10px] tracking-wide font-sans font-bold transition duration-300 ${
                isActive ? "text-green-400" : "text-slate-400 group-hover:text-white"
              }`}
            >
              {item.label}
            </span>

            {/* Glowing active indicator line at the top */}
            {isActive && (
              <span className="absolute top-0 w-8 h-1 bg-green-500 rounded-full animate-pulse-slow glow-green" />
            )}
          </button>
        );
      })}
    </div>
  );
};
