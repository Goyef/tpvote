const { expect } = require('chai')
const { ethers } = require('hardhat')

describe('Voting', function () {
  async function deployFixture() {
    const [owner, voter1, voter2, outsider] = await ethers.getSigners()
    const candidateNames = ['Alice', 'Bob', 'Charlie']
    const Voting = await ethers.getContractFactory('Voting')
    const voting = await Voting.deploy(candidateNames)
    await voting.waitForDeployment()

    return { voting, owner, voter1, voter2, outsider, candidateNames }
  }

  it('Test 1: deploiement correct (owner + candidats initialises a 0)', async function () {
    const { voting, owner, candidateNames } = await deployFixture()

    expect(await voting.owner()).to.equal(owner.address)

    expect(await voting.candidateCount()).to.equal(candidateNames.length)

    const firstCandidate = await voting.getCandidate(0)
    const secondCandidate = await voting.getCandidate(1)
    const thirdCandidate = await voting.getCandidate(2)

    expect(firstCandidate.name).to.equal('Alice')
    expect(firstCandidate.voteCount).to.equal(0n)
    expect(secondCandidate.name).to.equal('Bob')
    expect(secondCandidate.voteCount).to.equal(0n)
    expect(thirdCandidate.name).to.equal('Charlie')
    expect(thirdCandidate.voteCount).to.equal(0n)
  })

  it('Test 2: l admin peut ajouter un electeur (etat + event)', async function () {
    const { voting, voter1, outsider } = await deployFixture()

    // outsider is intentionally unused in this test fixture for consistency
    expect(outsider.address).to.match(/^0x[a-fA-F0-9]{40}$/)

    await expect(voting.addVoter(voter1.address))
      .to.emit(voting, 'VoterRegistered')
      .withArgs(voter1.address)

    expect(await voting.isVoterAuthorized(voter1.address)).to.equal(true)

    const voter = await voting.getVoter(voter1.address)
    expect(voter.isRegistered).to.equal(true)
    expect(voter.hasVoted).to.equal(false)
    expect(voter.votedCandidateIndex).to.equal(0n)

    // NFT de vote minté pour l'électeur
    const tokenId = await voting.getVoterTokenId(voter1.address)
    expect(tokenId).to.equal(1n)
    expect(await voting.balanceOf(voter1.address)).to.equal(1n)
  })

  it('Test 3: un non-admin ne peut pas ajouter un electeur', async function () {
    const { voting, voter1, outsider } = await deployFixture()

    await expect(voting.connect(outsider).addVoter(voter1.address)).to.be.revertedWith(
      'Ownable: caller is not the owner'
    )
  })

  it('Test 4: impossible d ajouter deux fois le meme electeur', async function () {
    const { voting, voter1 } = await deployFixture()

    await voting.addVoter(voter1.address)

    await expect(voting.addVoter(voter1.address)).to.be.revertedWith('Already registered')
  })

  it('Test 5: l admin peut ouvrir le vote (statut + event)', async function () {
    const { voting } = await deployFixture()

    await expect(voting.openVotingSession())
      .to.emit(voting, 'WorkflowStatusChange')
      .withArgs(0, 1)

    expect(await voting.getWorkflowStatus()).to.equal(1n)
  })

  it('Test 6: un non-admin ne peut pas ouvrir le vote', async function () {
    const { voting, outsider } = await deployFixture()

    await expect(voting.connect(outsider).openVotingSession()).to.be.revertedWith(
      'Ownable: caller is not the owner'
    )
  })

  it('Test 7: un electeur autorise peut voter (compteur + statut + event)', async function () {
    const { voting, voter1 } = await deployFixture()

    await voting.addVoter(voter1.address)
    await voting.openVotingSession()

    await expect(voting.connect(voter1).setVote(1))
      .to.emit(voting, 'Voted')
      .withArgs(voter1.address, 1)

    const voter = await voting.getVoter(voter1.address)
    expect(voter.hasVoted).to.equal(true)
    expect(voter.votedCandidateIndex).to.equal(1n)

    const candidate = await voting.getCandidate(1)
    expect(candidate.voteCount).to.equal(1n)

    // Le NFT de vote a été consommé (transféré au contrat)
    const tokenId = await voting.getVoterTokenId(voter1.address)
    const tokenOwner = await voting.ownerOf(tokenId)
    expect(tokenOwner).to.equal(await voting.getAddress())
  })

  it('Test 8: un electeur ne peut voter qu une seule fois', async function () {
    const { voting, voter1 } = await deployFixture()

    await voting.addVoter(voter1.address)
    await voting.openVotingSession()

    await voting.connect(voter1).setVote(0)

    await expect(voting.connect(voter1).setVote(2)).to.be.revertedWith('Already voted')
  })

  it('Test 9: un non-electeur ne peut pas voter', async function () {
    const { voting, outsider } = await deployFixture()

    await voting.openVotingSession()

    // Adresse utilisee: outsider (un compte hardhat non enregistre)
    await expect(voting.connect(outsider).setVote(0)).to.be.revertedWith('Not registered')
  })

  it('Test 10: impossible de voter si le vote est ferme', async function () {
    const { voting, voter1 } = await deployFixture()

    await voting.addVoter(voter1.address)

    // Cas 1: vote pas encore ouvert
    await expect(voting.connect(voter1).setVote(0)).to.be.revertedWith('Voting session is not open')

    // Cas 2: vote ferme apres ouverture
    await voting.openVotingSession()
    await voting.closeVotingSession()

    await expect(voting.connect(voter1).setVote(0)).to.be.revertedWith('Voting session is not open')
  })

  it('Test 11: impossible de voter pour un candidat inexistant', async function () {
    const { voting, voter1 } = await deployFixture()

    await voting.addVoter(voter1.address)
    await voting.openVotingSession()

    // Index utilise: 99 (hors limites puisque seuls 0,1,2 existent)
    await expect(voting.connect(voter1).setVote(99)).to.be.revertedWith('Invalid candidate index')
  })

  it('consultation: expose les resultats en temps reel et le gagnant', async function () {
    const { voting, voter1, voter2 } = await deployFixture()

    await voting.addVoter(voter1.address)
    await voting.addVoter(voter2.address)
    await voting.openVotingSession()

    await voting.connect(voter1).setVote(0)
    await voting.connect(voter2).setVote(0)
    await voting.closeVotingSession()

    const winningCandidate = await voting.getWinningCandidate()
    expect(winningCandidate.candidateIndex).to.equal(0n)
    expect(winningCandidate.name).to.equal('Alice')
    expect(winningCandidate.voteCount).to.equal(2n)

    const firstCandidate = await voting.getCandidate(0)
    const secondCandidate = await voting.getCandidate(1)
    expect(firstCandidate.voteCount).to.equal(2n)
    expect(secondCandidate.voteCount).to.equal(0n)
  })

  it('consultation: retourne toute la liste des candidats', async function () {
    const { voting } = await deployFixture()

    const candidates = await voting.getCandidates()

    expect(candidates).to.have.lengthOf(3)
    expect(candidates[0].name).to.equal('Alice')
    expect(candidates[1].name).to.equal('Bob')
    expect(candidates[2].name).to.equal('Charlie')
  })
})
