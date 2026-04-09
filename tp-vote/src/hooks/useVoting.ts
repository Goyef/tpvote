import { useCallback, useMemo, useState } from 'react'
import { BrowserProvider, Contract } from 'ethers'
import { CONTRACT_ABI, CONTRACT_ADDRESS } from '../constants/contract'

type Proposal = {
  id: number
  description: string
  voteCount: number
}

type EthereumProvider = {
  request: (args: { method: string; params?: unknown[] }) => Promise<unknown>
}

const WORKFLOW_LABELS = [
  'Registering Voters',
  'Proposals Registration Started',
  'Proposals Registration Ended',
  'Voting Session Started',
  'Voting Session Ended',
  'Votes Tallied'
]

export function useVoting() {
  const [account, setAccount] = useState<string>('')
  const [isConnected, setIsConnected] = useState(false)
  const [isAdmin, setIsAdmin] = useState(false)
  const [workflowStatus, setWorkflowStatus] = useState<number>(0)
  const [statusMessage, setStatusMessage] = useState('Connectez votre wallet pour commencer.')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string>('')
  const [proposals, setProposals] = useState<Proposal[]>([])
  const [winningProposalId, setWinningProposalId] = useState<number | null>(null)

  const getEthereum = useCallback((): EthereumProvider | null => {
    const maybeEthereum = (window as Window & { ethereum?: EthereumProvider }).ethereum
    return maybeEthereum ?? null
  }, [])

  const getContract = useCallback(async () => {
    const ethereum = getEthereum()
    if (!ethereum) {
      throw new Error('MetaMask est requis pour utiliser cette application.')
    }

    if (CONTRACT_ADDRESS === '0x0000000000000000000000000000000000000000') {
      throw new Error('Mettez a jour CONTRACT_ADDRESS dans src/constants/contract.ts.')
    }

    const provider = new BrowserProvider(ethereum as never)
    const signer = await provider.getSigner()
    const contract = new Contract(CONTRACT_ADDRESS, CONTRACT_ABI, signer)

    return { signer, contract }
  }, [getEthereum])

  const refreshData = useCallback(async () => {
    if (!isConnected) return

    try {
      const { signer, contract } = await getContract()
      const signerAddress = await signer.getAddress()
      const owner = await contract.owner()
      const status = await contract.getWorkflowStatus()
      setIsAdmin(String(owner).toLowerCase() === signerAddress.toLowerCase())
      setWorkflowStatus(Number(status))

      const events = await contract.queryFilter(contract.filters.ProposalRegistered())
      const count = events.length
      const nextProposals: Proposal[] = []

      for (let i = 0; i < count; i += 1) {
        const p = await contract.getOneProposal(i)
        nextProposals.push({
          id: i,
          description: String(p.description),
          voteCount: Number(p.voteCount)
        })
      }

      setProposals(nextProposals)

      try {
        const winner = await contract.winningProposalID()
        setWinningProposalId(Number(winner))
      } catch {
        setWinningProposalId(null)
      }

      setStatusMessage('Donnees du contrat synchronisees.')
      setError('')
    } catch (refreshError) {
      setError(refreshError instanceof Error ? refreshError.message : 'Erreur inconnue.')
    }
  }, [getContract, isConnected])

  const connectWallet = useCallback(async () => {
    setLoading(true)
    setError('')

    try {
      const ethereum = getEthereum()
      if (!ethereum) {
        throw new Error('MetaMask est introuvable. Installez son extension navigateur.')
      }

      const accounts = (await ethereum.request({ method: 'eth_requestAccounts' })) as string[]
      if (!accounts.length) {
        throw new Error('Aucun compte n a ete autorise.')
      }

      setAccount(accounts[0])
      setIsConnected(true)
      setStatusMessage('Wallet connecte. Synchronisation en cours...')
    } catch (connectError) {
      setError(connectError instanceof Error ? connectError.message : 'Connexion impossible.')
      setIsConnected(false)
    } finally {
      setLoading(false)
    }
  }, [getEthereum])

  const sendTx = useCallback(
    async (action: (contract: Contract) => Promise<unknown>, successMessage: string) => {
      setLoading(true)
      setError('')

      try {
        const { contract } = await getContract()
        const tx = await action(contract)
        await (tx as { wait: () => Promise<unknown> }).wait()
        setStatusMessage(successMessage)
        await refreshData()
      } catch (txError) {
        setError(txError instanceof Error ? txError.message : 'Transaction echouee.')
      } finally {
        setLoading(false)
      }
    },
    [getContract, refreshData]
  )

  const registerVoter = useCallback(
    async (voterAddress: string) => {
      await sendTx((contract) => contract.addVoter(voterAddress), 'Electeur enregistre.')
    },
    [sendTx]
  )

  const addProposal = useCallback(
    async (description: string) => {
      await sendTx((contract) => contract.addProposal(description), 'Proposition ajoutee.')
    },
    [sendTx]
  )

  const vote = useCallback(
    async (proposalId: number) => {
      await sendTx((contract) => contract.setVote(proposalId), 'Vote enregistre.')
    },
    [sendTx]
  )

  const startProposals = useCallback(async () => {
    await sendTx((contract) => contract.startProposalsRegistering(), 'Ouverture des propositions.')
  }, [sendTx])

  const endProposals = useCallback(async () => {
    await sendTx((contract) => contract.endProposalsRegistering(), 'Fermeture des propositions.')
  }, [sendTx])

  const startVoting = useCallback(async () => {
    await sendTx((contract) => contract.startVotingSession(), 'Session de vote demarree.')
  }, [sendTx])

  const endVoting = useCallback(async () => {
    await sendTx((contract) => contract.endVotingSession(), 'Session de vote terminee.')
  }, [sendTx])

  const tallyVotes = useCallback(async () => {
    await sendTx((contract) => contract.tallyVotes(), 'Depouillement termine.')
  }, [sendTx])

  const workflowLabel = useMemo(() => {
    return WORKFLOW_LABELS[workflowStatus] ?? `Statut inconnu (${workflowStatus})`
  }, [workflowStatus])

  return {
    account,
    isConnected,
    isAdmin,
    workflowStatus,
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
  }
}
