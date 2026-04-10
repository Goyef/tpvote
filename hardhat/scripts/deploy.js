const hre = require('hardhat')
require('dotenv').config()

async function main() {
  // Utiliser le premier signer Hardhat par défaut
  const [signer] = await hre.ethers.getSigners()
  console.log(' Deploying with wallet:', signer.address)

  // Obtenir le contrat factory
  const Voting = await hre.ethers.getContractFactory('Voting')
  
  const candidateNames = process.argv.slice(2)
  const names = candidateNames.length > 0 ? candidateNames : ['Alice', 'Bob', 'Charlie']
  
  console.log('\n Deploying Voting contract with candidates:', names)
  const voting = await Voting.deploy(names)
  await voting.waitForDeployment()

  const address = await voting.getAddress()
  const owner = await voting.owner()
  
  console.log('\n Voting deployed to:', address)
  console.log(' Owner (Admin):', owner)

  // Vérification initiale
  const workflowStatus = await voting.getWorkflowStatus()
  console.log('\n Etat initial:')
  console.log('  Workflow Status:', workflowStatus.toString(), '(0=RegisteringVoters, 1=VotingSessionStarted, 2=VotingSessionEnded)')
}

main().catch((error) => {
  console.error(error)
  process.exitCode = 1
})
  