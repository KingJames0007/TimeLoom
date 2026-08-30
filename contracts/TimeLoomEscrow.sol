// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/**
 * @title TimeLoomEscrow
 * @notice Milestone-based escrow contract with auto-release deadlines, dispute windows,
 *         and escrow-sponsored gas for freelancer transaction execution (Account Abstraction feature).
 * @author TimeLoom Team - Road to Devcon IIITN Edition
 */
contract TimeLoomEscrow {
    enum MilestoneStatus {
        PENDING,       // Initial state
        SUBMITTED,     // Freelancer submitted work
        APPROVED,      // Client manually approved and released funds
        DISPUTED,      // Client/Freelancer raised dispute; pauses auto-release
        AUTO_RELEASED, // Auto-released after review deadline passed
        RESOLVED,      // Dispute resolved by arbiter
        REFUNDED       // Refunded back to client
    }

    struct Milestone {
        uint256 id;
        string title;
        string description;
        uint256 amount;
        MilestoneStatus status;
        uint256 submittedAt;
        uint256 reviewWindow; // duration in seconds (e.g. 3 days or 600s for demo)
        string submissionProof;
        string disputeReason;
    }

    struct Escrow {
        uint256 id;
        address client;
        address freelancer;
        string title;
        string description;
        uint256 totalAmount;
        uint256 gasSponsorPool; // Gas balance allocated to sponsor freelancer claims
        bool isCompleted;
        uint256 createdAt;
        uint256 milestoneCount;
    }

    // State Variables
    uint256 public escrowCounter;
    address public arbiter; // Platform admin / arbiter for disputes

    mapping(uint256 => Escrow) public escrows;
    mapping(uint256 => mapping(uint256 => Milestone)) public milestones;

    // Events
    event EscrowCreated(
        uint256 indexed escrowId,
        address indexed client,
        address indexed freelancer,
        uint256 totalAmount,
        uint256 gasSponsorPool
    );
    event MilestoneSubmitted(uint256 indexed escrowId, uint256 indexed milestoneId, string proof, uint256 deadline);
    event MilestoneApproved(uint256 indexed escrowId, uint256 indexed milestoneId, uint256 amountReleased);
    event MilestoneAutoReleased(uint256 indexed escrowId, uint256 indexed milestoneId, uint256 amountReleased);
    event DisputeRaised(uint256 indexed escrowId, uint256 indexed milestoneId, address indexed raisedBy, string reason);
    event DisputeResolved(uint256 indexed escrowId, uint256 indexed milestoneId, uint256 freelancerShare, uint256 clientShare);
    event GasSponsored(uint256 indexed escrowId, address indexed sponsor, uint256 amountAdded);
    event GasReimbursed(uint256 indexed escrowId, address indexed relayer, uint256 gasFee);

    modifier onlyClient(uint256 escrowId) {
        require(msg.sender == escrows[escrowId].client, "Only client can call");
        _;
    }

    modifier onlyFreelancer(uint256 escrowId) {
        require(msg.sender == escrows[escrowId].freelancer, "Only freelancer can call");
        _;
    }

    modifier onlyArbiter() {
        require(msg.sender == arbiter, "Only arbiter can call");
        _;
    }

    constructor() {
        arbiter = msg.sender;
    }

    /**
     * @notice Create a new milestone escrow agreement with funded ETH and optional gas sponsor pool
     */
    function createEscrow(
        address _freelancer,
        string memory _title,
        string memory _description,
        string[] memory _milestoneTitles,
        string[] memory _milestoneDescriptions,
        uint256[] memory _milestoneAmounts,
        uint256[] memory _milestoneReviewWindows,
        uint256 _gasSponsorPool
    ) external payable returns (uint256) {
        require(_freelancer != address(0), "Invalid freelancer");
        require(_milestoneTitles.length > 0, "At least 1 milestone required");
        require(
            _milestoneTitles.length == _milestoneAmounts.length &&
            _milestoneTitles.length == _milestoneReviewWindows.length &&
            _milestoneTitles.length == _milestoneDescriptions.length,
            "Array length mismatch"
        );

        uint256 totalMilestoneCost = 0;
        for (uint256 i = 0; i < _milestoneAmounts.length; i++) {
            totalMilestoneCost += _milestoneAmounts[i];
        }

        require(msg.value == totalMilestoneCost + _gasSponsorPool, "ETH sent must equal milestones + gas sponsor pool");

        escrowCounter++;
        uint256 escrowId = escrowCounter;

        escrows[escrowId] = Escrow({
            id: escrowId,
            client: msg.sender,
            freelancer: _freelancer,
            title: _title,
            description: _description,
            totalAmount: totalMilestoneCost,
            gasSponsorPool: _gasSponsorPool,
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
                disputeReason: ""
            });
        }

        emit EscrowCreated(escrowId, msg.sender, _freelancer, totalMilestoneCost, _gasSponsorPool);
        return escrowId;
    }

    /**
     * @notice Freelancer submits work for review on a specific milestone
     */
    function submitMilestone(uint256 escrowId, uint256 milestoneId, string memory proof) external onlyFreelancer(escrowId) {
        Milestone storage m = milestones[escrowId][milestoneId];
        require(m.status == MilestoneStatus.PENDING, "Milestone not pending");

        m.status = MilestoneStatus.SUBMITTED;
        m.submittedAt = block.timestamp;
        m.submissionProof = proof;

        uint256 deadline = block.timestamp + m.reviewWindow;
        emit MilestoneSubmitted(escrowId, milestoneId, proof, deadline);
    }

    /**
     * @notice Client approves work and instantly releases milestone payment to freelancer
     */
    function approveMilestone(uint256 escrowId, uint256 milestoneId) external onlyClient(escrowId) {
        Milestone storage m = milestones[escrowId][milestoneId];
        require(m.status == MilestoneStatus.SUBMITTED, "Milestone must be submitted");

        m.status = MilestoneStatus.APPROVED;
        
        address payable freelancerPayable = payable(escrows[escrowId].freelancer);
        (bool success, ) = freelancerPayable.call{value: m.amount}("");
        require(success, "Transfer to freelancer failed");

        emit MilestoneApproved(escrowId, milestoneId, m.amount);
        _checkEscrowCompletion(escrowId);
    }

    /**
     * @notice Triggers auto-release if the review window has expired without client approval or dispute.
     *         Can be called by ANYONE (e.g. Freelancer's Smart Account or automation bot).
     *         Sponsors gas for the caller from the escrow's gas sponsor pool!
     */
    function claimAutoRelease(uint256 escrowId, uint256 milestoneId) external {
        Milestone storage m = milestones[escrowId][milestoneId];
        require(m.status == MilestoneStatus.SUBMITTED, "Milestone not submitted");
        require(block.timestamp >= m.submittedAt + m.reviewWindow, "Review window not expired yet");

        uint256 startGas = gasleft();

        m.status = MilestoneStatus.AUTO_RELEASED;
        
        address payable freelancerPayable = payable(escrows[escrowId].freelancer);
        (bool success, ) = freelancerPayable.call{value: m.amount}("");
        require(success, "Transfer to freelancer failed");

        emit MilestoneAutoReleased(escrowId, milestoneId, m.amount);
        _checkEscrowCompletion(escrowId);

        // Sponsor gas refund if gas pool has funds
        uint256 gasUsed = (startGas - gasleft() + 25000) * tx.gasprice;
        Escrow storage e = escrows[escrowId];
        if (e.gasSponsorPool >= gasUsed && gasUsed > 0) {
            e.gasSponsorPool -= gasUsed;
            (bool gasSuccess, ) = payable(msg.sender).call{value: gasUsed}("");
            if (gasSuccess) {
                emit GasReimbursed(escrowId, msg.sender, gasUsed);
            }
        }
    }

    /**
     * @notice Raise a dispute during the review window, freezing auto-release
     */
    function raiseDispute(uint256 escrowId, uint256 milestoneId, string memory reason) external {
        Escrow storage e = escrows[escrowId];
        require(msg.sender == e.client || msg.sender == e.freelancer, "Only client or freelancer");
        
        Milestone storage m = milestones[escrowId][milestoneId];
        require(m.status == MilestoneStatus.SUBMITTED, "Milestone must be submitted");

        m.status = MilestoneStatus.DISPUTED;
        m.disputeReason = reason;

        emit DisputeRaised(escrowId, milestoneId, msg.sender, reason);
    }

    /**
     * @notice Arbiter resolves a dispute by distributing funds between freelancer and client
     */
    function resolveDispute(
        uint256 escrowId,
        uint256 milestoneId,
        uint256 freelancerShare,
        uint256 clientShare
    ) external onlyArbiter {
        Milestone storage m = milestones[escrowId][milestoneId];
        require(m.status == MilestoneStatus.DISPUTED, "Milestone not disputed");
        require(freelancerShare + clientShare == m.amount, "Shares must sum to milestone amount");

        m.status = MilestoneStatus.RESOLVED;

        Escrow storage e = escrows[escrowId];
        if (freelancerShare > 0) {
            (bool fSuccess, ) = payable(e.freelancer).call{value: freelancerShare}("");
            require(fSuccess, "Freelancer payout failed");
        }
        if (clientShare > 0) {
            (bool cSuccess, ) = payable(e.client).call{value: clientShare}("");
            require(cSuccess, "Client refund failed");
        }

        emit DisputeResolved(escrowId, milestoneId, freelancerShare, clientShare);
        _checkEscrowCompletion(escrowId);
    }

    /**
     * @notice Add additional ETH to sponsor freelancer gas costs for this escrow
     */
    function sponsorGasDeposit(uint256 escrowId) external payable {
        require(msg.value > 0, "Must send ETH");
        escrows[escrowId].gasSponsorPool += msg.value;
        emit GasSponsored(escrowId, msg.sender, msg.value);
    }

    /**
     * @notice Helper to get milestone count and details
     */
    function getMilestone(uint256 escrowId, uint256 milestoneId) external view returns (Milestone memory) {
        return milestones[escrowId][milestoneId];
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
            // Return remaining gas sponsor pool to client if completed
            if (e.gasSponsorPool > 0) {
                uint256 refund = e.gasSponsorPool;
                e.gasSponsorPool = 0;
                payable(e.client).transfer(refund);
            }
        }
    }

    // Fallback receive
    receive() external payable {}
}
