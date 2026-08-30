# TimeLoom — 2-Minute Hackathon Presentation Script

**Event**: ROAD TO DEVCON – IIITN EDITION  
**Organizers**: IIIT Nagpur × Bhaisaaab  

---

## 2-Minute Demo Script

### 0:00 – 0:20 | The Problem & Aave Self-Funding Solution
> *"Hello judges! Web3 freelancing has 3 major flaws: clients hate paying extra ETH surcharges for gas, standard ERC-20 approval flows are painful, and idle escrowed funds earn 0 interest. Today we present **TimeLoom**."*

> *"TimeLoom introduces **Self-Funding Escrows**: idle client deposits earn interest in **Aave V3 yield pools**, which automatically streams into the Paymaster gas sponsor pool!"*

### 0:20 – 0:50 | USDC Permit2 & Passkey Biometrics
> *"Notice Escrow #2: It uses **USDC stablecoins** with **1-click EIP-2612 Permit2 batching**—no separate `approve()` transaction required! And freelancers log in using native **Passkeys (FaceID / TouchID)**—zero seed phrases, zero crypto setup!"*

### 0:50 – 1:30 | GitHub CI Oracle & 2-of-3 Multisig Demo
1. **Simulate Aave Yield**: *"Click '+ Aave Yield' on Escrow #1—watch interest accrue live and stream into the Paymaster gas pool!"*
2. **GitHub CI Oracle**: *"On Milestone 1, observe the 'GitHub CI Oracle' badge: when a PR merges on GitHub, our Python oracle automatically submits the deliverable with the Git commit hash."*
3. **Claim Auto-Release**: *"Click 'Claim Auto-Release ($0 Gas)'—confetti celebration! The payout is released, and gas is 100% reimbursed by Aave interest."*
4. **2-of-3 Multisig Jury**: *"On Escrow #2 (Disputed), click 'Cast Vote as Arbiter' to demonstrate 2-of-3 consensus arbitration!"*

### 1:30 – 2:00 | Conclusion & Impact
> *"TimeLoom turns idle client deposits into continuous gas sponsorship, replaces seed phrases with Passkeys, and automates Web3 freelancing from commit to payout. Thank you!"*
