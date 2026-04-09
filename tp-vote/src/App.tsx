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
    proposals,
    winningProposalId,
    connectWallet,
    refreshData,
    registerVoter,
    addProposal,
    vote,
    startProposals,
    endProposals,
    startVoting,
    endVoting,
    tallyVotes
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
        onStartProposals={startProposals}
        onEndProposals={endProposals}
        onStartVoting={startVoting}
        onEndVoting={endVoting}
        onTallyVotes={tallyVotes}
      />

      <VoterPanel
        isConnected={isConnected}
        isAdmin={isAdmin}
        loading={loading}
        proposals={proposals}
        onAddProposal={addProposal}
        onVote={vote}
      />

      <ResultsPanel proposals={proposals} winningProposalId={winningProposalId} />
    </main>
  )
}

export default App
