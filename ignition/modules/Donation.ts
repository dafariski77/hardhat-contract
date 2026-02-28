import { buildModule } from "@nomicfoundation/hardhat-ignition/modules";

const DonationModule = buildModule("DonationModule", (m) => {
  const donation = m.contract("Donation");

  return { donation };
});

export default DonationModule;
