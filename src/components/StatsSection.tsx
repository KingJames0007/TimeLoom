'use client';

import React from 'react';

interface StatsSectionProps {
  totalEthLocked: string;
  totalEscrowsCount: number;
}

export function StatsSection({ totalEthLocked, totalEscrowsCount }: StatsSectionProps) {
  return (
    <div className="my-12 pt-8 border-t border-[#E5E0D8]">
      
      {/* Running Marquee Ticker */}
      <div className="overflow-hidden whitespace-nowrap mb-12 py-3 bg-[#EAE5DA] rounded-full border border-[#DDD5C4]">
        <div className="animate-ticker text-[11px] font-bold tracking-widest text-gray-600 uppercase">
          <span className="mx-6">• ERC-4337 SMART ACCOUNTS</span>
          <span className="mx-6">• AUTO-RELEASE DEADLINES</span>
          <span className="mx-6">• ESCROW PAYMASTER SPONSORSHIP</span>
          <span className="mx-6">• ROAD TO DEVCON IIITN EDITION</span>
          <span className="mx-6">• DISPUTE WINDOW PROTECTION</span>
          <span className="mx-6">• IIIT NAGPUR X BHAISAAAB</span>
          <span className="mx-6">• ERC-4337 SMART ACCOUNTS</span>
          <span className="mx-6">• AUTO-RELEASE DEADLINES</span>
          <span className="mx-6">• ESCROW PAYMASTER SPONSORSHIP</span>
          <span className="mx-6">• ROAD TO DEVCON IIITN EDITION</span>
        </div>
      </div>

      {/* "A decade of escrows, measured." Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
        
        {/* Left Editorial Heading */}
        <div>
          <h2 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-[#14181E] leading-tight">
            Protocol metrics, <br />
            <span className="text-[#81B20F]">measured.</span>
          </h2>
          <p className="text-gray-600 text-sm md:text-base mt-4 max-w-md leading-relaxed">
            Every escrow created, work deliverable reviewed, and gas reimbursement calculated on Ethereum Sepolia testnet.
          </p>
        </div>

        {/* Right Progress Bars (Matching 1SOLAR progress bar style) */}
        <div className="space-y-6 bg-white p-6 sm:p-8 rounded-3xl border border-[#E5E0D8] shadow-sm">
          
          {/* Progress Bar 1 */}
          <div>
            <div className="flex items-center justify-between text-xs font-semibold text-gray-700 mb-2">
              <span>Total Volume Locked</span>
              <span className="font-mono font-bold text-sm text-[#14181E]">{totalEthLocked} ETH</span>
            </div>
            <div className="w-full h-8 rounded-2xl bg-[#F0EBE1] overflow-hidden p-1">
              <div
                className="h-full rounded-xl bg-gradient-to-r from-[#C4F73C] via-[#B8F028] to-[#9ED618] transition-all duration-700 shadow-sm"
                style={{ width: '85%' }}
              />
            </div>
          </div>

          {/* Progress Bar 2 */}
          <div>
            <div className="flex items-center justify-between text-xs font-semibold text-gray-700 mb-2">
              <span>Active Milestone Escrows</span>
              <span className="font-mono font-bold text-sm text-[#14181E]">{totalEscrowsCount} Escrows</span>
            </div>
            <div className="w-full h-8 rounded-2xl bg-[#F0EBE1] overflow-hidden p-1">
              <div
                className="h-full rounded-xl bg-gradient-to-r from-[#C4F73C] via-[#B8F028] to-[#9ED618] transition-all duration-700 shadow-sm"
                style={{ width: '65%' }}
              />
            </div>
          </div>

          {/* Progress Bar 3 */}
          <div>
            <div className="flex items-center justify-between text-xs font-semibold text-gray-700 mb-2">
              <span>Freelancer Gas Sponsorship</span>
              <span className="font-mono font-bold text-sm text-[#81B20F]">100% Free ($0 Gas)</span>
            </div>
            <div className="w-full h-8 rounded-2xl bg-[#F0EBE1] overflow-hidden p-1">
              <div
                className="h-full rounded-xl bg-gradient-to-r from-[#C4F73C] via-[#B8F028] to-[#9ED618] transition-all duration-700 shadow-sm"
                style={{ width: '100%' }}
              />
            </div>
          </div>

        </div>

      </div>

    </div>
  );
}
