// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import '@openzeppelin/contracts/token/ERC721/ERC721.sol';
import '@openzeppelin/contracts/token/ERC721/extensions/ERC721Burnable.sol';
import '@openzeppelin/contracts/access/Ownable.sol';

contract VotingNFT is ERC721, ERC721Burnable, Ownable {
  struct Candidate {
    string name;
    uint256 voteCount;
  }

  enum WorkflowStatus {
    RegisteringVoters,
    VotingSessionStarted,
    VotingSessionEnded
  }

  WorkflowStatus private workflowStatus;
  Candidate[] private candidates;
  uint256 private tokenIdCounter;

  mapping(address => bool) private hasVoted;
  mapping(address => uint256) private voterTokenId;

  event VoterRegistered(address indexed voterAddress, uint256 tokenId);
  event WorkflowStatusChange(uint8 previousStatus, uint8 newStatus);
  event Voted(address indexed voter, uint256 indexed tokenId, uint256 candidateIndex);

  constructor(string[] memory candidateNames)
    ERC721('VotingToken', 'VOTE')
    Ownable(msg.sender)
  {
    require(candidateNames.length > 0, 'At least one candidate is required');

    workflowStatus = WorkflowStatus.RegisteringVoters;
    tokenIdCounter = 0;

    for (uint256 i = 0; i < candidateNames.length; i += 1) {
      require(bytes(candidateNames[i]).length > 0, 'Candidate name cannot be empty');
      candidates.push(Candidate({name: candidateNames[i], voteCount: 0}));
    }
  }

  modifier votingIsOpen() {
    require(workflowStatus == WorkflowStatus.VotingSessionStarted, 'Voting session is not open');
    _;
  }

  function getWorkflowStatus() external view returns (uint8) {
    return uint8(workflowStatus);
  }

  function addVoter(address voterAddress) external onlyOwner {
    require(workflowStatus == WorkflowStatus.RegisteringVoters, 'Voter registration is not open');
    require(voterAddress != address(0), 'Invalid address');
    require(balanceOf(voterAddress) == 0, 'Voter already has a token');

    uint256 tokenId = tokenIdCounter;
    tokenIdCounter += 1;

    voterTokenId[voterAddress] = tokenId;
    _mint(voterAddress, tokenId);

    emit VoterRegistered(voterAddress, tokenId);
  }

  function openVotingSession() external onlyOwner {
    require(workflowStatus == WorkflowStatus.RegisteringVoters, 'Bad workflow step');
    _setWorkflowStatus(WorkflowStatus.VotingSessionStarted);
  }

  function closeVotingSession() external onlyOwner {
    require(workflowStatus == WorkflowStatus.VotingSessionStarted, 'Bad workflow step');
    _setWorkflowStatus(WorkflowStatus.VotingSessionEnded);
  }

  function vote(uint256 tokenId, uint256 candidateIndex) external votingIsOpen {
    require(ownerOf(tokenId) == msg.sender, 'You do not own this token');
    require(!hasVoted[msg.sender], 'You have already voted');
    require(candidateIndex < candidates.length, 'Invalid candidate index');

    hasVoted[msg.sender] = true;
    candidates[candidateIndex].voteCount += 1;

    // Burn the token after voting
    _burn(tokenId);

    emit Voted(msg.sender, tokenId, candidateIndex);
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

  function hasVoterVoted(address voterAddress) external view returns (bool) {
    return hasVoted[voterAddress];
  }

  function getVoterTokenId(address voterAddress) external view returns (uint256) {
    require(balanceOf(voterAddress) > 0, 'Voter has no token');
    return voterTokenId[voterAddress];
  }

  function _setWorkflowStatus(WorkflowStatus newStatus) private {
    emit WorkflowStatusChange(uint8(workflowStatus), uint8(newStatus));
    workflowStatus = newStatus;
  }

  function supportsInterface(bytes4 interfaceId)
    public
    view
    override(ERC721)
    returns (bool)
  {
    return super.supportsInterface(interfaceId);
  }
}
