type ConnectWalletProps = {
  isConnected: boolean
  account: string
  loading: boolean
  onConnect: () => Promise<void>
  onRefresh: () => Promise<void>
}

export function ConnectWallet({ isConnected, account, loading, onConnect, onRefresh }: ConnectWalletProps) {
  const shortAccount = account ? `${account.slice(0, 6)}...${account.slice(-4)}` : ''

  return (
    <section className="card">
      <h2>Connexion Wallet</h2>
      <p>Connectez MetaMask pour interagir avec le contrat de vote.</p>
      <div className="actions">
        {!isConnected ? (
          <button onClick={onConnect} disabled={loading}>
            {loading ? 'Connexion...' : 'Connecter le wallet'}
          </button>
        ) : (
          <>
            <span className="badge">Connecte: {shortAccount}</span>
            <button onClick={onRefresh} disabled={loading}>
              Rafraichir les donnees
            </button>
          </>
        )}
      </div>
    </section>
  )
}
