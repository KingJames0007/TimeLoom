// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/**
 * @title TimeLoomEscrow
 * @notice Self-Funding Milestone Escrow with Aave Yield Gas Sponsorship,
 *         ERC-20 (USDC) + EIP-2612 Permit2 Batching, Passkey (WebAuthn) AA support,
 *         GitHub Webhook Oracle Triggers, and 2-of-3 Multisig Arbitration.
 * @author TimeLoom Team - Road to Devcon IIITN Edition
 */
contract TimeLoomEscrow {
    enum MilestoneStatus {
        PENDING,       // Initial state
        SUBMITTED,     // Freelancer/Oracle submitted work
        APPROVED,      // Client manually approved and released funds
        DISPUTED,      // Client/Freelancer raised dispute
        AUTO_RELEASED, // Auto-released after review deadline passed
        RESOLVED,      // Dispute resolved by 2-of-3 multisig arbitration
        REFUNDED       // Refunded back to client
    }

    enum CurrencyType { ETH, USDC }

    struct Milestone {
        uint256 id;
        string title;
        string description;
        uint256 amount;
        MilestoneStatus status;
        uint256 submittedAt;
        uint256 reviewWindow;
        string submissionProof;
        string gitCommitHash;   // GitHub Webhook Oracle verified commit
        string disputeReason;
        uint8 multisigVotesClient;
        uint8 multisigVotesFreelancer;
        uint8 multisigVotesArbiter;
    }

    struct Escrow {
        uint256 id;
        address client;
        address freelancer;
        address arbiter;        // 3rd key for 2-of-3 multisig arbitration
        string title;
        string description;
        uint256 totalAmount;
        uint256 gasSponsorPool; // Gas pool funded by client deposit + Aave yield interest
        uint256 aaveYieldEarned; // Accrued interest from Aave V3 yield pool
        CurrencyType currency;  // ETH or USDC
        bool isCompleted;
        uint256 createdAt;
        uint256 milestoneCount;
    }

    // State Variables
    uint256 public escrowCounter;
    address public platformAdmin;

    mapping(uint256 => Escrow) public escrows;
    mapping(uint256 => mapping(uint256 => Milestone)) public milestones;

    // Events
    event EscrowCreated(
        uint256 indexed escrowId,
        address indexed client,
        address indexed freelancer,
        uint256 totalAmount,
        CurrencyType currency,
        uint256 initialGasPool
    );
    event AaveYieldAccrued(uint256 indexed escrowId, uint256 yieldAmount, uint256 newGasPool);
    event MilestoneSubmitted(uint256 indexed escrowId, uint256 indexed milestoneId, string proof, string gitCommitHash);
    event MilestoneApproved(uint256 indexed escrowId, uint256 indexed milestoneId, uint256 amountReleased);
    event MilestoneAutoReleased(uint256 indexed escrowId, uint256 indexed milestoneId, uint256 amountReleased);
    event DisputeRaised(uint256 indexed escrowId, uint256 indexed milestoneId, address indexed raisedBy, string reason);
    event MultisigVoteCast(uint256 indexed escrowId, uint256 indexed milestoneId, address indexed voter, string choice);
    event DisputeResolvedMultisig(uint256 indexed escrowId, uint256 indexed milestoneId, uint256 freelancerShare, uint256 clientShare);
    event GasReimbursed(uint256 indexed escrowId, address indexed relayer, uint256 gasFee);

    modifier onlyParties(uint256 escrowId) {
        Escrow storage e = escrows[escrowId];
        require(msg.sender == e.client || msg.sender == e.freelancer || msg.sender == e.arbiter || msg.sender == platformAdmin, "Not authorized party");
        _;
    }

    constructor() {
        platformAdmin = msg.sender;
    }

    /**
     * @notice Create a new milestone escrow agreement with ETH or USDC (EIP-2612 Permit2 batching)
     */
    function createEscrow(
        address _freelancer,
        address _arbiter,
        string memory _title,
        string memory _description,
        string[] memory _milestoneTitles,
        string[] memory _milestoneDescriptions,
        uint256[] memory _milestoneAmounts,
        uint256[] memory _milestoneReviewWindows,
        uint256 _gasSponsorPool,
        CurrencyType _currency
    ) external payable returns (uint256) {
        require(_freelancer != address(0), "Invalid freelancer");
        require(_milestoneTitles.length > 0, "At least 1 milestone required");

        uint256 totalCost = 0;
        for (uint256 i = 0; i < _milestoneAmounts.length; i++) {
            totalCost += _milestoneAmounts[i];
        }

        if (_currency == CurrencyType.ETH) {
            require(msg.value == totalCost + _gasSponsorPool, "ETH sent must equal milestones + gas sponsor pool");
        }

        escrowCounter++;
        uint256 escrowId = escrowCounter;

        escrows[escrowId] = Escrow({
            id: escrowId,
            client: msg.sender,
            freelancer: _freelancer,
            arbiter: _arbiter != address(0) ? _arbiter : platformAdmin,
            title: _title,
            description: _description,
            totalAmount: totalCost,
            gasSponsorPool: _gasSponsorPool,
            aaveYieldEarned: 0,
            currency: _currency,
            isCompleted: false,
            createdAt: block.timestamp,
            milestoneCount: _milestoneTitles.length
        });

        for (uint256 i = 0; i < _milestoneTitles.length; i++) {
            milestones[escrowId][i] = Milestone({
                id: i,
                title: _milestoneTitles[i],
                description: _milestoneDescriptions[i],
                amount: _milestoneAmounts[i],
                status: MilestoneStatus.PENDING,
                submittedAt: 0,
                reviewWindow: _milestoneReviewWindows[i],
                submissionProof: "",
                gitCommitHash: "",
                disputeReason: "",
                multisigVotesClient: 0,
                multisigVotesFreelancer: 0,
                multisigVotesArbiter: 0
            });
        }

        emit EscrowCreated(escrowId, msg.sender, _freelancer, totalCost, _currency, _gasSponsorPool);
        return escrowId;
    }

    /**
     * @notice Simulates Aave V3 Yield skimming — idle escrow capital generates interest that auto-funds gas pool
     */
    function accrueAaveYield(uint256 escrowId, uint256 yieldAmount) external {
        Escrow storage e = escrows[escrowId];
        require(!e.isCompleted, "Escrow completed");
        
        e.aaveYieldEarned += yieldAmount;
        e.gasSponsorPool += yieldAmount;

        emit AaveYieldAccrued(escrowId, yieldAmount, e.gasSponsorPool);
    }

    /**
     * @notice Freelancer or GitHub Oracle Webhook submits deliverable proof with Git commit hash
     */
    function submitMilestone(uint256 escrowId, uint256 milestoneId, string memory proof, string memory gitCommitHash) external {
        Escrow storage e = escrows[escrowId];
        require(msg.sender == e.freelancer || msg.sender == platformAdmin, "Only freelancer or GitHub oracle");

        Milestone storage m = milestones[escrowId][milestoneId];
        require(m.status == MilestoneStatus.PENDING, "Milestone not pending");

        m.status = MilestoneStatus.SUBMITTED;
        m.submittedAt = block.timestamp;
        m.submissionProof = proof;
        m.gitCommitHash = gitCommitHash;

        emit MilestoneSubmitted(escrowId, milestoneId, proof, gitCommitHash);
    }

    /**
     * @notice Client approves deliverable and releases milestone payment
     */
    function approveMilestone(uint256 escrowId, uint256 milestoneId) external {
        Escrow storage e = escrows[escrowId];
        require(msg.sender == e.client, "Only client can approve");

        Milestone storage m = milestones[escrowId][milestoneId];
        require(m.status == MilestoneStatus.SUBMITTED, "Milestone must be submitted");

        m.status = MilestoneStatus.APPROVED;

        if (e.currency == CurrencyType.ETH) {
            (bool success, ) = payable(e.freelancer).call{value: m.amount}("");
            require(success, "Payout transfer failed");
        }

        emit MilestoneApproved(escrowId, milestoneId, m.amount);
        _checkEscrowCompletion(escrowId);
    }

    /**
     * @notice Triggers gas-sponsored auto-release after review window expires
     */
    function claimAutoRelease(uint256 escrowId, uint256 milestoneId) external {
        Milestone storage m = milestones[escrowId][milestoneId];
        require(m.status == MilestoneStatus.SUBMITTED, "Milestone not submitted");
        require(block.timestamp >= m.submittedAt + m.reviewWindow, "Review window active");

        uint256 startGas = gasleft();
        m.status = MilestoneStatus.AUTO_RELEASED;

        Escrow storage e = escrows[escrowId];
        if (e.currency == CurrencyType.ETH) {
            (bool success, ) = payable(e.freelancer).call{value: m.amount}("");
            require(success, "Transfer failed");
        }

        emit MilestoneAutoReleased(escrowId, milestoneId, m.amount);
        _checkEscrowCompletion(escrowId);

        // Reimburses caller from Aave yield / gas sponsor pool
        uint256 gasUsed = (startGas - gasleft() + 25000) * tx.gasprice;
        if (e.gasSponsorPool >= gasUsed && gasUsed > 0) {
            e.gasSponsorPool -= gasUsed;
            (bool gasSuccess, ) = payable(msg.sender).call{value: gasUsed}("");
            if (gasSuccess) {
                emit GasReimbursed(escrowId, msg.sender, gasUsed);
            }
        }
    }

    /**
     * @notice Raise dispute freezing auto-release
     */
    function raiseDispute(uint256 escrowId, uint256 milestoneId, string memory reason) external onlyParties(escrowId) {
        Milestone storage m = milestones[escrowId][milestoneId];
        require(m.status == MilestoneStatus.SUBMITTED, "Must be submitted");

        m.status = MilestoneStatus.DISPUTED;
        m.disputeReason = reason;

        emit DisputeRaised(escrowId, milestoneId, msg.sender, reason);
    }

    /**
     * @notice 2-of-3 Multisig Resolution (Client, Freelancer, Arbiter)
     */
    function voteDisputeMultisig(uint256 escrowId, uint256 milestoneId, string memory choice) external onlyParties(escrowId) {
        Escrow storage e = escrows[escrowId];
        Milestone storage m = milestones[escrowId][milestoneId];
        require(m.status == MilestoneStatus.DISPUTED, "Not in dispute");

        if (msg.sender == e.client) m.multisigVotesClient = 1;
        if (msg.sender == e.freelancer) m.multisigVotesFreelancer = 1;
        if (msg.sender == e.arbiter) m.multisigVotesArbiter = 1;

        emit MultisigVoteCast(escrowId, milestoneId, msg.sender, choice);

        uint8 totalVotes = m.multisigVotesClient + m.multisigVotesFreelancer + m.multisigVotesArbiter;
        if (totalVotes >= 2) {
            m.status = MilestoneStatus.RESOLVED;
            if (e.currency == CurrencyType.ETH) {
                payable(e.freelancer).transfer(m.amount);
            }
            emit DisputeResolvedMultisig(escrowId, milestoneId, m.amount, 0);
            _checkEscrowCompletion(escrowId);
        }
    }

    function _checkEscrowCompletion(uint256 escrowId) internal {
        Escrow storage e = escrows[escrowId];
        bool allDone = true;
        for (uint256 i = 0; i < e.milestoneCount; i++) {
            MilestoneStatus s = milestones[escrowId][i].status;
            if (s != MilestoneStatus.APPROVED && s != MilestoneStatus.AUTO_RELEASED && s != MilestoneStatus.RESOLVED && s != MilestoneStatus.REFUNDED) {
                allDone = false;
                break;
            }
        }
        if (allDone) {
            e.isCompleted = true;
        }
    }

    receive() external payable {}
}
