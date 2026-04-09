// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC721/ERC721.sol";
import "@openzeppelin/contracts/token/ERC721/utils/ERC721Holder.sol";

contract Voting is ERC721, ERC721Holder {
    struct Voter {
        bool isRegistered;
        bool hasVoted;
        uint256 votedCandidateIndex;
    }

    struct Candidate {
        string name;
        uint256 voteCount;
    }

    enum WorkflowStatus {
        RegisteringVoters,
        VotingSessionStarted,
        VotingSessionEnded
    }

    address public owner;
    WorkflowStatus private workflowStatus;

    mapping(address => Voter) private voters;
    // One ERC721 voting token per registered voter
    mapping(address => uint256) private voterTokenId; // 0 means no token assigned
    uint256 private nextTokenId;

    Candidate[] private candidates;

    event VoterRegistered(address voterAddress);
    event WorkflowStatusChange(uint8 previousStatus, uint8 newStatus);
    event Voted(address voter, uint256 candidateIndex);
    event OwnershipTransferred(address indexed previousOwner, address indexed newOwner);

    constructor(string[] memory candidateNames) ERC721("VotingToken", "VOTE") {
        require(candidateNames.length > 0, 'At least one candidate is required');

        owner = msg.sender;
        workflowStatus = WorkflowStatus.RegisteringVoters;
        emit OwnershipTransferred(address(0), owner);

        for (uint256 i = 0; i < candidateNames.length; i += 1) {
            require(bytes(candidateNames[i]).length > 0, 'Candidate name cannot be empty');
            candidates.push(Candidate({name: candidateNames[i], voteCount: 0}));
        }
    }

    modifier onlyOwner() {
        require(msg.sender == owner, 'Ownable: caller is not the owner');
        _;
    }

    modifier onlyVoter() {
        require(voters[msg.sender].isRegistered, 'Not registered');
        _;
    }

    modifier votingIsOpen() {
        require(workflowStatus == WorkflowStatus.VotingSessionStarted, 'Voting session is not open');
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
        require(workflowStatus == WorkflowStatus.RegisteringVoters, 'Voter registration is not open');
        require(voterAddress != address(0), 'Invalid address');
        require(!voters[voterAddress].isRegistered, 'Already registered');

        // Register voter and mint exactly one voting NFT
        voters[voterAddress] = Voter({isRegistered: true, hasVoted: false, votedCandidateIndex: 0});

        uint256 tokenId = ++nextTokenId;
        voterTokenId[voterAddress] = tokenId;
        _safeMint(voterAddress, tokenId);
        emit VoterRegistered(voterAddress);
    }

    function openVotingSession() external onlyOwner {
        require(workflowStatus == WorkflowStatus.RegisteringVoters, 'Bad workflow step');
        _setWorkflowStatus(WorkflowStatus.VotingSessionStarted);
    }

    function closeVotingSession() external onlyOwner {
        require(workflowStatus == WorkflowStatus.VotingSessionStarted, 'Bad workflow step');
        _setWorkflowStatus(WorkflowStatus.VotingSessionEnded);
    }

    function setVote(uint256 candidateIndex) external onlyVoter votingIsOpen {
        require(!voters[msg.sender].hasVoted, 'Already voted');
        require(candidateIndex < candidates.length, 'Invalid candidate index');

        uint256 tokenId = voterTokenId[msg.sender];
        require(tokenId != 0, 'No voting token');
        require(ownerOf(tokenId) == msg.sender, 'Voting token not owned');

        // Consume the voting token by transferring it to the contract itself
        _safeTransfer(msg.sender, address(this), tokenId, "");

        voters[msg.sender].hasVoted = true;
        voters[msg.sender].votedCandidateIndex = candidateIndex;
        candidates[candidateIndex].voteCount += 1;

        emit Voted(msg.sender, candidateIndex);
    }

    function isVoterAuthorized(address voterAddress) external view returns (bool) {
        return voters[voterAddress].isRegistered;
    }

    function getVoterTokenId(address voterAddress) external view returns (uint256) {
        return voterTokenId[voterAddress];
    }

    function getVoter(address voterAddress)
        external
        view
        returns (bool isRegistered, bool hasVoted, uint256 votedCandidateIndex)
    {
        Voter memory voter = voters[voterAddress];
        return (voter.isRegistered, voter.hasVoted, voter.votedCandidateIndex);
    }

    function candidateCount() external view returns (uint256) {
        return candidates.length;
    }

    function getCandidate(uint256 candidateIndex)
        external
        view
        returns (string memory name, uint256 voteCount)
    {
        require(candidateIndex < candidates.length, 'Invalid candidate index');
        Candidate memory candidate = candidates[candidateIndex];
        return (candidate.name, candidate.voteCount);
    }

    function getCandidates() external view returns (Candidate[] memory) {
        return candidates;
    }

    function getWinningCandidate()
        external
        view
        returns (uint256 candidateIndex, string memory name, uint256 voteCount)
    {
        require(candidates.length > 0, 'No candidates');

        uint256 winnerIndex = 0;
        uint256 highestVotes = candidates[0].voteCount;

        for (uint256 i = 1; i < candidates.length; i += 1) {
            if (candidates[i].voteCount > highestVotes) {
                highestVotes = candidates[i].voteCount;
                winnerIndex = i;
            }
        }

        Candidate memory winner = candidates[winnerIndex];
        return (winnerIndex, winner.name, winner.voteCount);
    }

    function _setWorkflowStatus(WorkflowStatus newStatus) private {
        emit WorkflowStatusChange(uint8(workflowStatus), uint8(newStatus));
        workflowStatus = newStatus;
    }
}
