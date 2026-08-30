'use client';

import React from 'react';
import { ArrowUpRight, ShieldCheck, Zap, Fuel, Clock } from 'lucide-react';

interface HeroSectionProps {
  onOpenCreateModal: () => void;
  totalEscrowsCount: number;
  totalEthLocked: string;
}

export function HeroSection({ onOpenCreateModal, totalEscrowsCount, totalEthLocked }: HeroSectionProps) {
  return (
    <div className="relative rounded-[28px] md:rounded-[36px] bg-[#12161A] text-white p-6 sm:p-10 md:p-12 mb-8 shadow-xl overflow-hidden border border-[#232A34]">
      
      {/* Background Graphic Texture */}
      <div className="absolute top-0 right-0 w-full h-full opacity-20 pointer-events-none bg-[radial-gradient(#B8F028_1px,transparent_1px)] [background-size:24px_24px]" />

      <div className="relative z-10 space-y-8">
        
        {/* Top Header Tag Row */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 border border-white/15 text-xs text-gray-200 font-medium backdrop-blur-md">
            <span className="w-2 h-2 rounded-full bg-[#B8F028] animate-pulse" />
            <span>IIIT Nagpur • Road to Devcon Edition</span>
          </div>

          <div className="text-[11px] uppercase tracking-widest text-gray-400 font-semibold font-mono">
            ESCROW • PAYMASTER • ERC-4337
          </div>
        </div>

        {/* Hero Title & Main Body */}
        <div className="max-w-3xl space-y-4">
          <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight text-white leading-[1.1]">
            Milestone payments, <br className="hidden sm:inline" />
            <span className="text-[#B8F028]">auto-released.</span>
          </h1>

          <p className="text-gray-300 text-base md:text-lg leading-relaxed max-w-2xl">
            Single-deposit milestone escrows for Ethereum. Unreviewed deliverables automatically release funds after a review deadline, with 100% sponsored gas for freelancers via Account Abstraction.
          </p>
        </div>

        {/* CTA Buttons */}
        <div className="flex flex-wrap items-center gap-4 pt-2">
          <button
            onClick={onOpenCreateModal}
            className="flex items-center gap-3 px-7 py-3.5 rounded-full bg-[#B8F028] hover:bg-[#aae41b] text-[#12161A] font-extrabold text-sm shadow-xl shadow-[#B8F028]/15 transition-all hover:scale-[1.02] active:scale-[0.98] group"
          >
            <span>Create Milestone Escrow</span>
            <div className="w-6 h-6 rounded-full bg-[#12161A] text-[#B8F028] flex items-center justify-center font-bold text-xs group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform">
              <ArrowUpRight className="w-3.5 h-3.5 stroke-[3]" />
            </div>
          </button>

          <a
            href="#escrows-list"
            className="flex items-center gap-2 px-6 py-3.5 rounded-full border border-white/25 hover:bg-white/10 text-white text-sm font-semibold transition-all"
          >
            Explore Active Escrows
          </a>
        </div>

        {/* Bottom Horizontal Stats Divider Bar (Matching 1SOLAR Screenshot) */}
        <div className="pt-8 border-t border-white/15 grid grid-cols-2 md:grid-cols-4 gap-6">
          
          <div>
            <div className="text-3xl font-extrabold text-white tracking-tight">{totalEthLocked} ETH</div>
            <div className="text-xs text-gray-400 font-medium mt-1">total volume locked</div>
          </div>

          <div>
            <div className="text-3xl font-extrabold text-white tracking-tight">100%</div>
            <div className="text-xs text-gray-400 font-medium mt-1">auto-release guarantee</div>
          </div>

          <div>
            <div className="text-3xl font-extrabold text-[#B8F028] tracking-tight">$0 Gas</div>
            <div className="text-xs text-gray-400 font-medium mt-1">freelancer claim fee</div>
          </div>

          <div>
            <div className="text-3xl font-extrabold text-white tracking-tight">ERC-4337</div>
            <div className="text-xs text-gray-400 font-medium mt-1">paymaster sponsored</div>
          </div>

        </div>

      </div>
    </div>
  );
}
