import { expect } from "chai";
import { ethers } from "hardhat";

describe("TestToken — OpenZeppelin ERC-20", function () {

// ─── deploy helper ───────────────────────────────────────
  async function deploy(){
    const [owner, alice, bob, carol]= await ethers.getSigners();
    const TestToken = await ethers.getContractFactory("TestToken");
    const token = await TestToken.deploy(1000n);
    return {token, owner, alice, bob, carol};
  }

  // ─────────────────────────────────────────────────────────
  // 1. DEPLOYMENT
  // ─────────────────────────────────────────────────────────
  describe("Deployment", function () {

    it("1. should have correct name", async function(){
        const {token} = await deploy();
        expect(await token.name()).to.equal("TestToken");
    });

   it("2. should have correct symbol", async function(){
        const {token} = await deploy();
        expect(await token.symbol()).to.equal("TTK");
    });
    
    it("3. should have correct 18 decimals", async function(){
        const {token} = await deploy();
        expect(await token.decimals()).to.equal(18);
    });

    it("4. should mint initial supply to owner", async function(){
        const {token, owner} = await deploy();
        const expected = 1000n * 10n ** 18n;
        expect(await token.balanceOf(owner.address)).to.equal(expected);
    });

    it("5. should set total supply correctly", async function(){
        const {token, owner} = await deploy();
        const expected = 1000n * 10n ** 18n;
        console.log("Expected:",expected);
        expect(await token.totalSupply()).to.equal(expected);
    });

    it("6. should set deployer as owner", async function () {
      const { token, owner, bob } = await deploy();
      console.log("token.owner():", await token.owner());
      console.log("owner.address:", owner.address);
      console.log("bob.address:", bob.address);
      expect(await token.owner()).to.equal(owner.address);
    });

  });

  // ─────────────────────────────────────────────────────────
  // 2. TRANSFERS
  // ─────────────────────────────────────────────────────────
   
  describe("Transfers", function () {

    it("7. should transfer tokens successfuly", async function(){
      const {token, owner, alice}= await deploy();
      const amount = 100n * 10n ** 18n;

      await token.transfer(alice.address,amount);
      expect(await token.balanceOf(alice.address)).to.equal(amount);
      expect(await token.balanceOf(owner.address)).to.equal(900n * 10n ** 18n);
      expect(await token.totalSupply()).to.equal(1000n * 10n ** 18n);

    });

    it("8. should revert transfer with insufficient balance", async function(){
      const {token, alice, bob}= await deploy();
      console.log("Alice balance:", await token.balanceOf(alice.address)); // should be 0

      // alice has 0 token -- transfer should fail
      await expect(token.connect(alice).transfer(bob.address, 100n)).
      to.be.revertedWithCustomError(token,"ERC20InsufficientBalance");
    });

    it("9. should revert transfer to zero address", async function () {
      const { token } = await deploy();

      await expect(token.transfer(ethers.ZeroAddress, 100n))
        .to.be.revertedWithCustomError(token, "ERC20InvalidReceiver");
    });

    it("10. should emit Transfer event on successful transfer", async function () {
      const { token, owner, alice } = await deploy();
      const amount = 100n * 10n ** 18n;

      await expect(token.transfer(alice.address, amount))
        .to.emit(token, "Transfer")
        .withArgs(owner.address, alice.address, amount);
    });

    it("11. should not change total supply on transfer", async function () {
      const { token, owner, alice } = await deploy();
      const supplyBefore = await token.totalSupply();

      await token.transfer(alice.address, 100n * 10n ** 18n);

      expect(await token.totalSupply()).to.equal(supplyBefore);
    });
  });

  // ─────────────────────────────────────────────────────────
  // 3. MINTING
  // ─────────────────────────────────────────────────────────
   
  describe("Minting", function () {

    it("12. should allow owner to mint new tokens", async function () {
      const { token, alice } = await deploy();
      const amount = 500n * 10n ** 18n;

      await token.mint(alice.address, amount);

      expect(await token.balanceOf(alice.address)).to.equal(amount);
    });

     it("13. should increase total supply after minting", async function () {
      const { token, alice } = await deploy();
      const amount = 500n * 10n ** 18n;
      const supplyBefore = await token.totalSupply();

      await token.mint(alice.address, amount);

      expect(await token.totalSupply()).to.equal(supplyBefore + amount);
    });

    it("14. should revert when non-owner tries to mint", async function () {
      const { token, alice, bob } = await deploy();

      await expect(token.connect(alice).mint(bob.address, 100n))
        .to.be.revertedWithCustomError(token, "OwnableUnauthorizedAccount")
        .withArgs(alice.address);
    });

    it("15. should revert when minting to zero address", async function () {
      const { token } = await deploy();

      await expect(token.mint(ethers.ZeroAddress, 100n))
        .to.be.revertedWithCustomError(token, "ERC20InvalidReceiver");
    });

    it("16. should emit Transfer event on mint", async function () {
      const { token, alice } = await deploy();
      const amount = 500n * 10n ** 18n;

      await expect(token.mint(alice.address, amount))
        .to.emit(token, "Transfer")
        .withArgs(ethers.ZeroAddress, alice.address, amount);
    });
  });

// ─────────────────────────────────────────────────────────
// 4. BURNING
// ─────────────────────────────────────────────────────────
  
  describe("Burning", function () {

    it("17. should allow user to burn their own tokens", async function () {
      const { token, owner } = await deploy();
      const amount = 200n * 10n ** 18n;
      const balanceBefore = await token.balanceOf(owner.address);

      await token.burn(amount);

      expect(await token.balanceOf(owner.address)).to.equal(balanceBefore - amount);
    });

    it("18. should decrease total supply after burning", async function () {
      const { token } = await deploy();
      const amount = 200n * 10n ** 18n;
      const supplyBefore = await token.totalSupply();

      await token.burn(amount);

      expect(await token.totalSupply()).to.equal(supplyBefore - amount);
    });

    it("19. should revert when burning more than balance", async function () {
      const { token, alice } = await deploy();

      // alice has 0 tokens — burning should fail
      await expect(token.connect(alice).burn(100n))
        .to.be.revertedWithCustomError(token, "ERC20InsufficientBalance");
    });

    it("20. should allow any user to burn their own tokens, not just owner", async function () {
      const { token, owner, alice } = await deploy();
      const amount = 100n * 10n ** 18n;

      // owner sends alice some tokens first
      await token.transfer(alice.address, amount);

      // alice burns her own tokens
      await token.connect(alice).burn(amount);

      expect(await token.balanceOf(alice.address)).to.equal(0n);
    });

    it("21. should emit Transfer event on burn", async function () {
      const { token, owner } = await deploy();
      const amount = 200n * 10n ** 18n;

      await expect(token.burn(amount))
        .to.emit(token, "Transfer")
        .withArgs(owner.address, ethers.ZeroAddress, amount);
    });
  });

// ─────────────────────────────────────────────────────────
// 5. ALLOWANCE & APPROVE
// ─────────────────────────────────────────────────────────
  
describe("Allowance & Approve", function () {
  
    it("22. should set allowance correctly after approve", async function () {
      const { token, owner, alice } = await deploy();
      const amount = 200n * 10n ** 18n;

      await token.approve(alice.address, amount);

      expect(await token.allowance(owner.address, alice.address)).to.equal(amount);
    });

    it("23. should return zero allowance by default", async function () {
      const { token, owner, alice } = await deploy();

      expect(await token.allowance(owner.address, alice.address)).to.equal(0n);
    });

    it("24. should revert when approving zero address as spender", async function () {
      const { token } = await deploy();

      await expect(token.approve(ethers.ZeroAddress, 100n))
        .to.be.revertedWithCustomError(token, "ERC20InvalidSpender");
    });

    it("25. should overwrite previous allowance on new approve", async function () {
      const { token, owner, alice } = await deploy();

      await token.approve(alice.address, 100n);
      await token.approve(alice.address, 500n);

      expect(await token.allowance(owner.address, alice.address)).to.equal(500n);
    });

    it("26. should emit Approval event on approve", async function () {
      const { token, owner, alice } = await deploy();
      const amount = 200n * 10n ** 18n;

      await expect(token.approve(alice.address, amount))
        .to.emit(token, "Approval")
        .withArgs(owner.address, alice.address, amount);
    });

    it("27. should allow setting allowance to zero", async function () {
      const { token, owner, alice } = await deploy();

      await token.approve(alice.address, 100n);
      await token.approve(alice.address, 0n);

      expect(await token.allowance(owner.address, alice.address)).to.equal(0n);
    });   

  });


  // ─────────────────────────────────────────────────────────
  // 6. TRANSFERFROM
  // ─────────────────────────────────────────────────────────
  
  describe("TransferFrom", function () {

    it("28. should transferFrom within allowance", async function () {
      const { token, owner, alice, bob } = await deploy();
      const amount = 100n * 10n ** 18n;

      await token.approve(alice.address, amount);
      await token.connect(alice).transferFrom(owner.address, bob.address, amount);

      expect(await token.balanceOf(bob.address)).to.equal(amount);
    });

    it("29. should reduce allowance after transferFrom", async function () {
      const { token, owner, alice, bob } = await deploy();
      const approved = 200n * 10n ** 18n;
      const spent = 100n * 10n ** 18n;

      await token.approve(alice.address, approved);
      await token.connect(alice).transferFrom(owner.address, bob.address, spent);

      expect(await token.allowance(owner.address, alice.address)).to.equal(approved - spent);
    });

    it("30. should reduce owner balance and increase receiver balance", async function () {
      const { token, owner, alice, bob } = await deploy();
      const amount = 100n * 10n ** 18n;
      const ownerBalanceBefore = await token.balanceOf(owner.address);

      await token.approve(alice.address, amount);
      await token.connect(alice).transferFrom(owner.address, bob.address, amount);

      expect(await token.balanceOf(owner.address)).to.equal(ownerBalanceBefore - amount);
      expect(await token.balanceOf(bob.address)).to.equal(amount);
    });

    it("31. should revert when transferFrom exceeds allowance", async function () {
      const { token, owner, alice, bob } = await deploy();

      await token.approve(alice.address, 50n);

      await expect(
        token.connect(alice).transferFrom(owner.address, bob.address, 100n)
      ).to.be.revertedWithCustomError(token, "ERC20InsufficientAllowance");
    });

    it("32. should revert when transferFrom exceeds balance even with enough allowance", async function () {
      const { token, owner, alice, bob } = await deploy();
      const hugeAmount = 999999n * 10n ** 18n;

      // approve more than owner actually has
      await token.approve(alice.address, hugeAmount);

      await expect(
        token.connect(alice).transferFrom(owner.address, bob.address, hugeAmount)
      ).to.be.revertedWithCustomError(token, "ERC20InsufficientBalance");
    });

    it("33. should not reduce allowance when it is set to max uint256 (infinite approval)", async function () {
      const { token, owner, alice, bob } = await deploy();
      const amount = 100n * 10n ** 18n;

      await token.approve(alice.address, ethers.MaxUint256);
      await token.connect(alice).transferFrom(owner.address, bob.address, amount);

      expect(await token.allowance(owner.address, alice.address)).to.equal(ethers.MaxUint256);
    });

    it("34. should emit Transfer event on transferFrom", async function () {
      const { token, owner, alice, bob } = await deploy();
      const amount = 100n * 10n ** 18n;

      await token.approve(alice.address, amount);

      await expect(token.connect(alice).transferFrom(owner.address, bob.address, amount))
        .to.emit(token, "Transfer")
        .withArgs(owner.address, bob.address, amount);
    });

  });

// ─────────────────────────────────────────────────────────
// 7. EDGE CASES
// ─────────────────────────────────────────────────────────
 
   describe("Edge Cases", function () {

    it("35. should allow transfer of zero amount", async function () {
      const { token, owner, alice } = await deploy();

      await expect(token.transfer(alice.address, 0n))
        .to.emit(token, "Transfer")
        .withArgs(owner.address, alice.address, 0n);

      expect(await token.balanceOf(alice.address)).to.equal(0n);
    });

    it("36. should allow self-transfer without changing balance", async function () {
      const { token, owner } = await deploy();
      const amount = 100n * 10n ** 18n;
      const before = await token.balanceOf(owner.address);

      await token.transfer(owner.address, amount);

      expect(await token.balanceOf(owner.address)).to.equal(before);
    });

    it("37. should handle transferring entire balance", async function () {
      const { token, owner, alice } = await deploy();
      const fullBalance = await token.balanceOf(owner.address);

      await token.transfer(alice.address, fullBalance);

      expect(await token.balanceOf(owner.address)).to.equal(0n);
      expect(await token.balanceOf(alice.address)).to.equal(fullBalance);
    });

    it("38. should revert transferring 1 wei more than balance", async function () {
      const { token, owner, alice } = await deploy();
      const fullBalance = await token.balanceOf(owner.address);

      await expect(token.transfer(alice.address, fullBalance + 1n))
        .to.be.revertedWithCustomError(token, "ERC20InsufficientBalance");
    });

    it("39. should allow approving zero amount", async function () {
      const { token, owner, alice } = await deploy();

      await token.approve(alice.address, 0n);

      expect(await token.allowance(owner.address, alice.address)).to.equal(0n);
    });

    it("40. should allow minting very large amounts", async function () {
      const { token, alice } = await deploy();
      const largeAmount = ethers.MaxUint256 / 2n;

      await token.mint(alice.address, largeAmount);

      expect(await token.balanceOf(alice.address)).to.equal(largeAmount);
    });

    it("40b. should revert when minting causes totalSupply to overflow", async function () {
      const { token, alice } = await deploy();

       await expect(token.mint(alice.address, ethers.MaxUint256))
       .to.be.reverted;
     });

  });

  // ─────────────────────────────────────────────────────────
  // 8. ACCESS CONTROL (Ownable)
  // ─────────────────────────────────────────────────────────
  describe("Access Control", function () {

    it("41. should set deployer as initial owner", async function () {
      const { token, owner } = await deploy();

      expect(await token.owner()).to.equal(owner.address);
    });

    it("42. should allow owner to transfer ownership", async function () {
      const { token, owner, alice } = await deploy();

      await token.transferOwnership(alice.address);

      expect(await token.owner()).to.equal(alice.address);
    });

    it("43. should revert when non-owner tries to transfer ownership", async function () {
      const { token, alice, bob } = await deploy();

      await expect(token.connect(alice).transferOwnership(bob.address))
        .to.be.revertedWithCustomError(token, "OwnableUnauthorizedAccount")
        .withArgs(alice.address);
    });

    it("44. should allow new owner to mint after ownership transfer", async function () {
      const { token, owner, alice, bob } = await deploy();
      const amount = 100n * 10n ** 18n;

      await token.transferOwnership(alice.address);
      await token.connect(alice).mint(bob.address, amount);

      expect(await token.balanceOf(bob.address)).to.equal(amount);
    });

    it("45. should revert when old owner tries to mint after ownership transfer", async function () {
      const { token, owner, alice, bob } = await deploy();

      await token.transferOwnership(alice.address);

      await expect(token.connect(owner).mint(bob.address, 100n))
        .to.be.revertedWithCustomError(token, "OwnableUnauthorizedAccount")
        .withArgs(owner.address);
    });

    it("46. should emit OwnershipTransferred event", async function () {
      const { token, owner, alice } = await deploy();

      await expect(token.transferOwnership(alice.address))
        .to.emit(token, "OwnershipTransferred")
        .withArgs(owner.address, alice.address);
    });

  });

});