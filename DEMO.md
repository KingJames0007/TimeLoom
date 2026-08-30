# TimeLoom — 2-Minute Hackathon Demo Script

**Event**: ROAD TO DEVCON – IIITN EDITION  
**Organizers**: IIIT Nagpur × Bhaisaaab  

---

## 2-Minute Demo Script

### 0:00 – 0:20 | Problem Statement
> *"Hello judges! Freelancers in Web3 face two massive headaches: clients who disappear after work is submitted, leaving funds locked forever, and freelancers who can't even claim their earned funds because they don't have ETH for gas fees. Today we present **TimeLoom**."*

### 0:20 – 0:40 | Product Overview
> *"TimeLoom is an autonomous milestone escrow protocol where clients fund upfront. When freelancers submit work, a review window deadline starts. If the client doesn't review in time, the funds **auto-release** to the freelancer. And thanks to **ERC-4337 Account Abstraction**, the gas fee for claiming is 100% sponsored from the escrow's gas pool!"*

### 0:40 – 1:30 | Live Demonstration
1. **Show Dashboard**: *"Here we see Escrow #1, 'TimeLoom Web3 dApp Audit', funded with 1.8 ETH and a 0.05 ETH gas sponsor pool."*
2. **Review Countdown**: *"Notice Milestone 2 is currently SUBMITTED. The review deadline timer is actively counting down."*
3. **Simulate Deadline Expiry**: *"Let's click 'Fast-Forward Deadline' to simulate the client missing the review window."*
4. **Trigger Gas-Sponsored Claim**: *"The button immediately turns into 'Claim Auto-Release (Gas Sponsored)'. We click it—boom! Confetti celebration! The 0.7 ETH is released to the freelancer's Smart Account, and the gas fee was 100% reimbursed."*
5. **Inspect UserOp Inspector**: *"We open the ERC-4337 Inspector modal. Here you see the exact UserOperation hash, nonce, EntryPoint target, and Paymaster sponsorship status."*

### 1:30 – 1:50 | Account Abstraction Value Add
> *"Notice what just happened: The freelancer did not hold native Sepolia ETH in their wallet, nor did they sign complex gas approvals. Account Abstraction made the blockchain completely invisible while keeping the escrow 100% non-custodial and trustless."*

### 1:50 – 2:00 | Future Roadmap & Conclusion
> *"In production, Chainlink Automation Keepers will trigger these auto-releases autonomously off-chain. TimeLoom makes Web3 freelancing fair, automated, and gas-free. Thank you!"*

---

## Demo Prerequisites & Setup

* **Local App URL**: `http://localhost:3000`
* **Testnet**: Ethereum Sepolia Testnet / Hardhat Localhost
* **EntryPoint Address**: `0x5FF137D4b0FDCD49DcA30c7CF57E578a026d2789`

## Backup Plan
If testnet RPC is congested or offline during presentation:
* TimeLoom features an **Instant Local Storage State Fallback** with simulated UserOp generation.
* The complete UI flow, countdown timers, confetti feedback, and UserOp inspector run 100% deterministically offline without network failure risks.
