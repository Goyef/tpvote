export const CONTRACT_ADDRESS = import.meta.env.VITE_TOKEN || '0x0000000000000000000000000000000000000000'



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
  'event VoterRegistered(address voterAddress)',
  'event WorkflowStatusChange(uint8 previousStatus, uint8 newStatus)',
  'event Voted(address voter, uint256 candidateIndex)'
] as const
