import chalk from "chalk";
import { AccountSet, AccountSetAsfFlags, AccountSetTfFlags, AMMCreate, AMMDeposit, Client, OfferCreate, OfferCreateFlags, Payment, PaymentFlags, TrustSet, TrustSetFlags, xrpToDrops } from "xrpl";

function convertStringToHexPadded(str: string): string {
    // Convert string to hexadecimal
    let hex: string = "";
    for (let i = 0; i < str.length; i++) {
        const hexChar: string = str.charCodeAt(i).toString(16);
        hex += hexChar;
    }

    // Pad with zeros to ensure it's 40 characters long
    const paddedHex: string = hex.padEnd(40, "0");
    return paddedHex.toUpperCase(); // Typically, hex is handled in uppercase
}

export async function tokens() {
    const client = new Client("wss://s.altnet.rippletest.net:51233/");

    await client.connect();

    const { wallet: issuer, balance: issuerBalance } = await client.fundWallet();
    const { wallet: holder, balance: holderBalance } = await client.fundWallet();

    // Issuer
    console.log(`Issuer: ${issuer.address}`);
    console.log(`Issuer balance: ${issuerBalance} XRP`);

    // Holder
    console.log(`Holder: ${holder.address}`);
    console.log(`Holder balance: ${holderBalance} XRP`);

    // 1) Create the token: enable Default Ripple on the issuer so the currency can move.
    const accountSetTx: AccountSet = {
        Account: issuer.address,
        TransactionType: "AccountSet",
        SetFlag: AccountSetAsfFlags.asfDefaultRipple
    };

    const accountSetResult = await client.submitAndWait(accountSetTx, { wallet: issuer, autofill: true });

    if (accountSetResult.result.validated) {
        console.log(chalk.green(`✅ AccountSet transaction validated successfully: ${accountSetResult.result.hash}`));
    } else {
        console.log(chalk.red("❌ AccountSet transaction failed to validate."));
    }

    // 2) Create a trust line: the holder trusts the issuer for this currency.
    const trustSetTx: TrustSet = {
        // TODO: Fill in the TrustSet transaction details
        Account: holder.address,
        TransactionType: "TrustSet",
        LimitAmount: {
            currency: convertStringToHexPadded("MILAN"),
            issuer: issuer.address,
            value: "1000"
        }
    };

    const trustSetResult = await client.submitAndWait(trustSetTx, { wallet: holder, autofill: true });

    if (trustSetResult.result.validated) {
        console.log(chalk.green(`✅ TrustSet transaction validated successfully: ${trustSetResult.result.hash}`));
    } else {
        console.log(chalk.red("❌ TrustSet transaction failed to validate."));
    }

    // 3) Send the token: the issuer pays some of the currency to the holder.
    const paymentTx: Payment = {
        // TODO: a Payment from the issuer to the holder with an issued-currency Amount
        Account: issuer.address,
        TransactionType: "Payment",
        Destination: holder.address,
        Amount: {
            currency: convertStringToHexPadded("MILAN"),
            issuer: issuer.address,
            value: "100"
        }
    };
    const paymentResult = await client.submitAndWait(paymentTx, { wallet: issuer, autofill: true });

    if (paymentResult.result.validated) {
        console.log(chalk.green(`✅ Payment transaction validated successfully: ${paymentResult.result.hash}`));
    } else {
        console.log(chalk.red("❌ Payment transaction failed to validate."));
    }

    // // 4) Add it to an AMM: the issuer creates a token/XRP pool.
    // const ammCreateTx: AMMCreate = {
    //     // TODO: Fill in the AMMCreate transaction details
    // };

    // const ammCreateResult = await client.submitAndWait(ammCreateTx, { wallet: issuer, autofill: true });

    // if (ammCreateResult.result.validated) {
    //     console.log(chalk.green(`✅ AMMCreate transaction validated successfully: ${ammCreateResult.result.hash}`));
    // } else {
    //     console.log(chalk.red("❌ AMMCreate transaction failed to validate."));
    // }

    // // 5) Sell XRP for MILAN at the available market price.
    // const offerCreateTx: OfferCreate = {
    //     // TODO
    // };

    // const offerCreateResult = await client.submitAndWait(offerCreateTx, { wallet: holder, autofill: true });

    // if (offerCreateResult.result.validated) {
    //     console.log(chalk.green(`✅ OfferCreate transaction validated: ${offerCreateResult.result.hash}`));
    // } else {
    //     console.log(chalk.red("❌ OfferCreate transaction failed to validate."));
    // }

    // // 6) Swap XRP for MILAN with a self-payment using the default route.
    // const swapTx: Payment = {
    //     // TODO
    // };

    // const swapResult = await client.submitAndWait(swapTx, { wallet: holder, autofill: true });

    // if (swapResult.result.validated) {
    //     console.log(chalk.green(`✅ Swap Payment transaction validated: ${swapResult.result.hash}`));
    // } else {
    //     console.log(chalk.red("❌ Swap Payment transaction failed to validate."));
    // }

    await client.disconnect();
}
