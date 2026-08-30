# TimeLoom — Project Pitch & Presentation Summary

### Project Name
**TimeLoom**

### One-Line Pitch
Milestone-based Ethereum escrow where unreviewed deliverables auto-release on deadline and freelancer gas fees are 100% sponsored via Account Abstraction.

### Problem
1. **Client Abandonment**: Freelancers complete work, but clients delay manual approvals indefinitely.
2. **Gas Fee Friction**: Freelancers receiving crypto payouts often lack native ETH gas to interact with contracts.
3. **Dispute Chaos**: Lack of structured time-windows leads to messy multi-party disputes.

### Solution
* **Single-Deposit Escrow Vault**: Client deposits milestone funds + a gas sponsor pool once upfront.
* **Deadline Auto-Release**: Deliverables auto-release if the client fails to review within the review window.
* **Sponsored UserOperations**: Freelancer claims are 100% gas-sponsored via ERC-4337 Paymaster pools.

### Target Users
* Web3 Freelancers & Contractors
* Hackathons & Grant Programs
* Decentralized Autonomous Organizations (DAOs) outsourcing development tasks

### Why Ethereum?
* Smart contract escrow guarantees non-custodial custody of funds.
* Immutable audit trail for work deliverable submission proofs.

### Why Account Abstraction?
* **Eliminates Gas Friction**: Freelancers claim payouts without acquiring testnet or mainnet ETH first.
* **Batch Operations**: Clients setup escrows and sponsor pools in a single transaction.

### Main Innovation
Integrating **escrow-funded Paymaster gas pools** directly into time-locked milestone contracts, so the client's upfront deposit pays for both the work AND the freelancer's transaction fees to claim it.

### Demo Flow Highlights
1. Review active escrows and countdown timers.
2. Submit deliverable proof as Freelancer.
3. Fast-forward review deadline timer for presentation.
4. Execute gas-sponsored auto-release claim with confetti feedback.
5. Inspect live ERC-4337 UserOps stream in the inspector modal.

### Event Context
**ROAD TO DEVCON – IIITN EDITION**  
Ethereum Research Workshop & Builders Lab  
IIIT Nagpur × Bhaisaaab  
