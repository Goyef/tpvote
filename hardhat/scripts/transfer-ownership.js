const hre = require('hardhat')
require('dotenv').config()

async function main() {
  const contractAddress = process.env.TOKEN
  let newOwnerAddress = process.env.NEW_OWNER
  
  if (!contractAddress) {
    console.error('[ERROR] TOKEN is not defined in .env')
    return
  }

  if (!newOwnerAddress) {
    console.error('[ERROR] NEW_OWNER is not defined in .env')
    console.error('Add: NEW_OWNER=0x7452220bFC84590c20Ad85CC5e7128891FaF262F')
    return
  }

  if (!newOwnerAddress.startsWith('0x') || newOwnerAddress.length !== 42) {
    console.error('[ERROR] Invalid address:', newOwnerAddress)
    return
  }

  console.log('[INFO] Contract address:', contractAddress)
  console.log('[INFO] Transferring ownership to:', newOwnerAddress)

  const hardhatPrivateKey = '0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80'
  const wallet = new hre.ethers.Wallet(hardhatPrivateKey, hre.ethers.provider)
  
  const voting = await hre.ethers.getContractAt('Voting', contractAddress, wallet)
  
  console.log('[WAIT] Executing transfer...')
  const tx = await voting.transferOwnership(newOwnerAddress)
  console.log('[TX] Transaction hash:', tx.hash)
  
  const receipt = await tx.wait()
  console.log('[SUCCESS] Transaction confirmed in block:', receipt.blockNumber)

  const newOwner = await voting.owner()
  console.log('[RESULT] New owner:', newOwner)
  
  if (newOwner.toLowerCase() === newOwnerAddress.toLowerCase()) {
    console.log('\n[SUCCESS] You are now the admin!')
  } else {
    console.log('\n[ERROR] Owner did not change')
  }
}

main().catch(console.error)
