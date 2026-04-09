import { useMemo, useState } from 'react'

type Candidate = {
  id: number
  name: string
  voteCount: number
}

type VoterPanelProps = {
  isConnected: boolean
  isAdmin: boolean
  loading: boolean
  candidates: Candidate[]
  onVote: (candidateIndex: number) => Promise<void>
}

export function VoterPanel({
  isConnected,
  isAdmin,
  loading,
  candidates,
  onVote
}: VoterPanelProps) {
  const [selectedCandidate, setSelectedCandidate] = useState<number>(0)

  const canVote = useMemo(() => candidates.length > 0, [candidates.length])

  const handleVote = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    await onVote(selectedCandidate)
  }

  if (!isConnected || isAdmin) return null

  return (
    <section className="card">
      <h2>Voter Panel</h2>

      <form onSubmit={handleVote} className="inline-form">
        <select
          value={selectedCandidate}
          onChange={(event) => setSelectedCandidate(Number(event.target.value))}
          aria-label="Choisir un candidat"
          disabled={!canVote || loading}
        >
          {candidates.map((candidate) => (
            <option key={candidate.id} value={candidate.id}>
              #{candidate.id} - {candidate.name}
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
