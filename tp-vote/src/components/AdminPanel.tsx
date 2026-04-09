import { useState } from 'react'

type AdminPanelProps = {
  isAdmin: boolean
  loading: boolean
  onRegisterVoter: (address: string) => Promise<void>
  onStartProposals: () => Promise<void>
  onEndProposals: () => Promise<void>
  onStartVoting: () => Promise<void>
  onEndVoting: () => Promise<void>
  onTallyVotes: () => Promise<void>
}

export function AdminPanel({
  isAdmin,
  loading,
  onRegisterVoter,
  onStartProposals,
  onEndProposals,
  onStartVoting,
  onEndVoting,
  onTallyVotes
}: AdminPanelProps) {
  const [voterAddress, setVoterAddress] = useState('')

  const handleRegister = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!voterAddress.trim()) return
    await onRegisterVoter(voterAddress.trim())
    setVoterAddress('')
  }

  if (!isAdmin) return null

  return (
    <section className="card">
      <h2>Admin Panel</h2>

      <form onSubmit={handleRegister} className="inline-form">
        <input
          value={voterAddress}
          onChange={(event) => setVoterAddress(event.target.value)}
          placeholder="Adresse de l electeur"
          aria-label="Adresse de l electeur"
        />
        <button type="submit" disabled={loading}>
          Enregistrer
        </button>
      </form>

      <div className="actions grid">
        <button onClick={onStartProposals} disabled={loading}>
          Demarrer propositions
        </button>
        <button onClick={onEndProposals} disabled={loading}>
          Clore propositions
        </button>
        <button onClick={onStartVoting} disabled={loading}>
          Demarrer vote
        </button>
        <button onClick={onEndVoting} disabled={loading}>
          Clore vote
        </button>
        <button onClick={onTallyVotes} disabled={loading}>
          Depouiller
        </button>
      </div>
    </section>
  )
}
