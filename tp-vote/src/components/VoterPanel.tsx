import { useMemo, useState } from 'react'

type Proposal = {
  id: number
  description: string
  voteCount: number
}

type VoterPanelProps = {
  isConnected: boolean
  isAdmin: boolean
  loading: boolean
  proposals: Proposal[]
  onAddProposal: (description: string) => Promise<void>
  onVote: (proposalId: number) => Promise<void>
}

export function VoterPanel({
  isConnected,
  isAdmin,
  loading,
  proposals,
  onAddProposal,
  onVote
}: VoterPanelProps) {
  const [proposalText, setProposalText] = useState('')
  const [selectedProposal, setSelectedProposal] = useState<number>(0)

  const canVote = useMemo(() => proposals.length > 0, [proposals.length])

  const handleAddProposal = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!proposalText.trim()) return
    await onAddProposal(proposalText.trim())
    setProposalText('')
  }

  const handleVote = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    await onVote(selectedProposal)
  }

  if (!isConnected || isAdmin) return null

  return (
    <section className="card">
      <h2>Voter Panel</h2>

      <form onSubmit={handleAddProposal} className="inline-form">
        <input
          value={proposalText}
          onChange={(event) => setProposalText(event.target.value)}
          placeholder="Votre proposition"
          aria-label="Votre proposition"
        />
        <button type="submit" disabled={loading}>
          Ajouter
        </button>
      </form>

      <form onSubmit={handleVote} className="inline-form">
        <select
          value={selectedProposal}
          onChange={(event) => setSelectedProposal(Number(event.target.value))}
          aria-label="Choisir une proposition"
          disabled={!canVote || loading}
        >
          {proposals.map((proposal) => (
            <option key={proposal.id} value={proposal.id}>
              #{proposal.id} - {proposal.description}
            </option>
          ))}
        </select>
        <button type="submit" disabled={!canVote || loading}>
          Voter
        </button>
      </form>
    </section>
  )
}
