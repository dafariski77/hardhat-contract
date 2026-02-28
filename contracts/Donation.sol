// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

contract Donation {
    address public owner;

    event Donated(address indexed donor, address indexed receiver, uint256 amount, string message);
    event Withdrawn(address indexed owner, uint256 amount);

    constructor() {
        owner = msg.sender;
    }

    struct DonationDetails {
        address donor;
        address receiver;
        uint256 amount;
        string message;
        uint256 timestamp;
    }

    DonationDetails[] public donations;

    function donate(address payable _receiver, string memory _message) public payable {
        require(msg.value > 0, "Donation amount must be greater than 0");
        require(_receiver != address(0), "Invalid receiver address");

        // Forward the funds directly to the receiver
        (bool success, ) = _receiver.call{value: msg.value}("");
        require(success, "Transfer to receiver failed");

        donations.push(
            DonationDetails({
                donor: msg.sender,
                receiver: _receiver,
                amount: msg.value,
                message: _message,
                timestamp: block.timestamp
            })
        );

        emit Donated(msg.sender, _receiver, msg.value, _message);
    }

    function getDonations() public view returns (DonationDetails[] memory) {
        return donations;
    }

    function withdraw() public {
        require(msg.sender == owner, "Only the owner can withdraw");
        uint256 balance = address(this).balance;
        require(balance > 0, "No funds to withdraw");

        (bool success, ) = owner.call{value: balance}("");
        require(success, "Withdrawal failed");

        emit Withdrawn(owner, balance);
    }
}
