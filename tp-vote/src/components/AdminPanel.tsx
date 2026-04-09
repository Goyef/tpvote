import { useState } from 'react'

type AdminPanelProps = {
  isAdmin: boolean
  loading: boolean
  onRegisterVoter: (address: string) => Promise<void>
  onOpenVoting: () => Promise<void>
  onCloseVoting: () => Promise<void>
}

export function AdminPanel({
  isAdmin,
  loading,
  onRegisterVoter,
  onOpenVoting,
  onCloseVoting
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
        <button onClick={onOpenVoting} disabled={loading}>
          Demarrer vote
        </button>
        <button onClick={onCloseVoting} disabled={loading}>
          Fermer vote
        </button>
      </div>
    </section>
  )
}
