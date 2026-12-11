import { Client, convertStringToHex, Payment, xrpToDrops } from "xrpl";

export async function payment() {
    const client = new Client("wss://s.altnet.rippletest.net:51233/");

    await client.connect();

    const { wallet: senderWallet, balance: senderBalance } = await client.fundWallet();
    const { wallet: receiverWallet, balance: receiverBalance } = await client.fundWallet();

    // Sender
    console.log(`Sender: ${senderWallet.address}`);
    console.log(`Sender balance: ${senderBalance} XRP`);

    // Receiver
    console.log(`Receiver: ${receiverWallet.address}`);
    console.log(`Receiver Balance: ${receiverBalance} XRP`);

    const paymentTx: Payment = {
        Account: senderWallet.address,
        TransactionType: "Payment",
        Destination: receiverWallet.address,
        Amount: xrpToDrops("10")
    }

    const paymentResult = await client.submitAndWait(paymentTx, { wallet: senderWallet, autofill: true });

    if(paymentResult.result.validated) {
        console.log(`✅ Payment transaction validated successfully: ${paymentResult.result.hash}`);
    } else {
        console.log("❌ Payment transaction failed to validate.");
    }

    await client.disconnect();
}
