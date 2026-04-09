type Candidate = {
  id: number
  name: string
  voteCount: number
}

type ResultsPanelProps = {
  candidates: Candidate[]
  winningCandidateId: number | null
}

export function ResultsPanel({ candidates, winningCandidateId }: ResultsPanelProps) {
  return (
    <section className="card">
      <h2>Resultats</h2>
      {!candidates.length ? (
        <p>Aucun candidat disponible pour le moment.</p>
      ) : (
        <ul className="results-list">
          {candidates.map((candidate) => {
            const isWinner = winningCandidateId !== null && candidate.id === winningCandidateId
            return (
              <li key={candidate.id} className={isWinner ? 'winner' : ''}>
                <span>
                  #{candidate.id} - {candidate.name}
                </span>
                <strong>{candidate.voteCount} vote(s)</strong>
              </li>
            )
          })}
        </ul>
      )}
    </section>
  )
}
