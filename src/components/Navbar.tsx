'use client';

import React, { useState, useEffect } from 'react';
import { escrowStore, UserRole } from '@/lib/escrowStore';
import { ArrowUpRight, Cpu, UserCheck, Shield, Zap, Sparkles } from 'lucide-react';

interface NavbarProps {
  onOpenSmartAccountModal: () => void;
  onOpenCreateModal: () => void;
}

export function Navbar({ onOpenSmartAccountModal, onOpenCreateModal }: NavbarProps) {
  const [role, setRole] = useState<UserRole>('FREELANCER');
  const [userOpCount, setUserOpCount] = useState(0);
  const [freelancerAA, setFreelancerAA] = useState('');

  useEffect(() => {
    const update = () => {
      setRole(escrowStore.getActiveRole());
      setUserOpCount(escrowStore.getUserOps().length);
      setFreelancerAA(escrowStore.getFreelancerSmartAccount());
    };
    update();
    return escrowStore.subscribe(update);
  }, []);

  return (
    <header className="sticky top-0 z-40 bg-[#F5F2EB]/90 backdrop-blur-md border-b border-[#E5E0D8] px-4 lg:px-8 py-3.5 transition-all">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
        
        {/* Left: Brand Logo & Title */}
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-[#14181E] text-[#B8F028] flex items-center justify-center font-bold shadow-sm">
            <Zap className="w-5 h-5 fill-[#B8F028]" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-extrabold text-xl tracking-tight text-[#14181E] uppercase">
                TimeLoom
              </span>
              <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-[#14181E]/5 text-[#14181E] border border-[#14181E]/15">
                ERC-4337 Escrow
              </span>
            </div>
            <p className="text-[11px] text-gray-500 font-medium">
              Road to Devcon • IIIT Nagpur × Bhaisaaab
            </p>
          </div>
        </div>

        {/* Center: Role Switcher Persona Pills */}
        <div className="flex items-center bg-[#EAE5DA] p-1 rounded-full border border-[#DDD5C4]">
          <button
            onClick={() => escrowStore.setActiveRole('FREELANCER')}
            className={`flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-bold transition-all ${
              role === 'FREELANCER'
                ? 'bg-[#14181E] text-white shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <Cpu className="w-3.5 h-3.5 text-[#B8F028]" />
            Freelancer (AA)
          </button>
          
          <button
            onClick={() => escrowStore.setActiveRole('CLIENT')}
            className={`flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-bold transition-all ${
              role === 'CLIENT'
                ? 'bg-[#14181E] text-white shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <UserCheck className="w-3.5 h-3.5" />
            Client (Funder)
          </button>

          <button
            onClick={() => escrowStore.setActiveRole('ARBITER')}
            className={`flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-bold transition-all ${
              role === 'ARBITER'
                ? 'bg-amber-600 text-white shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <Shield className="w-3.5 h-3.5" />
            Arbiter
          </button>
        </div>

        {/* Right Actions: Create & AA Pill */}
        <div className="flex items-center gap-3">
          
          {/* Create CTA Button */}
          <button
            onClick={onOpenCreateModal}
            className="hidden sm:flex items-center gap-2 px-4 py-2 rounded-full bg-[#14181E] hover:bg-[#202630] text-white text-xs font-bold transition-all shadow-sm"
          >
            <span>Create Escrow</span>
          </button>

          {/* Smart Account Pill Button (Matching 1SOLAR CTA Button with Arrow Circle) */}
          <button
            onClick={onOpenSmartAccountModal}
            className="flex items-center gap-2.5 px-4 py-2 rounded-full bg-[#14181E] hover:bg-[#232B36] text-white text-xs font-semibold shadow-sm transition-all group"
          >
            <span className="w-2 h-2 rounded-full bg-[#B8F028] animate-pulse" />
            <span className="font-mono text-gray-200">
              {freelancerAA.slice(0, 6)}...{freelancerAA.slice(-4)}
            </span>
            <div className="w-5 h-5 rounded-full bg-[#B8F028] text-[#14181E] flex items-center justify-center font-bold text-xs group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform">
              <ArrowUpRight className="w-3 h-3 stroke-[3]" />
            </div>
          </button>

        </div>

      </div>
    </header>
  );
}
