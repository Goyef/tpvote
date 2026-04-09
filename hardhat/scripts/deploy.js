const hre = require('hardhat')

async function main() {
  const Voting = await hre.ethers.getContractFactory('Voting')
  const candidateNames = process.argv.slice(2)
  const names = candidateNames.length > 0 ? candidateNames : ['Alice', 'Bob', 'Charlie']
  const voting = await Voting.deploy(names)
  await voting.waitForDeployment()

  const address = await voting.getAddress()
  console.log('Voting deployed to:', address)
}

main().catch((error) => {
  console.error(error)
  process.exitCode = 1
})
