'use client';

import React, { useState, useEffect } from 'react';
import { escrowStore, UserRole } from '@/lib/escrowStore';
import { FastForward, RotateCcw, UserCheck, Cpu, Shield, Sparkles } from 'lucide-react';

export function DemoControlPanel() {
  const [role, setRole] = useState<UserRole>('FREELANCER');

  useEffect(() => {
    const update = () => setRole(escrowStore.getActiveRole());
    update();
    return escrowStore.subscribe(update);
  }, []);

  const handleFastForwardAll = () => {
    const escrows = escrowStore.getEscrows();
    escrows.forEach((e) => {
      e.milestones.forEach((m) => {
        if (m.status === 1) { // SUBMITTED
          escrowStore.fastForwardDeadline(e.id, m.id);
        }
      });
    });
  };

  const handleReset = () => {
    if (confirm('Reset demo state to initial hackathon sample escrows?')) {
      escrowStore.resetDemoData();
    }
  };

  return (
    <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-40 bg-[#14181E]/95 text-white border border-gray-800 rounded-full px-5 py-2.5 shadow-2xl backdrop-blur-md flex items-center gap-3 max-w-full overflow-x-auto">
      
      <div className="flex items-center gap-2 pr-3 border-r border-gray-700 text-xs font-extrabold text-[#B8F028] shrink-0">
        <Sparkles className="w-4 h-4 fill-[#B8F028]" />
        <span className="hidden sm:inline">Hackathon Demo</span>
      </div>

      {/* Role Switch Quick Buttons */}
      <div className="flex items-center gap-1.5 shrink-0">
        <button
          onClick={() => escrowStore.setActiveRole('FREELANCER')}
          className={`px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1 transition-all ${
            role === 'FREELANCER' ? 'bg-[#B8F028] text-[#14181E]' : 'bg-gray-800 text-gray-300 hover:text-white'
          }`}
        >
          <Cpu className="w-3 h-3" /> Freelancer
        </button>

        <button
          onClick={() => escrowStore.setActiveRole('CLIENT')}
          className={`px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1 transition-all ${
            role === 'CLIENT' ? 'bg-[#B8F028] text-[#14181E]' : 'bg-gray-800 text-gray-300 hover:text-white'
          }`}
        >
          <UserCheck className="w-3 h-3" /> Client
        </button>

        <button
          onClick={() => escrowStore.setActiveRole('ARBITER')}
          className={`px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1 transition-all ${
            role === 'ARBITER' ? 'bg-amber-500 text-black' : 'bg-gray-800 text-gray-300 hover:text-white'
          }`}
        >
          <Shield className="w-3 h-3" /> Arbiter
        </button>
      </div>

      {/* Fast Forward All & Reset */}
      <div className="flex items-center gap-2 pl-3 border-l border-gray-700 shrink-0">
        <button
          onClick={handleFastForwardAll}
          title="Expire all submitted milestone deadlines instantly"
          className="px-3 py-1 rounded-full bg-white/10 hover:bg-white/20 text-white text-xs font-bold flex items-center gap-1 transition-all"
        >
          <FastForward className="w-3.5 h-3.5 text-[#B8F028]" /> Expire Deadlines
        </button>

        <button
          onClick={handleReset}
          title="Reset demo data"
          className="p-1.5 rounded-full bg-gray-800 hover:bg-gray-700 text-gray-300 hover:text-white transition-all"
        >
          <RotateCcw className="w-3.5 h-3.5" />
        </button>
      </div>

    </div>
  );
}
