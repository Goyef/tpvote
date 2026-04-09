const fs = require('node:fs')
const path = require('node:path')

function readArtifact() {
  const artifactPath = path.join(__dirname, '..', 'artifacts', 'contracts', 'Voting.sol', 'Voting.json')
  if (!fs.existsSync(artifactPath)) {
    throw new Error('Artifact introuvable. Lancez d abord: npm run compile')
  }
  return JSON.parse(fs.readFileSync(artifactPath, 'utf8'))
}

function buildHumanReadableAbi(abi) {
  return abi
    .filter((item) => item.type === 'function' || item.type === 'event')
    .map((item) => {
      const args = (item.inputs || [])
        .map((input) => `${input.type}${input.name ? ` ${input.name}` : ''}`)
        .join(', ')

      if (item.type === 'event') {
        return `event ${item.name}(${args})`
      }

      const outputs = (item.outputs || []).map((output) => output.type).join(', ')
      const mutability = item.stateMutability
      const viewPart = mutability === 'view' || mutability === 'pure' ? ` ${mutability}` : ''
      const returnsPart = outputs ? ` returns (${outputs})` : ''
      return `function ${item.name}(${args})${viewPart}${returnsPart}`
    })
}

function writeFrontendConstants(address, humanAbi) {
  const frontendDir = path.join(__dirname, '..', '..', 'tp-vote', 'src', 'constants')
  const jsPath = path.join(frontendDir, 'contract.js')
  const tsPath = path.join(frontendDir, 'contract.ts')

  const header = '// Auto-generated depuis hardhat/scripts/export-frontend.js\n'
  const jsContent = `${header}export const CONTRACT_ADDRESS = '${address}'\n\nexport const CONTRACT_ABI = ${JSON.stringify(humanAbi, null, 2)}\n`
  const tsContent = `${header}export const CONTRACT_ADDRESS = '${address}'\n\nexport const CONTRACT_ABI = ${JSON.stringify(humanAbi, null, 2)} as const\n`

  fs.writeFileSync(jsPath, jsContent, 'utf8')
  fs.writeFileSync(tsPath, tsContent, 'utf8')

  console.log('Frontend constants mis a jour:')
  console.log('-', jsPath)
  console.log('-', tsPath)
}

function main() {
  const addressArg = process.argv.find((arg) => arg.startsWith('--address='))
  const address = addressArg ? addressArg.split('=')[1] : '0x0000000000000000000000000000000000000000'

  const artifact = readArtifact()
  const humanAbi = buildHumanReadableAbi(artifact.abi)
  writeFrontendConstants(address, humanAbi)
}

main()
