const hre = require('hardhat')
require('dotenv').config()

async function main() {
  const contractAddress = process.env.TOKEN
  
  if (!contractAddress) {
    console.error('[ERROR] TOKEN is not defined in .env')
    return
  }

  const voting = await hre.ethers.getContractAt('Voting', contractAddress)
  const owner = await voting.owner()
  
  console.log('[INFO] Contract address:', contractAddress)
  console.log('[RESULT] Owner:', owner)
}

main().catch(console.error)