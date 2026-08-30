'use client';

import React, { useState, useEffect } from 'react';
import { Milestone, MilestoneStatus } from '@/lib/types';
import { escrowStore, UserRole } from '@/lib/escrowStore';
import { 
  CheckCircle2, 
  Clock, 
  AlertTriangle, 
  Send, 
  Zap, 
  FastForward, 
  ExternalLink,
  Lock,
  ArrowRight
} from 'lucide-react';
import confetti from 'canvas-confetti';

interface MilestoneTimelineProps {
  escrowId: number;
  milestones: Milestone[];
  role: UserRole;
  onToast?: (msg: string) => void;
}

export function MilestoneTimeline({ escrowId, milestones, role, onToast }: MilestoneTimelineProps) {
  const [currentTime, setCurrentTime] = useState(Math.floor(Date.now() / 1000));
  const [submittingMilestoneId, setSubmittingMilestoneId] = useState<number | null>(null);
  const [disputingMilestoneId, setDisputingMilestoneId] = useState<number | null>(null);
  const [proofInput, setProofInput] = useState('');
  const [disputeReasonInput, setDisputeReasonInput] = useState('');

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(Math.floor(Date.now() / 1000));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const triggerConfetti = () => {
    try {
      confetti({
        particleCount: 80,
        spread: 60,
        origin: { y: 0.7 },
      });
    } catch {
      // fallback
    }
  };

  const handleApprove = (mId: number) => {
    escrowStore.approveMilestone(escrowId, mId);
    triggerConfetti();
    if (onToast) onToast(`Milestone #${mId + 1} approved & ETH released to freelancer!`);
  };

  const handleAutoRelease = (mId: number) => {
    escrowStore.autoReleaseMilestone(escrowId, mId);
    triggerConfetti();
    if (onToast) onToast(`Milestone #${mId + 1} auto-released! Gas fee 100% reimbursed via Paymaster.`);
  };

  const handleSubmitWork = (mId: number) => {
    if (!proofInput.trim()) return;
    escrowStore.submitMilestone(escrowId, mId, proofInput.trim());
    setSubmittingMilestoneId(null);
    setProofInput('');
    if (onToast) onToast(`Deliverable submitted for Milestone #${mId + 1}. Review countdown started!`);
  };

  const handleRaiseDispute = (mId: number) => {
    if (!disputeReasonInput.trim()) return;
    escrowStore.raiseDispute(escrowId, mId, disputeReasonInput.trim());
    setDisputingMilestoneId(null);
    setDisputeReasonInput('');
    if (onToast) onToast(`Dispute raised on Milestone #${mId + 1}. Auto-release paused.`);
  };

  const handleFastForward = (mId: number) => {
    escrowStore.fastForwardDeadline(escrowId, mId);
    if (onToast) onToast(`Fast-forwarded deadline for Milestone #${mId + 1}! Review window expired.`);
  };

  const handleResolve = (mId: number, decision: 'FREELANCER' | 'CLIENT' | 'SPLIT') => {
    escrowStore.resolveDispute(escrowId, mId, decision);
    if (onToast) onToast(`Arbiter resolved dispute on Milestone #${mId + 1}: ${decision}`);
  };

  return (
    <div className="space-y-4 my-4">
      {milestones.map((m, idx) => {
        const isSubmitted = m.status === MilestoneStatus.SUBMITTED;
        const isApproved = m.status === MilestoneStatus.APPROVED;
        const isAutoReleased = m.status === MilestoneStatus.AUTO_RELEASED;
        const isDisputed = m.status === MilestoneStatus.DISPUTED;
        const isPending = m.status === MilestoneStatus.PENDING;

        const reviewDeadline = m.submittedAt + m.reviewWindow;
        const secondsRemaining = reviewDeadline - currentTime;
        const isExpired = isSubmitted && secondsRemaining <= 0;

        return (
          <div
            key={m.id}
            className={`relative p-5 rounded-2xl border transition-all ${
              isApproved || isAutoReleased
                ? 'bg-[#FAF8F5] border-emerald-500/30'
                : isDisputed
                ? 'bg-rose-50 border-rose-200'
                : isSubmitted
                ? 'bg-[#F5F2EB] border-[#14181E]/30 shadow-sm'
                : 'bg-[#FAF8F5] border-[#E5E0D8]'
            }`}
          >
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              
              {/* Milestone Info */}
              <div className="flex items-start gap-3">
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs shrink-0 ${
                    isApproved || isAutoReleased
                      ? 'bg-emerald-100 text-emerald-800'
                      : isDisputed
                      ? 'bg-rose-100 text-rose-800'
                      : isSubmitted
                      ? 'bg-[#14181E] text-[#B8F028]'
                      : 'bg-[#E5E0D8] text-gray-700'
                  }`}
                >
                  {idx + 1}
                </div>

                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <h4 className="font-extrabold text-[#14181E] text-sm">{m.title}</h4>
                    <span className="text-xs font-mono font-bold text-[#14181E] px-2.5 py-0.5 rounded-full bg-[#EAE5DA] border border-[#DDD5C4]">
                      {m.amount} ETH
                    </span>
                  </div>
                  <p className="text-xs text-gray-600 mt-1">{m.description}</p>

                  {/* Submission Proof Link */}
                  {m.submissionProof && (
                    <div className="mt-2 flex items-center gap-2 text-xs">
                      <span className="text-gray-500 font-medium">Proof:</span>
                      <a
                        href={m.submissionProof}
                        target="_blank"
                        rel="noreferrer"
                        className="text-[#14181E] hover:underline font-mono font-bold flex items-center gap-1"
                      >
                        {m.submissionProof.length > 35 ? `${m.submissionProof.slice(0, 35)}...` : m.submissionProof}
                        <ExternalLink className="w-3 h-3 text-[#81B20F]" />
                      </a>
                    </div>
                  )}

                  {/* Dispute Reason */}
                  {isDisputed && m.disputeReason && (
                    <div className="mt-2 p-2.5 rounded-xl bg-rose-100/70 border border-rose-200 text-xs text-rose-900">
                      <strong>Dispute Reason:</strong> {m.disputeReason}
                    </div>
                  )}
                </div>
              </div>

              {/* Milestone Status & Action Controls */}
              <div className="flex flex-col items-end gap-2 w-full sm:w-auto shrink-0">
                
                {/* Status Badges */}
                {isApproved && (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Client Approved
                  </span>
                )}

                {isAutoReleased && (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#B8F028] text-[#14181E] text-xs font-extrabold shadow-sm">
                    <Zap className="w-3.5 h-3.5 fill-[#14181E]" /> Auto-Released ($0 Gas)
                  </span>
                )}

                {isDisputed && (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-100 text-rose-800 text-xs font-bold">
                    <AlertTriangle className="w-3.5 h-3.5" /> Disputed (Paused)
                  </span>
                )}

                {isPending && (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#E5E0D8] text-gray-700 text-xs font-semibold">
                    <Lock className="w-3.5 h-3.5" /> Pending Work Submission
                  </span>
                )}

                {/* Submitted: Show Countdown Timer & Auto-Release Controls */}
                {isSubmitted && (
                  <div className="flex flex-col items-end gap-1.5 w-full">
                    {!isExpired ? (
                      <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#14181E] text-white text-xs font-mono">
                        <Clock className="w-3.5 h-3.5 text-[#B8F028] animate-spin" />
                        <span>Auto-Release in: </span>
                        <strong className="text-[#B8F028] font-bold">
                          {Math.floor(secondsRemaining / 60)}m {secondsRemaining % 60}s
                        </strong>
                      </div>
                    ) : (
                      <div className="px-3 py-1 rounded-full bg-[#81B20F] text-white text-xs font-bold flex items-center gap-1">
                        <Zap className="w-3.5 h-3.5 fill-white" /> Deadline Expired — Ready to Claim
                      </div>
                    )}
                  </div>
                )}

                {/* Role Specific Action Buttons */}
                <div className="flex flex-wrap items-center gap-2 mt-1">
                  
                  {/* FREELANCER: Submit Work */}
                  {role === 'FREELANCER' && isPending && (
                    <button
                      onClick={() => setSubmittingMilestoneId(m.id)}
                      className="flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#14181E] hover:bg-[#252C36] text-white text-xs font-bold transition-all shadow-sm cursor-pointer"
                    >
                      <Send className="w-3.5 h-3.5 text-[#B8F028]" /> Submit Deliverable
                    </button>
                  )}

                  {/* FREELANCER/ANYONE: Claim Auto-Release when review deadline expired */}
                  {isSubmitted && isExpired && (
                    <button
                      onClick={() => handleAutoRelease(m.id)}
                      className="flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#B8F028] hover:bg-[#aae41b] text-[#14181E] font-extrabold text-xs shadow-md transition-all animate-pulse cursor-pointer"
                    >
                      <Zap className="w-4 h-4 fill-[#14181E]" /> Claim Auto-Release ($0 Gas)
                    </button>
                  )}

                  {/* CLIENT: Approve Work */}
                  {role === 'CLIENT' && isSubmitted && (
                    <button
                      onClick={() => handleApprove(m.id)}
                      className="flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#14181E] hover:bg-[#252C36] text-white text-xs font-bold transition-all shadow-sm cursor-pointer"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#B8F028]" /> Approve & Release
                    </button>
                  )}

                  {/* CLIENT / FREELANCER: Raise Dispute */}
                  {(role === 'CLIENT' || role === 'FREELANCER') && isSubmitted && !isDisputed && (
                    <button
                      onClick={() => setDisputingMilestoneId(m.id)}
                      className="flex items-center gap-1 px-3 py-1.5 rounded-full bg-rose-100 hover:bg-rose-200 text-rose-900 text-xs font-bold transition-all cursor-pointer"
                    >
                      <AlertTriangle className="w-3.5 h-3.5" /> Dispute
                    </button>
                  )}

                  {/* ARBITER: Resolve Dispute */}
                  {role === 'ARBITER' && isDisputed && (
                    <div className="flex items-center gap-1 bg-[#EAE5DA] p-1 rounded-full border border-[#DDD5C4]">
                      <button
                        onClick={() => handleResolve(m.id, 'FREELANCER')}
                        className="px-3 py-1 rounded-full bg-emerald-700 hover:bg-emerald-800 text-white text-[11px] font-bold cursor-pointer"
                      >
                        Payout Freelancer
                      </button>
                      <button
                        onClick={() => handleResolve(m.id, 'CLIENT')}
                        className="px-3 py-1 rounded-full bg-rose-700 hover:bg-rose-800 text-white text-[11px] font-bold cursor-pointer"
                      >
                        Refund Client
                      </button>
                    </div>
                  )}

                  {/* FAST FORWARD DEADLINE DEMO BUTTON */}
                  {!isApproved && !isAutoReleased && !isDisputed && (
                    <button
                      onClick={() => handleFastForward(m.id)}
                      title="Simulate Review Deadline Expiry for Instant Demo"
                      className="flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#EAE5DA] hover:bg-[#DDD5C4] border border-[#C2B69F] text-[#14181E] text-[11px] font-mono font-bold transition-all cursor-pointer"
                    >
                      <FastForward className="w-3 h-3 text-[#81B20F]" /> Fast-Forward Deadline
                    </button>
                  )}

                  {/* Helpful role hint if button isn't visible for pending/submitted work */}
                  {role === 'CLIENT' && isPending && (
                    <button
                      onClick={() => {
                        escrowStore.setActiveRole('FREELANCER');
                        setSubmittingMilestoneId(m.id);
                        if (onToast) onToast('Switched to Freelancer role to submit deliverable!');
                      }}
                      className="text-[11px] text-gray-500 hover:text-black font-semibold underline flex items-center gap-1 cursor-pointer"
                    >
                      Submit work as Freelancer <ArrowRight className="w-3 h-3" />
                    </button>
                  )}

                </div>

              </div>

            </div>

            {/* Submitting Work Drawer Form */}
            {submittingMilestoneId === m.id && (
              <div className="mt-4 p-4 rounded-2xl bg-white border border-[#E5E0D8] space-y-3 shadow-sm">
                <h5 className="text-xs font-extrabold text-[#14181E] uppercase tracking-wider">
                  Submit Deliverable Proof
                </h5>
                <input
                  type="text"
                  placeholder="Enter IPFS Hash, GitHub PR link, or URL (e.g. https://github.com/PR/12)"
                  value={proofInput}
                  onChange={(e) => setProofInput(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl bg-[#F5F2EB] border border-[#DDD5C4] text-xs text-gray-900 placeholder-gray-500 focus:outline-none focus:border-[#14181E] font-mono"
                />
                <div className="flex justify-end gap-2">
                  <button
                    onClick={() => setSubmittingMilestoneId(null)}
                    className="px-3.5 py-1.5 rounded-full bg-[#E5E0D8] text-gray-700 text-xs font-semibold hover:bg-gray-300 cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={() => handleSubmitWork(m.id)}
                    className="px-4 py-1.5 rounded-full bg-[#14181E] text-white text-xs font-bold hover:bg-black shadow-sm cursor-pointer"
                  >
                    Submit Deliverable
                  </button>
                </div>
              </div>
            )}

            {/* Raise Dispute Drawer Form */}
            {disputingMilestoneId === m.id && (
              <div className="mt-4 p-4 rounded-2xl bg-rose-50 border border-rose-200 space-y-3 shadow-sm">
                <h5 className="text-xs font-bold text-rose-900 uppercase tracking-wider">
                  Raise Dispute (Freezes Auto-Release)
                </h5>
                <input
                  type="text"
                  placeholder="Reason for dispute (e.g. Deliverable code failed security criteria)"
                  value={disputeReasonInput}
                  onChange={(e) => setDisputeReasonInput(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl bg-white border border-rose-200 text-xs text-rose-900 placeholder-rose-400 focus:outline-none focus:border-rose-500"
                />
                <div className="flex justify-end gap-2">
                  <button
                    onClick={() => setDisputingMilestoneId(null)}
                    className="px-3.5 py-1.5 rounded-full bg-gray-200 text-gray-700 text-xs font-semibold hover:bg-gray-300 cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={() => handleRaiseDispute(m.id)}
                    className="px-4 py-1.5 rounded-full bg-rose-700 text-white text-xs font-bold hover:bg-rose-800 shadow-sm cursor-pointer"
                  >
                    Raise Dispute
                  </button>
                </div>
              </div>
            )}

          </div>
        );
      })}
    </div>
  );
}
