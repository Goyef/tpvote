// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

contract Voting {
    struct Voter {
        bool isRegistered;
        bool hasVoted;
        uint256 votedProposalId;
    }

    struct Proposal {
        string description;
        uint256 voteCount;
    }

    enum WorkflowStatus {
        RegisteringVoters,
        ProposalsRegistrationStarted,
        ProposalsRegistrationEnded,
        VotingSessionStarted,
        VotingSessionEnded,
        VotesTallied
    }

    address public owner;
    WorkflowStatus private workflowStatus;
    uint256 public winningProposalID;

    mapping(address => Voter) private voters;
    Proposal[] private proposals;

    event VoterRegistered(address voterAddress);
    event WorkflowStatusChange(uint8 previousStatus, uint8 newStatus);
    event ProposalRegistered(uint256 proposalId);
    event Voted(address voter, uint256 proposalId);
    event OwnershipTransferred(address indexed previousOwner, address indexed newOwner);

    constructor() {
        owner = msg.sender;
        workflowStatus = WorkflowStatus.RegisteringVoters;
        emit OwnershipTransferred(address(0), owner);
    }

    modifier onlyOwner() {
        require(msg.sender == owner, 'Ownable: caller is not the owner');
        _;
    }

    modifier onlyVoter() {
        require(voters[msg.sender].isRegistered, 'Not registered');
        _;
    }

    function transferOwnership(address newOwner) external onlyOwner {
        require(newOwner != address(0), 'Ownable: new owner is the zero address');
        address previousOwner = owner;
        owner = newOwner;
        emit OwnershipTransferred(previousOwner, newOwner);
    }

    function getWorkflowStatus() external view returns (uint8) {
        return uint8(workflowStatus);
    }

    function addVoter(address voterAddress) external onlyOwner {
        require(workflowStatus == WorkflowStatus.RegisteringVoters, 'Voters registration is not open');
        require(voterAddress != address(0), 'Invalid address');
        require(!voters[voterAddress].isRegistered, 'Already registered');

        voters[voterAddress] = Voter({isRegistered: true, hasVoted: false, votedProposalId: 0});
        emit VoterRegistered(voterAddress);
    }

    function startProposalsRegistering() external onlyOwner {
        require(workflowStatus == WorkflowStatus.RegisteringVoters, 'Bad workflow step');
        _setWorkflowStatus(WorkflowStatus.ProposalsRegistrationStarted);
    }

    function endProposalsRegistering() external onlyOwner {
        require(workflowStatus == WorkflowStatus.ProposalsRegistrationStarted, 'Bad workflow step');
        _setWorkflowStatus(WorkflowStatus.ProposalsRegistrationEnded);
    }

    function startVotingSession() external onlyOwner {
        require(workflowStatus == WorkflowStatus.ProposalsRegistrationEnded, 'Bad workflow step');
        _setWorkflowStatus(WorkflowStatus.VotingSessionStarted);
    }

    function endVotingSession() external onlyOwner {
        require(workflowStatus == WorkflowStatus.VotingSessionStarted, 'Bad workflow step');
        _setWorkflowStatus(WorkflowStatus.VotingSessionEnded);
    }

    function tallyVotes() external onlyOwner {
        require(workflowStatus == WorkflowStatus.VotingSessionEnded, 'Bad workflow step');

        uint256 highestVotes = 0;
        uint256 winnerId = 0;

        for (uint256 i = 0; i < proposals.length; i++) {
            if (proposals[i].voteCount > highestVotes) {
                highestVotes = proposals[i].voteCount;
                winnerId = i;
            }
        }

        winningProposalID = winnerId;
        _setWorkflowStatus(WorkflowStatus.VotesTallied);
    }

    function addProposal(string calldata description) external onlyVoter {
        require(workflowStatus == WorkflowStatus.ProposalsRegistrationStarted, 'Proposals are not open');
        require(bytes(description).length > 0, 'Empty proposal');

        proposals.push(Proposal({description: description, voteCount: 0}));
        emit ProposalRegistered(proposals.length - 1);
    }

    function setVote(uint256 proposalId) external onlyVoter {
        require(workflowStatus == WorkflowStatus.VotingSessionStarted, 'Voting session is not open');
        require(!voters[msg.sender].hasVoted, 'Already voted');
        require(proposalId < proposals.length, 'Invalid proposal id');

        voters[msg.sender].hasVoted = true;
        voters[msg.sender].votedProposalId = proposalId;
        proposals[proposalId].voteCount += 1;

        emit Voted(msg.sender, proposalId);
    }

    function getVoter(address voterAddress)
        external
        view
        onlyVoter
        returns (bool isRegistered, bool hasVoted, uint256 votedProposalId)
    {
        Voter memory voter = voters[voterAddress];
        return (voter.isRegistered, voter.hasVoted, voter.votedProposalId);
    }

    function getOneProposal(uint256 proposalId)
        external
        view
        onlyVoter
        returns (string memory description, uint256 voteCount)
    {
        require(proposalId < proposals.length, 'Invalid proposal id');
        Proposal memory proposal = proposals[proposalId];
        return (proposal.description, proposal.voteCount);
    }

    function proposalCount() external view returns (uint256) {
        return proposals.length;
    }

    function _setWorkflowStatus(WorkflowStatus newStatus) private {
        emit WorkflowStatusChange(uint8(workflowStatus), uint8(newStatus));
        workflowStatus = newStatus;
    }
}
