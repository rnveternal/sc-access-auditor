import chalk from "chalk";
import { CHAINS } from "../chains/chains.config.js";

const WIDTH = 64;
const WATERMARK = "RNVETERNAL";

const LEVEL_STYLE = {
  HIGH: { color: chalk.bgRed.white.bold, icon: "🔴" },
  MEDIUM: { color: chalk.bgYellow.black.bold, icon: "🟡" },
  LOW: { color: chalk.bgBlue.white.bold, icon: "🔵" },
  MINIMAL: { color: chalk.bgGreen.black.bold, icon: "🟢" },
};

const top = () => chalk.dim("╭" + "─".repeat(WIDTH - 2) + "╮");
const bottom = () => chalk.dim("╰" + "─".repeat(WIDTH - 2) + "╯");
const divider = () => chalk.dim("├" + "─".repeat(WIDTH - 2) + "┤");

// Pads visible text to a fixed inner width, ignoring ANSI color codes
// so chalk-colored strings still align in the box.
function row(text = "") {
  // eslint-disable-next-line no-control-regex
  const visibleLength = text.replace(/\x1b\[[0-9;]*m/g, "").length;
  const pad = Math.max(0, WIDTH - 4 - visibleLength);
  return chalk.dim("│ ") + text + " ".repeat(pad) + chalk.dim(" │");
}

function label(name, value) {
  return `${chalk.dim(name.padEnd(17))}${value}`;
}

/**
 * Prints a human-readable, boxed audit report to the terminal.
 */
export function printReport({ address, chain, owner, ownerType, multisig, timelock, proxy, verification, risk }) {
  const explorer = CHAINS[chain]?.explorer ?? null;

  console.log("");
  console.log(top());
  console.log(row(chalk.bold.cyan(" ⛓  Access-Control Audit")));
  console.log(row(chalk.dim(address)));
  console.log(
    row(
      chalk.dim(`Chain: `) +
        chalk.white(chain) +
        (explorer ? chalk.dim(`  ·  ${explorer}`) : "")
    )
  );
  console.log(divider());

  console.log(
    row(label("Owner pattern:", owner.pattern ?? chalk.dim("not detected")))
  );
  console.log(
    row(
      label(
        "Owner address:",
        owner.renounced
          ? chalk.green("renounced (0x000...000)")
          : owner.ownerAddress ?? chalk.dim("n/a")
      )
    )
  );
  console.log(
    row(label("Owner type:", owner.renounced ? chalk.green("none (renounced)") : ownerType))
  );

  console.log(
    row(
      label(
        "Multisig:",
        multisig.isMultisig
          ? chalk.green(`yes`) + chalk.dim(` (${multisig.threshold}-of-${multisig.ownerCount})`)
          : chalk.dim("no")
      )
    )
  );

  console.log(
    row(
      label(
        "Timelock:",
        timelock.hasTimelock
          ? chalk.green("yes") + chalk.dim(` (${timelock.minDelayHuman})`)
          : chalk.dim("no")
      )
    )
  );

  if (proxy?.isProxy) {
    console.log(
      row(
        label(
          "Proxy:",
          chalk.yellow("yes") + chalk.dim(` (${proxy.standard})`)
        )
      )
    );
    if (proxy.admin) {
      console.log(row(label("Proxy admin:", proxy.admin)));
    }
  } else {
    console.log(row(label("Proxy:", chalk.dim("no"))));
  }

  if (verification) {
    if (verification.verified) {
      console.log(
        row(
          label(
            "Verified source:",
            chalk.green("yes") + chalk.dim(` (${verification.contractName ?? "unnamed"})`)
          )
        )
      );
    } else if (verification.reason === "NO_API_KEY") {
      console.log(row(label("Verified source:", chalk.dim("skipped (no ETHERSCAN_API_KEY set)"))));
    } else {
      console.log(row(label("Verified source:", chalk.dim("no"))));
    }
  }

  console.log(divider());

  const style = LEVEL_STYLE[risk.level] ?? { color: chalk.white, icon: "⚪" };
  const badge = style.color(` ${risk.level} `);
  console.log(row(label("Risk score:", `${chalk.bold(risk.score)}/100  ${style.icon} ${badge}`)));

  console.log(divider());

  if (risk.findings.length === 0) {
    console.log(row(chalk.green("✓ No access-control red flags detected (v1 heuristics).")));
  } else {
    console.log(row(chalk.bold(`Findings (${risk.findings.length}):`)));
    for (const finding of risk.findings) {
      console.log(row(""));
      console.log(row(chalk.yellow("•") + " " + chalk.bold(finding.id) + chalk.dim(` (+${finding.weight})`)));
      wrapText(finding.description, WIDTH - 6).forEach((l) => console.log(row("  " + chalk.dim(l))));
    }
  }

  console.log(divider());
  wrapText(
    "v1 heuristic scan only — not a substitute for a full manual audit. See README for limitations.",
    WIDTH - 4
  ).forEach((l) => console.log(row(chalk.dim(l))));

  console.log(divider());
  console.log(row(chalk.dim("Powered by ") + chalk.bold.magenta(WATERMARK)));
  console.log(bottom());
  console.log("");
}

// Simple greedy word-wrap so long descriptions still fit inside the box.
function wrapText(text, maxWidth) {
  const words = text.split(" ");
  const lines = [];
  let current = "";

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (candidate.length > maxWidth) {
      if (current) lines.push(current);
      current = word;
    } else {
      current = candidate;
    }
  }
  if (current) lines.push(current);
  return lines;
}
