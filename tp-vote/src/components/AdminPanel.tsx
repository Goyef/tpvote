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
  const [error, setError] = useState('')

  const handleRegister = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError('')
    
    if (!voterAddress.trim()) {
      setError('Veuillez entrer une adresse')
      return
    }

    if (!/^0x[a-fA-F0-9]{40}$/.test(voterAddress.trim())) {
      setError('Adresse Ethereum invalide')
      return
    }

    try {
      await onRegisterVoter(voterAddress.trim())
      setVoterAddress('')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur lors de l\'enregistrement')
    }
  }

  if (!isAdmin) return null

  return (
    <section className="card" style={{ borderColor: '#ff9800' }}>
      <h2>👑 Panel Administrateur</h2>

      {/* Section 1: Inscription des électeurs */}
      <div style={{ marginBottom: '30px' }}>
        <h3 style={{ fontSize: '16px', color: '#333', marginBottom: '12px' }}>
          📋 Ajouter des électeurs
        </h3>
        
        <form onSubmit={handleRegister} style={{ display: 'flex', gap: '8px', marginBottom: '12px' }}>
          <input
            value={voterAddress}
            onChange={(event) => {
              setVoterAddress(event.target.value)
              setError('')
            }}
            placeholder="0x..."
            disabled={loading}
            style={{
              flex: 1,
              padding: '10px',
              fontSize: '14px',
              border: error ? '2px solid #d32f2f' : '1px solid #ddd',
              borderRadius: '4px',
              fontFamily: 'monospace',
              boxSizing: 'border-box'
            }}
            aria-label="Adresse de l electeur"
          />
          <button 
            type="submit" 
            disabled={loading || !voterAddress}
            style={{
              padding: '10px 20px',
              backgroundColor: loading || !voterAddress ? '#ccc' : '#4CAF50',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              cursor: loading || !voterAddress ? 'not-allowed' : 'pointer',
              fontWeight: 'bold'
            }}
          >
            {loading ? '⏳' : '➕'} {loading ? 'En cours' : 'Ajouter'}
          </button>
        </form>

        {error && (
          <p style={{
            color: '#d32f2f',
            backgroundColor: '#ffebee',
            padding: '8px 12px',
            borderRadius: '4px',
            margin: '0 0 12px 0',
            fontSize: '14px'
          }}>
            ❌ {error}
          </p>
        )}

        <p style={{ fontSize: '12px', color: '#666', margin: '0' }}>
          💡 Chaque électeur reçoit 1 NFT de vote et peut ensuite voter
        </p>
      </div>

      {/* Section 2: Gestion du vote */}
      <div>
        <h3 style={{ fontSize: '16px', color: '#333', marginBottom: '12px' }}>
          🗳️ Gestion du scrutin
        </h3>
        
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
          <button 
            onClick={onOpenVoting} 
            disabled={loading}
            style={{
              padding: '12px',
              backgroundColor: loading ? '#ccc' : '#2196F3',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              cursor: loading ? 'not-allowed' : 'pointer',
              fontWeight: 'bold',
              fontSize: '14px'
            }}
          >
            {loading ? '⏳' : '▶️'} Démarrer le vote
          </button>
          
          <button 
            onClick={onCloseVoting} 
            disabled={loading}
            style={{
              padding: '12px',
              backgroundColor: loading ? '#ccc' : '#f44336',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              cursor: loading ? 'not-allowed' : 'pointer',
              fontWeight: 'bold',
              fontSize: '14px'
            }}
          >
            {loading ? '⏳' : '⏹️'} Terminer le vote
          </button>
        </div>
      </div>
    </section>
  )
}
