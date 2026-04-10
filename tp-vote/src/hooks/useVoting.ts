import { useCallback, useMemo, useState } from 'react'
import { ethers } from 'ethers'
import { CONTRACT_ABI, CONTRACT_ADDRESS } from '../constants/contract'

type Candidate = {
  id: number
  name: string
  voteCount: number
}

type EthereumProvider = {
  request: (args: { method: string; params?: unknown[] }) => Promise<unknown>
}

declare global {
  interface Window {
    ethereum?: EthereumProvider
  }
}

const WORKFLOW_LABELS = [
  'Registering Voters',
  'Voting Session Started',
  'Voting Session Ended'
]

export function useVoting() {
  const [account, setAccount] = useState<string>('')
  const [isConnected, setIsConnected] = useState(false)
  const [isAdmin, setIsAdmin] = useState(false)
  const [workflowStatus, setWorkflowStatus] = useState<number>(0)
  const [statusMessage, setStatusMessage] = useState('Connectez votre wallet pour commencer.')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string>('')
  const [candidates, setCandidates] = useState<Candidate[]>([])
  const [winningCandidateId, setWinningCandidateId] = useState<number | null>(null)

  const getEthereum = useCallback((): EthereumProvider | null => {
    return window.ethereum ?? null
  }, [])

  const getProvider = useCallback(() => {
    const ethereum = getEthereum()
    if (!ethereum) {
      throw new Error('MetaMask est requis pour utiliser cette application.')
    }

    return new ethers.BrowserProvider(ethereum)
  }, [getEthereum])

  const getContract = useCallback(async () => {
    if (CONTRACT_ADDRESS === '0x0000000000000000000000000000000000000000') {
      throw new Error('Mettez a jour CONTRACT_ADDRESS dans src/constants/contract.ts.')
    }

    const provider = getProvider()
    await provider.send('eth_requestAccounts', [])
    const signer = await provider.getSigner()
    const contract = new ethers.Contract(CONTRACT_ADDRESS, CONTRACT_ABI, signer)

    return { signer, contract }
  }, [getProvider])

  const loadContractState = useCallback(async () => {
    const { signer, contract } = await getContract()
    const signerAddress = await signer.getAddress()
    const owner = await contract.owner()
    const status = await contract.getWorkflowStatus()
    setIsAdmin(String(owner).toLowerCase() === signerAddress.toLowerCase())
    setWorkflowStatus(Number(status))

    const count = Number(await contract.candidateCount())
    const nextCandidates: Candidate[] = []

    for (let index = 0; index < count; index += 1) {
      const candidate = await contract.getCandidate(index)
      nextCandidates.push({
        id: index,
        name: String(candidate.name),
        voteCount: Number(candidate.voteCount)
      })
    }

    setCandidates(nextCandidates)

    try {
      const winner = await contract.getWinningCandidate()
      setWinningCandidateId(Number(winner.candidateIndex))
    } catch {
      setWinningCandidateId(null)
    }

    setStatusMessage('Donnees du contrat synchronisees.')
    setError('')
  }, [getContract])

  const refreshData = useCallback(async () => {
    if (!isConnected) return

    try {
      await loadContractState()
    } catch (refreshError) {
      setError(refreshError instanceof Error ? refreshError.message : 'Erreur inconnue.')
    }
  }, [isConnected, loadContractState])

  const connectWallet = useCallback(async () => {
    setLoading(true)
    setError('')

    try {
      // 1. Vérifier que MetaMask est installé
      if (!window.ethereum) {
        throw new Error("MetaMask non détecté. Installez l'extension.")
      }

      // 2. Demander l'accès aux comptes (popup MetaMask)
      await window.ethereum.request({ 
        method: 'eth_requestAccounts' 
      })

      // 3. Créer le provider ethers.js
      const provider = new ethers.BrowserProvider(window.ethereum)

      // 4. Récupérer le signer (compte connecté)
      const signer = await provider.getSigner()

      // 5. Obtenir l'adresse
      const signerAddress = await signer.getAddress()

      setAccount(signerAddress)
      setIsConnected(true)

      if (CONTRACT_ADDRESS === '0x0000000000000000000000000000000000000000') {
        setStatusMessage('Wallet connecte. Configurez CONTRACT_ADDRESS pour charger le contrat.')
        return
      }

      setStatusMessage('Wallet connecte. Synchronisation en cours...')
      await loadContractState()
    } catch (connectError) {
      console.log('Erreur de connexion:', connectError)
      setError(connectError instanceof Error ? connectError.message : 'Connexion impossible.')
      setIsConnected(false)
      setAccount('')
    } finally {
      setLoading(false)
    }
  }, [loadContractState])

  const sendTx = useCallback(
    async (action: (contract: ethers.Contract) => Promise<unknown>, successMessage: string) => {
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

  const vote = useCallback(
    async (candidateIndex: number) => {
      await sendTx((contract) => contract.setVote(candidateIndex), 'Vote enregistre.')
    },
    [sendTx]
  )

  const openVoting = useCallback(async () => {
    await sendTx((contract) => contract.openVotingSession(), 'Session de vote demarree.')
  }, [sendTx])

  const closeVoting = useCallback(async () => {
    await sendTx((contract) => contract.closeVotingSession(), 'Session de vote terminee.')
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
    candidates,
    winningCandidateId,
    connectWallet,
    refreshData,
    registerVoter,
    vote,
    openVoting,
    closeVoting
  }
}
