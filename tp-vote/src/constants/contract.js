// Remplacer cette adresse par celle du contrat de vote deploie.
export const CONTRACT_ADDRESS = '0x0000000000000000000000000000000000000000'

// ABI human-readable: derivee du contrat compile (artifacts Hardhat) puis simplifiee.
export const CONTRACT_ABI = [
  'function owner() view returns (address)',
  'function getWorkflowStatus() view returns (uint8)',
  'function addVoter(address voterAddress)',
  'function addProposal(string description)',
  'function setVote(uint256 proposalId)',
  'function startProposalsRegistering()',
  'function endProposalsRegistering()',
  'function startVotingSession()',
  'function endVotingSession()',
  'function tallyVotes()',
  'function getVoter(address voterAddress) view returns (bool isRegistered, bool hasVoted, uint256 votedProposalId)',
  'function getOneProposal(uint256 proposalId) view returns (string description, uint256 voteCount)',
  'function winningProposalID() view returns (uint256)',
  'event WorkflowStatusChange(uint8 previousStatus, uint8 newStatus)',
  'event ProposalRegistered(uint256 proposalId)',
  'event Voted(address voter, uint256 proposalId)'
]
