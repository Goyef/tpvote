// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "forge-std/Test.sol";
import "../contracts/Voting.sol";

contract VotingTest is Test {
    Voting public voting;
    address public owner;
    address public voter1;
    address public voter2;
    address public outsider;
    string[] public candidateNames;

    function setUp() public {
        owner = address(this);
        voter1 = address(0x1111111111111111111111111111111111111111);
        voter2 = address(0x2222222222222222222222222222222222222222);
        outsider = address(0x9999999999999999999999999999999999999999);

        candidateNames = new string[](3);
        candidateNames[0] = "Alice";
        candidateNames[1] = "Bob";
        candidateNames[2] = "Charlie";

        voting = new Voting(candidateNames);
    }

    // Test 1: deploiement correct (owner + candidats initialises a 0)
    function test_DeploymentCorrect() public view {
        assertEq(voting.owner(), owner);
        assertEq(voting.candidateCount(), 3);

        (string memory name1, uint256 voteCount1) = voting.getCandidate(0);
        assertEq(name1, "Alice");
        assertEq(voteCount1, 0);

        (string memory name2, uint256 voteCount2) = voting.getCandidate(1);
        assertEq(name2, "Bob");
        assertEq(voteCount2, 0);

        (string memory name3, uint256 voteCount3) = voting.getCandidate(2);
        assertEq(name3, "Charlie");
        assertEq(voteCount3, 0);
    }

    // Test 2: l admin peut ajouter un electeur (etat + event)
    function test_AdminCanAddVoter() public {
        vm.expectEmit(true, false, false, false);
        emit Voting.VoterRegistered(voter1);
        voting.addVoter(voter1);

        assertTrue(voting.isVoterAuthorized(voter1));

        (bool isRegistered, bool hasVoted, uint256 votedIndex) = voting.getVoter(voter1);
        assertTrue(isRegistered);
        assertFalse(hasVoted);
        assertEq(votedIndex, 0);

        // NFT de vote minté pour l'électeur
        uint256 tokenId = voting.getVoterTokenId(voter1);
        assertEq(tokenId, 1);
        assertEq(voting.balanceOf(voter1), 1);
    }

    // Test 3: un non-admin ne peut pas ajouter un electeur
    function test_NonAdminCannotAddVoter() public {
        vm.startPrank(outsider);
        vm.expectRevert("Ownable: caller is not the owner");
        voting.addVoter(voter1);
        vm.stopPrank();
    }

    // Test 4: impossible d ajouter deux fois le meme electeur
    function test_CannotAddVoterTwice() public {
        voting.addVoter(voter1);

        vm.expectRevert("Already registered");
        voting.addVoter(voter1);
    }

    // Test 5: l admin peut ouvrir le vote (statut + event)
    function test_AdminCanOpenVotingSession() public {
        vm.expectEmit(true, false, false, false);
        emit Voting.WorkflowStatusChange(0, 1);
        voting.openVotingSession();

        assertEq(voting.getWorkflowStatus(), 1);
    }

    // Test 6: un non-admin ne peut pas ouvrir le vote
    function test_NonAdminCannotOpenVotingSession() public {
        vm.startPrank(outsider);
        vm.expectRevert("Ownable: caller is not the owner");
        voting.openVotingSession();
        vm.stopPrank();
    }

    // Test 7: un electeur autorise peut voter (compteur + statut + event)
    function test_AuthorizedVoterCanVote() public {
        voting.addVoter(voter1);
        voting.openVotingSession();

        vm.startPrank(voter1);
        vm.expectEmit(true, false, false, false);
        emit Voting.Voted(voter1, 1);
        voting.setVote(1);
        vm.stopPrank();

        (bool isRegistered, bool hasVoted, uint256 votedIndex) = voting.getVoter(voter1);
        assertTrue(isRegistered);
        assertTrue(hasVoted);
        assertEq(votedIndex, 1);

        (string memory name, uint256 voteCount) = voting.getCandidate(1);
        assertEq(name, "Bob");
        assertEq(voteCount, 1);

        // Le NFT de vote a été consommé (transféré au contrat)
        uint256 tokenId = voting.getVoterTokenId(voter1);
        assertEq(voting.ownerOf(tokenId), address(voting));
    }

    // Test 8: un electeur ne peut voter qu une seule fois
    function test_VoterCanVoteOnlyOnce() public {
        voting.addVoter(voter1);
        voting.openVotingSession();

        vm.startPrank(voter1);
        voting.setVote(0);

        vm.expectRevert("Already voted");
        voting.setVote(2);
        vm.stopPrank();
    }

    // Test 9: un non-electeur ne peut pas voter
    function test_NonVoterCannotVote() public {
        voting.openVotingSession();

        vm.startPrank(outsider);
        vm.expectRevert("Not registered");
        voting.setVote(0);
        vm.stopPrank();
    }

    // Test 10: impossible de voter si le vote est ferme
    function test_CannotVoteWhenVotingClosed() public {
        voting.addVoter(voter1);

        // Cas 1: vote pas encore ouvert
        vm.startPrank(voter1);
        vm.expectRevert("Voting session is not open");
        voting.setVote(0);
        vm.stopPrank();

        // Cas 2: vote ferme apres ouverture
        voting.openVotingSession();
        voting.closeVotingSession();

        vm.startPrank(voter1);
        vm.expectRevert("Voting session is not open");
        voting.setVote(0);
        vm.stopPrank();
    }

    // Test 11: impossible de voter pour un candidat inexistant
    function test_CannotVoteForInvalidCandidate() public {
        voting.addVoter(voter1);
        voting.openVotingSession();

        vm.startPrank(voter1);
        vm.expectRevert("Invalid candidate index");
        voting.setVote(99);
        vm.stopPrank();
    }

    // Test: consultation expose les resultats en temps reel et le gagnant
    function test_ConsultationShowsWinner() public {
        voting.addVoter(voter1);
        voting.addVoter(voter2);
        voting.openVotingSession();

        vm.startPrank(voter1);
        voting.setVote(0);
        vm.stopPrank();

        vm.startPrank(voter2);
        voting.setVote(0);
        vm.stopPrank();

        voting.closeVotingSession();

        (uint256 candidateIndex, string memory name, uint256 voteCount) = voting.getWinningCandidate();
        assertEq(candidateIndex, 0);
        assertEq(name, "Alice");
        assertEq(voteCount, 2);

        (, uint256 firstVoteCount) = voting.getCandidate(0);
        assertEq(firstVoteCount, 2);

        (, uint256 secondVoteCount) = voting.getCandidate(1);
        assertEq(secondVoteCount, 0);
    }

    // Test: consultation retourne toute la liste des candidats
    function test_ConsultationShowsAllCandidates() public view {
        Voting.Candidate[] memory candidates = voting.getCandidates();

        assertEq(candidates.length, 3);
        assertEq(candidates[0].name, "Alice");
        assertEq(candidates[1].name, "Bob");
        assertEq(candidates[2].name, "Charlie");
    }
}
