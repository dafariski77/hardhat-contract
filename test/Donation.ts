import { expect } from "chai";
import hre from "hardhat";
import { loadFixture } from "@nomicfoundation/hardhat-toolbox/network-helpers";

describe("Donation", function () {
  async function deployDonationFixture() {
    const [owner, donor1, donor2] = await hre.ethers.getSigners();
    const Donation = await hre.ethers.getContractFactory("Donation");
    const donation = await Donation.deploy();
    return { donation, owner, donor1, donor2 };
  }

  describe("Deployment", function () {
    it("Should set the right owner", async function () {
      const { donation, owner } = await loadFixture(deployDonationFixture);
      expect(await donation.owner()).to.equal(owner.address);
    });
  });

  describe("Donations", function () {
    it("Should accept donations", async function () {
      const { donation, donor1 } = await loadFixture(deployDonationFixture);
      const donationAmount = hre.ethers.parseEther("1.0");

      await expect(
        donation
          .connect(donor1)
          .donate("Great project!", { value: donationAmount }),
      )
        .to.emit(donation, "Donated")
        .withArgs(donor1.address, donationAmount, "Great project!");

      const donations = await donation.getDonations();
      expect(donations.length).to.equal(1);
      expect(donations[0].donor).to.equal(donor1.address);
      expect(donations[0].amount).to.equal(donationAmount);
      expect(donations[0].message).to.equal("Great project!");
    });

    it("Should revert if donation amount is 0", async function () {
      const { donation, donor1 } = await loadFixture(deployDonationFixture);
      await expect(
        donation.connect(donor1).donate("Zero", { value: 0n }),
      ).to.be.revertedWith("Donation amount must be greater than 0");
    });
  });

  describe("Withdrawals", function () {
    it("Should allow the owner to withdraw funds", async function () {
      const { donation, owner, donor1 } = await loadFixture(
        deployDonationFixture,
      );
      const donationAmount = hre.ethers.parseEther("2.0");
      await donation
        .connect(donor1)
        .donate("Here you go", { value: donationAmount });

      const initialOwnerBalance = await hre.ethers.provider.getBalance(
        owner.address,
      );
      const tx = await donation.connect(owner).withdraw();
      const receipt = await tx.wait();

      const gasCost = (receipt?.gasUsed ?? 0n) * (receipt?.gasPrice ?? 0n);
      const finalOwnerBalance = await hre.ethers.provider.getBalance(
        owner.address,
      );

      expect(finalOwnerBalance).to.equal(
        initialOwnerBalance + donationAmount - gasCost,
      );
    });

    it("Should not allow non-owners to withdraw funds", async function () {
      const { donation, donor1, donor2 } = await loadFixture(
        deployDonationFixture,
      );
      const donationAmount = hre.ethers.parseEther("1.0");
      await donation.connect(donor1).donate("Test", { value: donationAmount });

      await expect(donation.connect(donor2).withdraw()).to.be.revertedWith(
        "Only the owner can withdraw",
      );
    });
  });
});
