'use client';

import React, { useState, useEffect } from 'react';
import { escrowStore, UserRole } from '@/lib/escrowStore';
import { Escrow } from '@/lib/types';
import { Navbar } from '@/components/Navbar';
import { HeroSection } from '@/components/HeroSection';
import { StatsSection } from '@/components/StatsSection';
import { EscrowCard } from '@/components/EscrowCard';
import { CreateEscrowModal } from '@/components/CreateEscrowModal';
import { SmartAccountModal } from '@/components/SmartAccountModal';
import { DemoControlPanel } from '@/components/DemoControlPanel';
import { Search, Layers, Zap, CheckCircle } from 'lucide-react';

export default function Home() {
  const [escrows, setEscrows] = useState<Escrow[]>([]);
  const [role, setRole] = useState<UserRole>('FREELANCER');
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isSmartAccountModalOpen, setIsSmartAccountModalOpen] = useState(false);
  const [filterTab, setFilterTab] = useState<'ALL' | 'ACTIVE' | 'COMPLETED'>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 4000);
  };

  useEffect(() => {
    // Ensure state is loaded in browser
    escrowStore.ensureInitialized();

    const update = () => {
      setEscrows(escrowStore.getEscrows());
      setRole(escrowStore.getActiveRole());
    };
    update();
    return escrowStore.subscribe(update);
  }, []);

  const totalEthLocked = escrows
    .reduce((sum, e) => sum + parseFloat(e.totalAmount || '0'), 0)
    .toFixed(2);

  const filteredEscrows = escrows.filter((e) => {
    if (filterTab === 'ACTIVE' && e.isCompleted) return false;
    if (filterTab === 'COMPLETED' && !e.isCompleted) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return (
        e.title.toLowerCase().includes(q) ||
        e.description.toLowerCase().includes(q) ||
        e.clientAddress.toLowerCase().includes(q) ||
        e.freelancerAddress.toLowerCase().includes(q)
      );
    }
    return true;
  });

  return (
    <div className="min-h-screen flex flex-col bg-[#F5F2EB] text-[#14181E] pb-24 relative">
      
      {/* Toast Notification Banner */}
      {toastMessage && (
        <div className="fixed top-5 right-5 z-50 bg-[#14181E] text-white px-5 py-3 rounded-2xl shadow-2xl border border-gray-800 flex items-center gap-3 animate-bounce">
          <div className="w-7 h-7 rounded-full bg-[#B8F028] text-[#14181E] flex items-center justify-center font-bold">
            <CheckCircle className="w-4 h-4" />
          </div>
          <span className="text-xs font-bold font-sans">{toastMessage}</span>
        </div>
      )}

      {/* Sticky Header Navbar */}
      <Navbar
        onOpenSmartAccountModal={() => setIsSmartAccountModalOpen(true)}
        onOpenCreateModal={() => setIsCreateModalOpen(true)}
      />

      {/* Main Content Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 lg:px-8 pt-6">
        
        {/* Hero Section */}
        <HeroSection
          onOpenCreateModal={() => setIsCreateModalOpen(true)}
          totalEscrowsCount={escrows.length}
          totalEthLocked={totalEthLocked}
        />

        {/* Protocol Metrics Section */}
        <StatsSection
          totalEthLocked={totalEthLocked}
          totalEscrowsCount={escrows.length}
        />

        {/* Filter & Controls Bar */}
        <div id="escrows-list" className="flex flex-col sm:flex-row items-center justify-between gap-4 mb-6 pt-12 border-t border-[#E5E0D8]">
          
          <div className="flex items-center gap-3">
            <h3 className="text-2xl font-extrabold text-[#14181E] tracking-tight">Active Escrows</h3>
            <span className="px-3 py-1 rounded-full bg-[#14181E] text-white text-xs font-bold font-mono">
              {filteredEscrows.length} Total
            </span>
          </div>

          {/* Filter Pills & Search Box */}
          <div className="flex flex-wrap items-center gap-3 w-full sm:w-auto">
            <div className="flex items-center bg-[#EAE5DA] p-1 rounded-full border border-[#DDD5C4]">
              <button
                onClick={() => setFilterTab('ALL')}
                className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all ${
                  filterTab === 'ALL'
                    ? 'bg-[#14181E] text-white shadow-sm'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                All ({escrows.length})
              </button>
              <button
                onClick={() => setFilterTab('ACTIVE')}
                className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all ${
                  filterTab === 'ACTIVE'
                    ? 'bg-[#14181E] text-white shadow-sm'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                Active ({escrows.filter((e) => !e.isCompleted).length})
              </button>
              <button
                onClick={() => setFilterTab('COMPLETED')}
                className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all ${
                  filterTab === 'COMPLETED'
                    ? 'bg-[#14181E] text-white shadow-sm'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                Completed ({escrows.filter((e) => e.isCompleted).length})
              </button>
            </div>

            {/* Search Input */}
            <div className="relative w-full sm:w-64">
              <Search className="w-4 h-4 text-gray-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search escrows..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-4 py-2 rounded-full bg-white border border-[#E5E0D8] text-xs text-gray-900 placeholder-gray-500 focus:outline-none focus:border-[#14181E]"
              />
            </div>
          </div>

        </div>

        {/* Escrow Cards List */}
        {filteredEscrows.length === 0 ? (
          <div className="p-12 text-center bg-white rounded-3xl border border-[#E5E0D8] my-8 space-y-3 shadow-sm">
            <div className="w-12 h-12 rounded-2xl bg-[#F5F2EB] border border-[#DDD5C4] mx-auto flex items-center justify-center text-[#14181E]">
              <Layers className="w-6 h-6" />
            </div>
            <h4 className="text-base font-extrabold text-[#14181E]">No Escrows Found</h4>
            <p className="text-xs text-gray-600 max-w-md mx-auto">
              Create a new milestone-based escrow to get started with gas-sponsored milestone payments.
            </p>
            <button
              onClick={() => setIsCreateModalOpen(true)}
              className="px-5 py-2.5 rounded-full bg-[#14181E] text-white text-xs font-bold hover:bg-black transition-all"
            >
              Create Milestone Escrow
            </button>
          </div>
        ) : (
          filteredEscrows.map((escrow) => (
            <EscrowCard key={escrow.id} escrow={escrow} role={role} onToast={showToast} />
          ))
        )}

      </main>

      {/* Footer */}
      <footer className="mt-20 border-t border-[#E5E0D8] bg-[#EAE5DA] py-8 px-4 text-center text-xs text-gray-600">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Zap className="w-4 h-4 text-[#81B20F]" />
            <span className="font-extrabold text-[#14181E]">TimeLoom Protocol</span>
            <span>— Milestone-Based Escrow & Account Abstraction</span>
          </div>
          <div className="font-semibold">
            ROAD TO DEVCON – IIITN EDITION • IIIT Nagpur × Bhaisaaab
          </div>
        </div>
      </footer>

      {/* Modals & Presentation Floating Toolbar */}
      <CreateEscrowModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
      />

      <SmartAccountModal
        isOpen={isSmartAccountModalOpen}
        onClose={() => setIsSmartAccountModalOpen(false)}
      />

      <DemoControlPanel />

    </div>
  );
}
