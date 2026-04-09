// Remplacer cette adresse par celle du contrat de vote deploie.
export const CONTRACT_ADDRESS = '0x0000000000000000000000000000000000000000'

// ABI human-readable: derivee du contrat compile (artifacts Hardhat) puis simplifiee.
export const CONTRACT_ABI = [
  'function owner() view returns (address)',
  'function getWorkflowStatus() view returns (uint8)',
  'function addVoter(address voterAddress)',
  'function openVotingSession()',
  'function closeVotingSession()',
  'function setVote(uint256 candidateIndex)',
  'function getVoter(address voterAddress) view returns (bool isRegistered, bool hasVoted, uint256 votedCandidateIndex)',
  'function isVoterAuthorized(address voterAddress) view returns (bool)',
  'function candidateCount() view returns (uint256)',
  'function getCandidate(uint256 candidateIndex) view returns (string name, uint256 voteCount)',
  'function getCandidates() view returns ((string name, uint256 voteCount)[])',
  'function getWinningCandidate() view returns (uint256 candidateIndex, string name, uint256 voteCount)',
  'event WorkflowStatusChange(uint8 previousStatus, uint8 newStatus)',
  'event Voted(address voter, uint256 candidateIndex)'
]
