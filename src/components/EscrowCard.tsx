'use client';

import React, { useState } from 'react';
import { Escrow, MilestoneStatus } from '@/lib/types';
import { UserRole, escrowStore } from '@/lib/escrowStore';
import { MilestoneTimeline } from './MilestoneTimeline';
import { 
  ChevronDown, 
  ChevronUp, 
  Fuel, 
  User, 
  Briefcase, 
  Calendar, 
  CheckCircle, 
  Zap, 
  ShieldCheck,
  TrendingUp,
  Lock
} from 'lucide-react';

interface EscrowCardProps {
  escrow: Escrow;
  role: UserRole;
  onToast?: (msg: string) => void;
}

export function EscrowCard({ escrow, role, onToast }: EscrowCardProps) {
  const [isExpanded, setIsExpanded] = useState(true);

  const completedMilestones = escrow.milestones.filter(
    (m) => m.status === MilestoneStatus.APPROVED || m.status === MilestoneStatus.AUTO_RELEASED || m.status === MilestoneStatus.RESOLVED
  ).length;

  const totalMilestones = escrow.milestones.length;
  const progressPercent = Math.round((completedMilestones / totalMilestones) * 100);

  const creationDate = new Date(escrow.createdAt * 1000).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

  const handleSimulateAaveInterest = () => {
    escrowStore.simulateAaveYieldAccrual(escrow.id);
    if (onToast) onToast(`Aave V3 yield accrued! Interest skimmed into Escrow Paymaster Pool.`);
  };

  return (
    <div className="rounded-3xl bg-white border border-[#E5E0D8] shadow-sm overflow-hidden mb-6 transition-all hover:shadow-md">
      
      {/* Top Header Banner */}
      <div className="p-6 border-b border-[#E5E0D8] bg-[#FAF8F5] flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        
        {/* Title & Metadata */}
        <div className="space-y-2">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-xs font-mono px-3 py-0.5 rounded-full bg-[#14181E] text-white font-bold">
              Escrow #{escrow.id}
            </span>
            <span className="text-xs font-extrabold px-3 py-0.5 rounded-full bg-cyan-100 text-cyan-900 border border-cyan-300 flex items-center gap-1">
              <Lock className="w-3 h-3 text-cyan-700" /> {escrow.currency} (EIP-2612 Permit2)
            </span>
            {escrow.isCompleted ? (
              <span className="text-xs font-semibold px-3 py-0.5 rounded-full bg-emerald-500/10 text-emerald-700 border border-emerald-500/20 flex items-center gap-1">
                <CheckCircle className="w-3 h-3" /> Completed
              </span>
            ) : (
              <span className="text-xs font-bold px-3 py-0.5 rounded-full bg-[#B8F028] text-[#14181E] flex items-center gap-1">
                <Zap className="w-3 h-3 fill-[#14181E]" /> Active Milestones
              </span>
            )}
            <span className="text-xs text-gray-500 flex items-center gap-1 font-medium">
              <Calendar className="w-3 h-3" /> {creationDate}
            </span>
          </div>

          <h3 className="text-xl font-extrabold text-[#14181E] tracking-tight">{escrow.title}</h3>
          <p className="text-xs text-gray-600 max-w-3xl leading-relaxed">{escrow.description}</p>
        </div>

        {/* Amount, Gas Pool & Aave Yield Summary Box */}
        <div className="flex items-center gap-3 bg-[#F5F2EB] p-3.5 rounded-2xl border border-[#E5E0D8] shrink-0 flex-wrap">
          <div className="text-right">
            <div className="text-[10px] text-gray-500 uppercase font-bold tracking-wider">Escrow Value</div>
            <div className="text-lg font-extrabold text-[#14181E] font-mono">{escrow.totalAmount} {escrow.currency}</div>
          </div>

          <div className="h-8 w-[1px] bg-[#DDD5C4]" />

          <div className="text-right">
            <div className="text-[10px] text-[#81B20F] uppercase font-bold tracking-wider flex items-center gap-1">
              <TrendingUp className="w-3 h-3 text-[#81B20F]" /> Aave Yield
            </div>
            <div className="text-xs font-extrabold text-[#81B20F] font-mono">+{escrow.aaveYieldEarned} {escrow.currency}</div>
          </div>

          <div className="h-8 w-[1px] bg-[#DDD5C4]" />

          <div className="text-right">
            <div className="text-[10px] text-gray-700 uppercase font-bold tracking-wider flex items-center gap-1">
              <Fuel className="w-3 h-3 text-indigo-600" /> Gas Pool
            </div>
            <div className="text-xs font-bold text-gray-900 font-mono">{escrow.gasSponsorPool} {escrow.currency}</div>
          </div>

          <button
            onClick={handleSimulateAaveInterest}
            title="Simulate idle collateral interest accrual in Aave V3 Pool"
            className="px-2.5 py-1 rounded-full bg-[#14181E] hover:bg-black text-[#B8F028] text-[10px] font-bold transition-all ml-1 cursor-pointer"
          >
            + Aave Yield
          </button>
        </div>

      </div>

      {/* Account Info & Multisig Bar */}
      <div className="px-6 py-3 bg-[#F0EBE1] border-b border-[#E5E0D8] flex flex-wrap items-center justify-between gap-4 text-xs text-gray-600">
        <div className="flex items-center gap-4 flex-wrap">
          <div className="flex items-center gap-1.5 font-mono">
            <User className="w-3.5 h-3.5 text-gray-500" />
            <span className="text-gray-500">Client:</span>
            <span className="text-gray-900 font-semibold">{escrow.clientAddress?.slice(0, 6) || '0x0000'}...{escrow.clientAddress?.slice(-4) || '0000'}</span>
          </div>

          <div className="flex items-center gap-1.5 font-mono">
            <Briefcase className="w-3.5 h-3.5 text-[#81B20F]" />
            <span className="text-gray-500">Freelancer Passkey:</span>
            <span className="text-[#14181E] font-bold">{escrow.freelancerAddress?.slice(0, 6) || '0x0000'}...{escrow.freelancerAddress?.slice(-4) || '0000'}</span>
          </div>

          <div className="flex items-center gap-1.5 font-mono">
            <ShieldCheck className="w-3.5 h-3.5 text-amber-600" />
            <span className="text-gray-500">2-of-3 Jury Arbiter:</span>
            <span className="text-gray-800 font-medium">{escrow.arbiterAddress?.slice(0, 6) || '0x0000'}...{escrow.arbiterAddress?.slice(-4) || '0000'}</span>
          </div>
        </div>

        {/* Milestone Progress Bar */}
        <div className="flex items-center gap-3 w-full sm:w-auto">
          <span className="text-xs font-bold text-gray-700">
            {completedMilestones}/{totalMilestones} Milestones ({progressPercent}%)
          </span>
          <div className="w-32 h-2.5 rounded-full bg-[#E5E0D8] overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-[#C4F73C] via-[#B8F028] to-[#9ED618] transition-all duration-500"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>
      </div>

      {/* Expandable Milestones Section */}
      <div className="p-6 bg-white">
        <div className="flex items-center justify-between mb-4">
          <h4 className="text-xs font-bold text-gray-700 uppercase tracking-wider flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-[#81B20F]" /> Milestone Timeline & Review Deadlines
          </h4>
          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className="text-xs text-gray-800 hover:text-black font-bold flex items-center gap-1 bg-[#F5F2EB] px-3 py-1 rounded-full border border-[#E5E0D8] cursor-pointer"
          >
            {isExpanded ? (
              <>
                Collapse <ChevronUp className="w-3.5 h-3.5" />
              </>
            ) : (
              <>
                Expand Milestones <ChevronDown className="w-3.5 h-3.5" />
              </>
            )}
          </button>
        </div>

        {isExpanded && (
          <MilestoneTimeline escrowId={escrow.id} milestones={escrow.milestones} role={role} onToast={onToast} />
        )}
      </div>

    </div>
  );
}
