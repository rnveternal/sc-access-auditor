#!/usr/bin/env node
import "dotenv/config";
import { writeFile } from "node:fs/promises";
import { Command } from "commander";
import { ethers } from "ethers";
import { auditContract } from "./index.js";
import { printReport } from "./report/reportFormatter.js";
import { formatResult } from "./export/exportFormatter.js";
import { listChainKeys } from "./chains/chains.config.js";
import { logger } from "./utils/logger.js";

const program = new Command();

program
  .name("sc-audit")
  .description(
    "Open-source access-control & admin-key risk auditor for smart contracts."
  )
  .version("0.1.0");

logger.banner();

program
  .command("scan <address>")
  .description("Audit a contract's ownership/multisig/timelock/proxy setup")
  .option(
    "-c, --chain <chain>",
    `chain to scan (${listChainKeys().join(", ")})`,
    "ethereum"
  )
  .option(
    "-f, --format <format>",
    "export format for --out (json, csv)",
    "json"
  )
  .option(
    "-o, --out <path>",
    "write the result to a file instead of (or in addition to) the terminal report"
  )
  .action(async (address, options) => {
    if (!ethers.isAddress(address)) {
      logger.error(`"${address}" is not a valid address.`);
      process.exit(1);
    }

    if (options.out && !["json", "csv"].includes(options.format)) {
      logger.error(`Invalid --format "${options.format}" (expected "json" or "csv").`);
      process.exit(1);
    }

    try {
      logger.dim(`Scanning ${address} on ${options.chain}...\n`);
      const result = await auditContract(address, options.chain);
      printReport(result);

      if (options.out) {
        const serialized = formatResult(result, options.format);
        await writeFile(options.out, serialized, "utf-8");
        logger.success(`Exported ${options.format.toUpperCase()} to ${options.out}`);
      }
    } catch (err) {
      logger.error(`Scan failed: ${err.message}`);
      process.exit(1);
    }
  });

program.parse();
