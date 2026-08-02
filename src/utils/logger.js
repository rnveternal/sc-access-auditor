import chalk from "chalk";

export const logger = {
  info: (msg) => console.log(chalk.cyan(msg)),
  warn: (msg) => console.log(chalk.yellow(`⚠ ${msg}`)),
  error: (msg) => console.log(chalk.red(`✖ ${msg}`)),
  success: (msg) => console.log(chalk.green(`✓ ${msg}`)),
  dim: (msg) => console.log(chalk.dim(msg)),
  banner: () => {
    console.log(
      chalk.bold.cyan("\nsc-access-auditor") +
        chalk.dim("  ·  access-control & admin-key risk scanner  ·  ") +
        chalk.bold.magenta("RNVETERNAL") +
        "\n"
    );
  },
};
