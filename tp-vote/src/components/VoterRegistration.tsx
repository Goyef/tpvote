import { useState } from 'react'

type Props = {
  isAdmin: boolean
  isConnected: boolean
  loading: boolean
  error: string
  registerVoter: (address: string) => Promise<void>
}

export function VoterRegistration({
  isAdmin,
  isConnected,
  loading,
  error,
  registerVoter
}: Props) {
  const [voterAddress, setVoterAddress] = useState('')

  const handleAddVoter = async () => {
    if (!voterAddress) return
    await registerVoter(voterAddress)
    setVoterAddress('')
  }

  if (!isConnected || !isAdmin) return null

  return (
    <div style={{ 
      padding: '20px', 
      border: '2px solid #2196F3', 
      borderRadius: '8px',
      backgroundColor: '#f5f5f5',
      marginBottom: '20px'
    }}>
      <h3>👥 Ajouter un électeur</h3>
      
      <div style={{ marginBottom: '15px' }}>
        <label htmlFor="voter-address" style={{ display: 'block', marginBottom: '8px', fontWeight: 'bold' }}>
          Adresse du votant
        </label>
        <input
          id="voter-address"
          type="text"
          placeholder="0x..."
          value={voterAddress}
          onChange={(e) => setVoterAddress(e.target.value)}
          disabled={loading}
          style={{
            width: '100%',
            padding: '10px',
            fontSize: '14px',
            border: '1px solid #ddd',
            borderRadius: '4px',
            boxSizing: 'border-box',
            fontFamily: 'monospace'
          }}
        />
      </div>

      <button
        onClick={handleAddVoter}
        disabled={loading || !voterAddress}
        style={{
          width: '100%',
          padding: '12px',
          fontSize: '16px',
          fontWeight: 'bold',
          backgroundColor: loading || !voterAddress ? '#ccc' : '#4CAF50',
          color: 'white',
          border: 'none',
          borderRadius: '4px',
          cursor: loading || !voterAddress ? 'not-allowed' : 'pointer',
          transition: 'background-color 0.3s'
        }}
      >
        {loading ? '⏳ Inscription en cours...' : '➕ Inscrire'}
      </button>

      {error && (
        <p style={{
          color: '#d32f2f',
          backgroundColor: '#ffebee',
          padding: '10px',
          borderRadius: '4px',
          marginTop: '10px',
          marginBottom: '0'
        }}>
          ❌ {error}
        </p>
      )}

      <p style={{
        fontSize: '12px',
        color: '#666',
        marginTop: '10px',
        marginBottom: '0'
      }}>
        💡 L'électeur reçoit 1 NFT de vote et peut ensuite participer au scrutin
      </p>
    </div>
  )
}
