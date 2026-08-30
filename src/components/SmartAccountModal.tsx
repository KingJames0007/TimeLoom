'use client';

import React from 'react';
import { escrowStore } from '@/lib/escrowStore';
import { createSmartAccountInfo } from '@/lib/accountAbstraction';
import { X, Cpu, Shield, Key, Terminal, ArrowUpRight } from 'lucide-react';

interface SmartAccountModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function SmartAccountModal({ isOpen, onClose }: SmartAccountModalProps) {
  if (!isOpen) return null;

  const freelancerEOA = escrowStore.getCurrentFreelancerAddress();
  const aaInfo = createSmartAccountInfo(freelancerEOA);
  const userOps = escrowStore.getUserOps();

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#14181E]/60 backdrop-blur-md overflow-y-auto">
      <div className="relative w-full max-w-3xl bg-[#F5F2EB] border border-[#DDD5C4] rounded-[28px] p-6 md:p-8 shadow-2xl my-8 text-[#14181E]">
        
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-[#E5E0D8]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-[#14181E] text-[#B8F028] flex items-center justify-center font-bold">
              <Cpu className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-lg font-extrabold text-[#14181E]">ERC-4337 Smart Account Inspector</h3>
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-[#B8F028] text-[#14181E]">
                  Gas Sponsored
                </span>
              </div>
              <p className="text-xs text-gray-600">Programmable logic, gas abstraction, and UserOperations queue</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-gray-500 hover:text-black rounded-full hover:bg-[#EAE5DA] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Smart Account Architecture Cards */}
        <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-4">
          
          <div className="p-4.5 rounded-2xl bg-white border border-[#E5E0D8] space-y-2 shadow-sm">
            <div className="text-xs font-bold text-gray-700 uppercase tracking-wider flex items-center gap-1.5">
              <Key className="w-3.5 h-3.5 text-gray-500" /> EOA Signer Key
            </div>
            <div className="font-mono text-xs text-gray-900 bg-[#F5F2EB] p-2.5 rounded-xl border border-[#DDD5C4] break-all font-semibold">
              {aaInfo.eoaOwner}
            </div>
            <p className="text-[11px] text-gray-500 font-medium">
              Signs user intents without holding native ETH gas funds.
            </p>
          </div>

          <div className="p-4.5 rounded-2xl bg-[#14181E] text-white border border-gray-800 space-y-2 shadow-sm">
            <div className="text-xs font-bold text-[#B8F028] uppercase tracking-wider flex items-center gap-1.5">
              <Shield className="w-3.5 h-3.5 text-[#B8F028]" /> Smart Account Contract
            </div>
            <div className="font-mono text-xs text-[#B8F028] bg-gray-950 p-2.5 rounded-xl border border-gray-800 break-all font-bold">
              {aaInfo.smartAccountAddress}
            </div>
            <p className="text-[11px] text-gray-400 font-medium">
              Executes milestone claims, auto-releases, and receives escrow payouts.
            </p>
          </div>

        </div>

        {/* ERC-4337 System Specs */}
        <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="p-3 rounded-2xl bg-white border border-[#E5E0D8]">
            <div className="text-[10px] text-gray-500 uppercase font-bold">EntryPoint</div>
            <div className="font-mono text-[11px] text-gray-900 truncate mt-0.5 font-semibold">{aaInfo.entryPointAddress}</div>
          </div>
          <div className="p-3 rounded-2xl bg-white border border-[#E5E0D8]">
            <div className="text-[10px] text-gray-500 uppercase font-bold">Paymaster</div>
            <div className="font-mono text-[11px] text-[#81B20F] truncate mt-0.5 font-bold">Escrow Sponsor Pool</div>
          </div>
          <div className="p-3 rounded-2xl bg-white border border-[#E5E0D8]">
            <div className="text-[10px] text-gray-500 uppercase font-bold">Bundler RPC</div>
            <div className="font-mono text-[11px] text-gray-900 truncate mt-0.5 font-semibold">Pimlico / Sepolia</div>
          </div>
        </div>

        {/* UserOps Terminal / Event Stream */}
        <div className="mt-6 space-y-3">
          <div className="flex items-center justify-between">
            <h4 className="text-xs font-extrabold text-[#14181E] uppercase tracking-wider flex items-center gap-2">
              <Terminal className="w-4 h-4 text-[#81B20F]" /> Recent UserOperations ({userOps.length})
            </h4>
            <span className="text-[10px] text-gray-500 font-mono font-bold">ERC-4337 Mempool Execution</span>
          </div>

          <div className="max-h-60 overflow-y-auto space-y-2 pr-1">
            {userOps.length === 0 ? (
              <div className="p-6 text-center text-xs text-gray-500 bg-white rounded-2xl border border-[#E5E0D8]">
                No UserOperations executed yet. Submit work or trigger an auto-release to generate a UserOp!
              </div>
            ) : (
              userOps.map((op, idx) => (
                <div key={idx} className="p-3 rounded-2xl bg-white border border-[#E5E0D8] font-mono text-xs space-y-1.5">
                  <div className="flex items-center justify-between text-gray-900">
                    <span className="font-bold text-[#14181E]">{op.targetMethod}</span>
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                      op.status === 'SPONSORED' ? 'bg-[#B8F028] text-[#14181E]' : 'bg-gray-200 text-gray-800'
                    }`}>
                      {op.status}
                    </span>
                  </div>
                  <div className="text-[11px] text-gray-600 flex flex-wrap items-center justify-between gap-2">
                    <span>Sender: <strong className="text-gray-900">{op.sender.slice(0, 8)}...{op.sender.slice(-4)}</strong></span>
                    <span>Nonce: <strong className="text-gray-900">{op.nonce}</strong></span>
                    <span>Hash: <strong className="text-gray-900">{op.hash.slice(0, 10)}...</strong></span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Close CTA */}
        <div className="mt-6 pt-4 border-t border-[#E5E0D8] flex justify-end">
          <button
            onClick={onClose}
            className="px-6 py-2.5 rounded-full bg-[#14181E] hover:bg-black text-white text-xs font-bold"
          >
            Close Inspector
          </button>
        </div>

      </div>
    </div>
  );
}
