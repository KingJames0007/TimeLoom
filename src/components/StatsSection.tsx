'use client';

import React from 'react';
import { TrendingUp, Lock, Key, GitMerge, ShieldCheck } from 'lucide-react';

interface StatsSectionProps {
  totalEthLocked: string;
  totalEscrowsCount: number;
}

export function StatsSection({ totalEthLocked, totalEscrowsCount }: StatsSectionProps) {
  return (
    <div className="my-12 pt-8 border-t border-[#E5E0D8]">
      
      {/* Running Marquee Ticker */}
      <div className="overflow-hidden whitespace-nowrap mb-12 py-3 bg-[#EAE5DA] rounded-full border border-[#DDD5C4]">
        <div className="animate-ticker text-[11px] font-bold tracking-widest text-gray-700 uppercase">
          <span className="mx-6">• AAVE V3 SELF-FUNDING YIELD</span>
          <span className="mx-6">• 1-CLICK USDC EIP-2612 PERMIT2 BATCHING</span>
          <span className="mx-6">• NATIVE PASSKEY WEBAUTHN (FACEID/TOUCHID)</span>
          <span className="mx-6">• GITHUB CI ORACLE AUTO-SUBMIT</span>
          <span className="mx-6">• 2-OF-3 MULTISIG JURY ARBITRATION</span>
          <span className="mx-6">• ROAD TO DEVCON IIITN EDITION</span>
          <span className="mx-6">• AAVE V3 SELF-FUNDING YIELD</span>
          <span className="mx-6">• 1-CLICK USDC EIP-2612 PERMIT2 BATCHING</span>
        </div>
      </div>

      {/* 5 Feature Highlight Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4 mb-12">
        
        {/* Feature 1 */}
        <div className="p-5 rounded-3xl bg-white border border-[#E5E0D8] space-y-2 shadow-sm">
          <div className="w-8 h-8 rounded-xl bg-[#B8F028]/20 text-[#81B20F] flex items-center justify-center font-bold">
            <TrendingUp className="w-4 h-4" />
          </div>
          <h4 className="font-extrabold text-xs text-[#14181E]">Aave V3 Yield Vault</h4>
          <p className="text-[11px] text-gray-600 leading-snug">
            Idle milestone collateral earns interest that continuously funds the Paymaster gas pool.
          </p>
        </div>

        {/* Feature 2 */}
        <div className="p-5 rounded-3xl bg-white border border-[#E5E0D8] space-y-2 shadow-sm">
          <div className="w-8 h-8 rounded-xl bg-cyan-100 text-cyan-800 flex items-center justify-center font-bold">
            <Lock className="w-4 h-4" />
          </div>
          <h4 className="font-extrabold text-xs text-[#14181E]">USDC + Permit2</h4>
          <p className="text-[11px] text-gray-600 leading-snug">
            1-click EIP-2612 signature batches Permit + CreateEscrow without standard approve() tx.
          </p>
        </div>

        {/* Feature 3 */}
        <div className="p-5 rounded-3xl bg-white border border-[#E5E0D8] space-y-2 shadow-sm">
          <div className="w-8 h-8 rounded-xl bg-purple-100 text-purple-800 flex items-center justify-center font-bold">
            <Key className="w-4 h-4" />
          </div>
          <h4 className="font-extrabold text-xs text-[#14181E]">Passkey WebAuthn</h4>
          <p className="text-[11px] text-gray-600 leading-snug">
            Non-crypto gig workers log in using FaceID / TouchID biometric smart accounts.
          </p>
        </div>

        {/* Feature 4 */}
        <div className="p-5 rounded-3xl bg-white border border-[#E5E0D8] space-y-2 shadow-sm">
          <div className="w-8 h-8 rounded-xl bg-emerald-100 text-emerald-800 flex items-center justify-center font-bold">
            <GitMerge className="w-4 h-4" />
          </div>
          <h4 className="font-extrabold text-xs text-[#14181E]">GitHub CI Oracle</h4>
          <p className="text-[11px] text-gray-600 leading-snug">
            GitHub PR merged event auto-triggers deliverable submission with commit hash verification.
          </p>
        </div>

        {/* Feature 5 */}
        <div className="p-5 rounded-3xl bg-white border border-[#E5E0D8] space-y-2 shadow-sm">
          <div className="w-8 h-8 rounded-xl bg-amber-100 text-amber-800 flex items-center justify-center font-bold">
            <ShieldCheck className="w-4 h-4" />
          </div>
          <h4 className="font-extrabold text-xs text-[#14181E]">2-of-3 Multisig</h4>
          <p className="text-[11px] text-gray-600 leading-snug">
            Decentralized arbitration requires 2-of-3 consensus votes (Client, Freelancer, Jury).
          </p>
        </div>

      </div>

      {/* "Measured" Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
        <div>
          <h2 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-[#14181E] leading-tight">
            Protocol metrics, <br />
            <span className="text-[#81B20F]">measured.</span>
          </h2>
          <p className="text-gray-600 text-sm md:text-base mt-4 max-w-md leading-relaxed">
            Capital efficiency, Aave interest accrual, and gas sponsorship tracked on Ethereum Sepolia testnet.
          </p>
        </div>

        <div className="space-y-6 bg-white p-6 sm:p-8 rounded-3xl border border-[#E5E0D8] shadow-sm">
          <div>
            <div className="flex items-center justify-between text-xs font-semibold text-gray-700 mb-2">
              <span>Total Volume Locked</span>
              <span className="font-mono font-bold text-sm text-[#14181E]">{totalEthLocked} ETH / USDC</span>
            </div>
            <div className="w-full h-8 rounded-2xl bg-[#F0EBE1] overflow-hidden p-1">
              <div
                className="h-full rounded-xl bg-gradient-to-r from-[#C4F73C] via-[#B8F028] to-[#9ED618] transition-all duration-700 shadow-sm"
                style={{ width: '85%' }}
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between text-xs font-semibold text-gray-700 mb-2">
              <span>Aave V3 Interest Generated</span>
              <span className="font-mono font-bold text-sm text-[#81B20F]">Self-Funded Paymaster</span>
            </div>
            <div className="w-full h-8 rounded-2xl bg-[#F0EBE1] overflow-hidden p-1">
              <div
                className="h-full rounded-xl bg-gradient-to-r from-[#C4F73C] via-[#B8F028] to-[#9ED618] transition-all duration-700 shadow-sm"
                style={{ width: '92%' }}
              />
            </div>
          </div>
        </div>
      </div>

    </div>
  );
}
