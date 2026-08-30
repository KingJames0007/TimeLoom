'use client';

import React from 'react';
import { ArrowUpRight, ShieldCheck, Zap, Fuel, TrendingUp, Key, GitMerge, Lock } from 'lucide-react';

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
        
        {/* Top Tag Row */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 border border-white/15 text-xs text-gray-200 font-medium backdrop-blur-md">
            <span className="w-2 h-2 rounded-full bg-[#B8F028] animate-pulse" />
            <span>Road to Devcon IIITN Edition • Web3 & AA Champion</span>
          </div>

          {/* Feature Badges Capsule */}
          <div className="flex items-center gap-2 flex-wrap text-[10px] font-extrabold uppercase font-mono tracking-wider">
            <span className="px-2.5 py-1 rounded-full bg-[#B8F028]/15 text-[#B8F028] border border-[#B8F028]/30 flex items-center gap-1">
              <TrendingUp className="w-3 h-3" /> Aave Self-Funding Yield
            </span>
            <span className="px-2.5 py-1 rounded-full bg-cyan-500/15 text-cyan-300 border border-cyan-500/30 flex items-center gap-1">
              <Lock className="w-3 h-3" /> USDC Permit2 (EIP-2612)
            </span>
            <span className="px-2.5 py-1 rounded-full bg-purple-500/15 text-purple-300 border border-purple-500/30 flex items-center gap-1">
              <Key className="w-3 h-3" /> Passkey WebAuthn
            </span>
          </div>
        </div>

        {/* Hero Title & Pitch */}
        <div className="max-w-3xl space-y-4">
          <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight text-white leading-[1.1]">
            Self-Funding Escrows, <br className="hidden sm:inline" />
            <span className="text-[#B8F028]">zero-gas freelancing.</span>
          </h1>

          <p className="text-gray-300 text-base md:text-lg leading-relaxed max-w-2xl">
            Idle milestone capital earns <strong className="text-white font-semibold">Aave V3 yield</strong> to continuously sponsor freelancer gas fees. Features <strong className="text-white font-semibold">1-click USDC Permit2</strong>, <strong className="text-white font-semibold">Passkey FaceID logins</strong>, <strong className="text-white font-semibold">GitHub CI Oracles</strong>, and <strong className="text-white font-semibold">2-of-3 Multisig Jury Arbitration</strong>.
          </p>
        </div>

        {/* Action CTAs */}
        <div className="flex flex-wrap items-center gap-4 pt-2">
          <button
            onClick={onOpenCreateModal}
            className="flex items-center gap-3 px-7 py-3.5 rounded-full bg-[#B8F028] hover:bg-[#aae41b] text-[#12161A] font-extrabold text-sm shadow-xl shadow-[#B8F028]/15 transition-all hover:scale-[1.02] active:scale-[0.98] group cursor-pointer"
          >
            <span>Create Self-Funding Escrow</span>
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

        {/* Bottom Horizontal Stats Divider Bar */}
        <div className="pt-8 border-t border-white/15 grid grid-cols-2 md:grid-cols-4 gap-6">
          
          <div>
            <div className="text-3xl font-extrabold text-white tracking-tight">{totalEthLocked} ETH</div>
            <div className="text-xs text-gray-400 font-medium mt-1">total volume locked</div>
          </div>

          <div>
            <div className="text-3xl font-extrabold text-[#B8F028] tracking-tight">Aave V3</div>
            <div className="text-xs text-gray-400 font-medium mt-1">yield gas sponsorship</div>
          </div>

          <div>
            <div className="text-3xl font-extrabold text-cyan-300 tracking-tight">1-Click</div>
            <div className="text-xs text-gray-400 font-medium mt-1">USDC Permit2 batching</div>
          </div>

          <div>
            <div className="text-3xl font-extrabold text-purple-300 tracking-tight">2-of-3</div>
            <div className="text-xs text-gray-400 font-medium mt-1">multisig arbitration</div>
          </div>

        </div>

      </div>
    </div>
  );
}
