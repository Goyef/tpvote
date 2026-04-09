import { useEffect } from 'react'
import { AdminPanel } from './components/AdminPanel'
import { ConnectWallet } from './components/ConnectWallet'
import { ResultsPanel } from './components/ResultsPanel'
import { StatusBanner } from './components/StatusBanner'
import { VoterPanel } from './components/VoterPanel'
import { useVoting } from './hooks/useVoting'
import './App.css'

function App() {
  const {
    account,
    isConnected,
    isAdmin,
    workflowLabel,
    statusMessage,
    loading,
    error,
    candidates,
    winningCandidateId,
    connectWallet,
    refreshData,
    registerVoter,
    vote,
    openVoting,
    closeVoting
  } = useVoting()

  useEffect(() => {
    if (isConnected) {
      void refreshData()
    }
  }, [isConnected, refreshData])

  return (
    <main className="app-shell">
      <header>
        <h1>TP Vote DApp</h1>
        <p>Interface modulaire React + ethers.js</p>
      </header>

      <ConnectWallet
        isConnected={isConnected}
        account={account}
        loading={loading}
        onConnect={connectWallet}
        onRefresh={refreshData}
      />

      <StatusBanner
        isConnected={isConnected}
        isAdmin={isAdmin}
        workflowLabel={workflowLabel}
        statusMessage={statusMessage}
        error={error}
      />

      <AdminPanel
        isAdmin={isAdmin}
        loading={loading}
        onRegisterVoter={registerVoter}
        onOpenVoting={openVoting}
        onCloseVoting={closeVoting}
      />

      <VoterPanel
        isConnected={isConnected}
        isAdmin={isAdmin}
        loading={loading}
        candidates={candidates}
        onVote={vote}
      />

      <ResultsPanel candidates={candidates} winningCandidateId={winningCandidateId} />
    </main>
  )
}

export default App
