#ERC-20 Token Smart Contract Testing

A comprehensive test suite for an OpenZeppelin-based ERC-20 token, built with Hardhat, TypeScript, and Chai. 47 tests covering deployment, transfers, minting, burning, allowances, access control, and edge cases including arithmetic overflow boundaries.

🛠️ Tech Stack


Solidity ^0.8.20
Hardhat v2
Ethers.js v6
TypeScript
Chai (Hardhat Chai Matchers)
OpenZeppelin Contracts v5


📋 Test Coverage (47 tests)

CategoryTestsWhat's CoveredDeployment6Name, symbol, decimals, initial supply, ownerTransfers5Happy path, insufficient balance, zero address, events, supply integrityMinting5Owner-only access, supply increase, zero address, eventsBurning5Any-user burning, supply decrease, insufficient balance, eventsAllowance & Approve6Setting, overwriting, zero address, default state, eventsTransferFrom7Happy path, allowance reduction, insufficient allowance/balance, infinite approvalEdge Cases7Zero-value transfers, self-transfer, exact balance boundary, overflow protectionAccess Control6Ownership transfer, post-transfer permissions, events

🔍 What This Project Demonstrates


Reading and understanding a real-world, audited contract (OpenZeppelin's ERC20.sol and Ownable.sol) before writing tests
Distinguishing between custom errors (revertedWithCustomError) and string-based reverts (revertedWith)
Testing event emissions (Transfer, Approval, OwnershipTransferred) to verify frontend/indexer compatibility
Multi-account testing (owner, spender, receiver) to properly validate the approve/transferFrom pattern
Boundary testing (exact balance, 1-wei-over, MaxUint256 overflow protection)
Verifying access control (onlyOwner) is enforced and correctly transfers with transferOwnership


🚀 Getting Started

Install dependencies

bashnpm install

Run tests

bashnpx hardhat test

Run tests with gas report

bashREPORT_GAS=true npx hardhat test

Deploy locally

bashnpx hardhat node
npx hardhat run scripts/deploy.ts --network localhost

📁 Project Structure

contracts/    → TestToken.sol (inherits OpenZeppelin ERC20 + Ownable)
test/         → TestToken.ts (47 tests)
scripts/      → deploy.ts

📄 Contract Overview

TestToken extends OpenZeppelin's audited ERC20 and Ownable contracts:

soliditycontract TestToken is ERC20, Ownable {
    constructor(uint256 initialSupply)
        ERC20("TestToken", "TTK")
        Ownable(msg.sender)
    {
        _mint(msg.sender, initialSupply * 10 ** decimals());
    }

    function mint(address to, uint256 amount) public onlyOwner {
        _mint(to, amount);
    }

    function burn(uint256 amount) public {
        _burn(msg.sender, amount);
    }
}


Fixed initial supply minted to the deployer
Owner-controlled minting — only the contract owner can create new tokens
Open burning — any token holder can burn their own tokens


✅ Sample Test Results

TestToken — OpenZeppelin ERC-20
  Deployment
    ✔ should have correct name
    ✔ should have correct symbol
    ✔ should have 18 decimals
    ✔ should mint initial supply to owner
    ✔ should set total supply correctly
    ✔ should set deployer as owner
  Transfers
    ✔ should transfer tokens successfully
    ✔ should revert transfer with insufficient balance
    ✔ should revert transfer to zero address
    ✔ should emit Transfer event on successful transfer
    ✔ should not change total supply on transfer
  ...

47 passing


