'use client';

import React, { useState } from 'react';
import { escrowStore } from '@/lib/escrowStore';
import { CurrencyType } from '@/lib/types';
import { X, Plus, Trash2, Fuel, Sparkles, ArrowUpRight, Lock, TrendingUp } from 'lucide-react';

interface CreateEscrowModalProps {
  isOpen: boolean;
  onClose: () => void;
}

interface MilestoneInput {
  title: string;
  description: string;
  amount: string;
  reviewWindowMinutes: number;
}

export function CreateEscrowModal({ isOpen, onClose }: CreateEscrowModalProps) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [freelancerAddress, setFreelancerAddress] = useState('0x3C44CdD46a935571ed359B6252119A21A1aA7B68');
  const [currency, setCurrency] = useState<CurrencyType>('USDC');
  const [gasSponsorPool, setGasSponsorPool] = useState('50.00');
  const [permit2Batch, setPermit2Batch] = useState(true);
  const [milestones, setMilestones] = useState<MilestoneInput[]>([
    {
      title: 'Milestone 1: Prototype Deliverable',
      description: 'Initial implementation and core functionality demo.',
      amount: '1200.00',
      reviewWindowMinutes: 2,
    },
    {
      title: 'Milestone 2: Final Audit & Polish',
      description: 'Security testing and production deployment signoff.',
      amount: '1300.00',
      reviewWindowMinutes: 5,
    },
  ]);

  if (!isOpen) return null;

  const handleAddMilestone = () => {
    setMilestones([
      ...milestones,
      {
        title: `Milestone ${milestones.length + 1}`,
        description: '',
        amount: currency === 'USDC' ? '500.00' : '0.2',
        reviewWindowMinutes: 3,
      },
    ]);
  };

  const handleRemoveMilestone = (index: number) => {
    if (milestones.length <= 1) return;
    setMilestones(milestones.filter((_, idx) => idx !== index));
  };

  const handleMilestoneChange = (index: number, field: keyof MilestoneInput, value: any) => {
    const updated = [...milestones];
    updated[index] = { ...updated[index], [field]: value };
    setMilestones(updated);
  };

  const totalCost = (
    milestones.reduce((acc, m) => acc + parseFloat(m.amount || '0'), 0) + parseFloat(gasSponsorPool || '0')
  ).toFixed(2);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !freelancerAddress.trim()) return;

    escrowStore.createEscrow(title, description, freelancerAddress, milestones, gasSponsorPool, currency, permit2Batch);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#14181E]/60 backdrop-blur-md overflow-y-auto">
      <div className="relative w-full max-w-2xl bg-[#F5F2EB] border border-[#DDD5C4] rounded-[28px] p-6 md:p-8 shadow-2xl my-8 text-[#14181E]">
        
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-[#E5E0D8]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-[#14181E] text-[#B8F028] flex items-center justify-center font-bold">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-extrabold text-[#14181E]">Create Self-Funding Escrow</h3>
              <p className="text-xs text-gray-600">Idle collateral earns Aave V3 yield to sponsor freelancer gas fees.</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-gray-500 hover:text-black rounded-full hover:bg-[#EAE5DA] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="mt-6 space-y-6">
          
          {/* Title & Description */}
          <div className="space-y-4">
            
            {/* Currency Selector & EIP-2612 Toggle */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-white p-4 rounded-2xl border border-[#E5E0D8]">
              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                  Escrow Currency
                </label>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setCurrency('USDC');
                      setGasSponsorPool('50.00');
                    }}
                    className={`px-4 py-2 rounded-xl text-xs font-extrabold transition-all ${
                      currency === 'USDC' ? 'bg-[#14181E] text-white shadow-sm' : 'bg-gray-100 text-gray-700'
                    }`}
                  >
                    USDC (Stablecoin)
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setCurrency('ETH');
                      setGasSponsorPool('0.05');
                    }}
                    className={`px-4 py-2 rounded-xl text-xs font-extrabold transition-all ${
                      currency === 'ETH' ? 'bg-[#14181E] text-white shadow-sm' : 'bg-gray-100 text-gray-700'
                    }`}
                  >
                    Native ETH
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5 flex items-center gap-1">
                  <Lock className="w-3.5 h-3.5 text-cyan-600" /> 1-Click EIP-2612 Permit2
                </label>
                <label className="flex items-center gap-2 cursor-pointer mt-2 text-xs font-bold text-gray-800">
                  <input
                    type="checkbox"
                    checked={permit2Batch}
                    onChange={(e) => setPermit2Batch(e.target.checked)}
                    className="w-4 h-4 rounded text-[#14181E] focus:ring-0"
                  />
                  <span>Batch Permit + CreateEscrow in 1 signature</span>
                </label>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                Escrow Title
              </label>
              <input
                type="text"
                required
                placeholder="e.g. DeFi Yield Optimizer Smart Contract Audit"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl bg-white border border-[#E5E0D8] text-sm text-gray-900 focus:outline-none focus:border-[#14181E]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                Project Description
              </label>
              <textarea
                rows={2}
                placeholder="Describe scope, requirements, and deliverables..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl bg-white border border-[#E5E0D8] text-sm text-gray-900 focus:outline-none focus:border-[#14181E]"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                  Freelancer Passkey Address
                </label>
                <input
                  type="text"
                  required
                  value={freelancerAddress}
                  onChange={(e) => setFreelancerAddress(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl bg-white border border-[#E5E0D8] text-xs font-mono font-bold text-gray-800 focus:outline-none focus:border-[#14181E]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#81B20F] uppercase tracking-wider mb-1.5 flex items-center gap-1">
                  <TrendingUp className="w-3.5 h-3.5 text-[#81B20F]" /> Initial Gas Pool ({currency})
                </label>
                <input
                  type="number"
                  step="0.01"
                  required
                  value={gasSponsorPool}
                  onChange={(e) => setGasSponsorPool(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl bg-white border border-[#81B20F]/40 text-xs font-mono font-bold text-gray-900 focus:outline-none focus:border-[#81B20F]"
                />
              </div>
            </div>
          </div>

          {/* Dynamic Milestones Section */}
          <div className="space-y-3 pt-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-extrabold text-gray-700 uppercase tracking-wider">
                Milestones Breakdown
              </label>
              <button
                type="button"
                onClick={handleAddMilestone}
                className="flex items-center gap-1 px-3.5 py-1 rounded-full bg-[#14181E] text-white text-xs font-bold transition-all shadow-sm"
              >
                <Plus className="w-3.5 h-3.5 text-[#B8F028]" /> Add Milestone
              </button>
            </div>

            <div className="space-y-3 max-h-60 overflow-y-auto pr-1">
              {milestones.map((m, idx) => (
                <div key={idx} className="p-4 rounded-2xl bg-white border border-[#E5E0D8] space-y-3 relative">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-extrabold text-[#14181E]">Milestone #{idx + 1}</span>
                    {milestones.length > 1 && (
                      <button
                        type="button"
                        onClick={() => handleRemoveMilestone(idx)}
                        className="text-gray-400 hover:text-rose-600 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    <input
                      type="text"
                      placeholder="Title"
                      value={m.title}
                      onChange={(e) => handleMilestoneChange(idx, 'title', e.target.value)}
                      className="px-3 py-2 rounded-xl bg-[#F5F2EB] border border-[#DDD5C4] text-xs text-gray-900"
                    />

                    <input
                      type="number"
                      step="0.01"
                      placeholder={`Amount (${currency})`}
                      value={m.amount}
                      onChange={(e) => handleMilestoneChange(idx, 'amount', e.target.value)}
                      className="px-3 py-2 rounded-xl bg-[#F5F2EB] border border-[#DDD5C4] text-xs font-mono font-bold text-gray-900"
                    />

                    <div className="flex items-center gap-1.5">
                      <input
                        type="number"
                        min="1"
                        placeholder="Review Window (mins)"
                        value={m.reviewWindowMinutes}
                        onChange={(e) => handleMilestoneChange(idx, 'reviewWindowMinutes', parseInt(e.target.value) || 1)}
                        className="w-full px-3 py-2 rounded-xl bg-[#F5F2EB] border border-[#DDD5C4] text-xs font-mono font-bold text-gray-900"
                      />
                      <span className="text-[10px] text-gray-500 font-semibold shrink-0">mins</span>
                    </div>
                  </div>

                  <input
                    type="text"
                    placeholder="Description of milestone deliverable requirements..."
                    value={m.description}
                    onChange={(e) => handleMilestoneChange(idx, 'description', e.target.value)}
                    className="w-full px-3 py-1.5 rounded-xl bg-[#F5F2EB] border border-[#DDD5C4] text-xs text-gray-700"
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Footer Total Summary & Deposit CTA */}
          <div className="pt-4 border-t border-[#E5E0D8] flex items-center justify-between gap-4">
            <div>
              <div className="text-[10px] uppercase text-gray-500 font-bold">Total Escrow Capital</div>
              <div className="text-2xl font-extrabold text-[#14181E] font-mono">{totalCost} {currency}</div>
            </div>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2.5 rounded-full bg-[#E5E0D8] hover:bg-gray-300 text-gray-800 text-xs font-bold"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-6 py-2.5 rounded-full bg-[#B8F028] hover:bg-[#aae41b] text-[#14181E] text-xs font-extrabold shadow-md transition-all flex items-center gap-1.5 cursor-pointer"
              >
                <span>1-Click Sign & Initialize</span>
                <ArrowUpRight className="w-4 h-4 stroke-[3]" />
              </button>
            </div>
          </div>

        </form>

      </div>
    </div>
  );
}
