import chalk from "chalk";
import { AccountSet, AccountSetAsfFlags, AccountSetTfFlags, AMMCreate, AMMDeposit, Client, TrustSet, TrustSetFlags, xrpToDrops } from "xrpl";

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

    // Enable Rippling on the issuer account
    const accountSetTx: AccountSet = {
        // TODO: Fill in the AccountSet transaction details
    };

    const accountSetResult = await client.submitAndWait(accountSetTx, { wallet: issuer, autofill: true });

    if (accountSetResult.result.validated) {
        console.log(chalk.green(`✅ AccountSet transaction validated successfully: ${accountSetResult.result.hash}`));
    } else {
        console.log(chalk.red("❌ AccountSet transaction failed to validate."));
    }

    // Create TrustLine from holder to issuer
    const trustSetTx: TrustSet = {
        // TODO: Fill in the TrustSet transaction details
    };

    const trustSetResult = await client.submitAndWait(trustSetTx, { wallet: holder, autofill: true });

    if (trustSetResult.result.validated) {
        console.log(chalk.green(`✅ TrustSet transaction validated successfully: ${trustSetResult.result.hash}`));
    } else {
        console.log(chalk.red("❌ TrustSet transaction failed to validate."));
    }

    // Create AMM Pool
    const ammCreateTx: AMMCreate = {
        // TODO: Fill in the AMMCreate transaction details
    };

    const ammCreateResult = await client.submitAndWait(ammCreateTx, { wallet: issuer, autofill: true });

    if (ammCreateResult.result.validated) {
        console.log(chalk.green(`✅ AMMCreate transaction validated successfully: ${ammCreateResult.result.hash}`));
    } else {
        console.log(chalk.red("❌ AMMCreate transaction failed to validate."));
    }

    await client.disconnect();
}
