// Example: using sc-access-auditor as a library instead of the CLI.
// Run with: node examples/scan-example.js
import "dotenv/config";
import { auditContract } from "../src/index.js";

const ADDRESS = "0x0000000000000000000000000000000000dEaD"; // replace with a real contract
const CHAIN = "ethereum";

const result = await auditContract(ADDRESS, CHAIN);
console.log(JSON.stringify(result, null, 2));
