type Proposal = {
  id: number
  description: string
  voteCount: number
}

type ResultsPanelProps = {
  proposals: Proposal[]
  winningProposalId: number | null
}

export function ResultsPanel({ proposals, winningProposalId }: ResultsPanelProps) {
  return (
    <section className="card">
      <h2>Resultats</h2>
      {!proposals.length ? (
        <p>Aucune proposition disponible pour le moment.</p>
      ) : (
        <ul className="results-list">
          {proposals.map((proposal) => {
            const isWinner = winningProposalId !== null && proposal.id === winningProposalId
            return (
              <li key={proposal.id} className={isWinner ? 'winner' : ''}>
                <span>
                  #{proposal.id} - {proposal.description}
                </span>
                <strong>{proposal.voteCount} vote(s)</strong>
              </li>
            )
          })}
        </ul>
      )}
    </section>
  )
}
