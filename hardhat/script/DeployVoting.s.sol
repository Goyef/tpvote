// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import {Script, console} from "forge-std/Script.sol";
import {Voting} from "../contracts/Voting.sol";

/**
 * @title DeployVoting
 * @notice Script de déploiement pour le contrat Voting
 *
 * Usage :
 *   # Simulation (dry-run)
 *   forge script script/DeployVoting.s.sol --rpc-url sepolia
 *
 *   # Déploiement réel
 *   forge script script/DeployVoting.s.sol --rpc-url sepolia --broadcast
 *
 *   # Avec vérification Etherscan
 *   forge script script/DeployVoting.s.sol --rpc-url sepolia --broadcast --verify --etherscan-api-key $ETHERSCAN_API_KEY
 */
contract DeployVoting is Script {
    function run() external {
        // Charger la clé privée depuis les variables d'environnement
        uint256 deployerPrivateKey = vm.envUint("PRIVATE_KEY");

        // Paramètres du contrat Voting
        string[] memory candidateNames = new string[](3);
        candidateNames[0] = "Alice";
        candidateNames[1] = "Bob";
        candidateNames[2] = "Charlie";

        console.log("Deploying Voting contract with:");
        console.log("  Candidate 1:", candidateNames[0]);
        console.log("  Candidate 2:", candidateNames[1]);
        console.log("  Candidate 3:", candidateNames[2]);

        // Démarrer la diffusion des transactions
        vm.startBroadcast(deployerPrivateKey);

        // Déployer le contrat
        Voting voting = new Voting(candidateNames);

        vm.stopBroadcast();

        // Afficher l'adresse du contrat déployé
        console.log("\nVoting contract deployed at:", address(voting));
        console.log("Owner (Admin):", voting.owner());
        console.log("Initial Workflow Status:", voting.getWorkflowStatus());
        console.log("Candidate Count:", voting.candidateCount());

        console.log("\nDeploy Info:");
        console.log("  Contract Address:", address(voting));
        console.log("  Admin Address:", voting.owner());
    }
}
