#!/usr/bin/env node

const { Command } = require("commander");
const fs = require("fs");
const path = require("path");
const chalk = require("chalk");

const program = new Command();

// ─── Rule Definitions ────────────────────────────────────────────────────────
const RULES = {
  "no-console-log": {
    name: "No console.log in production",
    description: "Detects console.log statements that shouldn't be in production code",
    severity: "warning",
    defaultEnabled: true,
    check(content, filePath) {
      const issues = [];
      const lines = content.split("\n");
      lines.forEach((line, i) => {
        if (/console\.(log|info|warn|error|debug)\s*\(/.test(line)) {
          // Allow if file has a suppress comment
          if (line.includes("// eslint-disable") || line.includes("// nolint")) return;
          issues.push({
            line: i + 1,
            message: `Found ${line.trim().match(/console\.\w+/)?.[0] || "console statement"} — consider using a logger or removing`,
            severity: "warning",
          });
        }
      });
      return issues;
    },
  },

  "max-function-length": {
    name: "Max function length",
    description: "Functions should not exceed a maximum number of lines",
    severity: "warning",
    defaultEnabled: true,
    maxLines: 50,
    check(content, filePath, ruleConfig) {
      const issues = [];
      const maxLines = ruleConfig.maxLines || 50;
      const lines = content.split("\n");

      let funcStart = -1;
      let funcName = "";
      let braceCount = 0;
      let inFunction = false;

      lines.forEach((line, i) => {
        const trimmed = line.trim();

        // Detect function declarations
        const funcMatch = trimmed.match(
          /^(?:export\s+)?(?:async\s+)?(?:function|const\s+\w+\s*=\s*(?:async\s+)?(?:function|\())/
        );

        if (funcMatch && !inFunction) {
          funcStart = i;
          const nameMatch = trimmed.match(/(?:function\s+(\w+)|(?:const|let|var)\s+(\w+))/);
          funcName = nameMatch?.[1] || nameMatch?.[2] || "anonymous";
          inFunction = true;
          braceCount = 0;
        }

        if (inFunction) {
          braceCount += (line.match(/\{/g) || []).length;
          braceCount -= (line.match(/\}/g) || []).length;

          if (braceCount <= 0 && funcStart !== -1 && i > funcStart) {
            const length = i - funcStart + 1;
            if (length > maxLines) {
              issues.push({
                line: funcStart + 1,
                message: `Function "${funcName}" is ${length} lines (max: ${maxLines})`,
                severity: "warning",
              });
            }
            inFunction = false;
            funcStart = -1;
          }
        }
      });

      return issues;
    },
  },

  "camelCase-variables": {
    name: "camelCase variable names",
    description: "Variables and functions should use camelCase naming",
    severity: "error",
    defaultEnabled: true,
    check(content, filePath) {
      const issues = [];
      const lines = content.split("\n");

      lines.forEach((line, i) => {
        // Skip comments, strings, imports
        const trimmed = line.trim();
        if (trimmed.startsWith("//") || trimmed.startsWith("*") || trimmed.startsWith("import ")) return;

        // Check variable declarations
        const varMatch = trimmed.match(/(?:const|let|var)\s+(\w+)/);
        if (varMatch) {
          const name = varMatch[1];
          // Skip constants (UPPER_CASE), class names, destructuring, private
          if (/^[A-Z_]+$/.test(name) || /^[A-Z]/.test(name) || name.startsWith("_")) return;
          if (/[A-Z]/.test(name) && /[a-z]/.test(name) && !name.startsWith("_")) {
            // This is camelCase — good
          } else if (name.includes("_") && !name.startsWith("_")) {
            issues.push({
              line: i + 1,
              message: `Variable "${name}" should use camelCase (found snake_case)`,
              severity: "error",
            });
          }
        }

        // Check function declarations
        const funcMatch = trimmed.match(/(?:function|const|let)\s+(\w+)\s*(?:=\s*(?:async\s+)?function|\()/);
        if (funcMatch) {
          const name = funcMatch[1];
          if (/^[A-Z]/.test(name)) return; // PascalCase is for classes
          if (name.includes("_") && !name.startsWith("_")) {
            issues.push({
              line: i + 1,
              message: `Function "${name}" should use camelCase (found snake_case)`,
              severity: "error",
            });
          }
        }
      });

      return issues;
    },
  },

  "PascalCase-classes": {
    name: "PascalCase class names",
    description: "Classes and constructors should use PascalCase naming",
    severity: "error",
    defaultEnabled: true,
    check(content, filePath) {
      const issues = [];
      const lines = content.split("\n");

      lines.forEach((line, i) => {
        const trimmed = line.trim();
        if (trimmed.startsWith("//") || trimmed.startsWith("*")) return;

        const classMatch = trimmed.match(/class\s+(\w+)/);
        if (classMatch) {
          const name = classMatch[1];
          if (!/^[A-Z]/.test(name)) {
            issues.push({
              line: i + 1,
              message: `Class "${name}" should start with PascalCase`,
              severity: "error",
            });
          }
        }
      });

      return issues;
    },
  },

  "max-nesting-depth": {
    name: "Max nesting depth",
    description: "Code should not be nested beyond a maximum depth",
    severity: "warning",
    defaultEnabled: true,
    maxDepth: 4,
    check(content, filePath, ruleConfig) {
      const issues = [];
      const maxDepth = ruleConfig.maxDepth || 4;
      const lines = content.split("\n");
      let depth = 0;

      lines.forEach((line, i) => {
        const opens = (line.match(/\{/g) || []).length;
        const closes = (line.match(/\}/g) || []).length;

        depth += opens;

        if (depth > maxDepth) {
          issues.push({
            line: i + 1,
            message: `Nesting depth ${depth} exceeds maximum of ${maxDepth}`,
            severity: "warning",
          });
        }

        depth -= closes;
      });

      return issues;
    },
  },

  "no-unused-vars": {
    name: "No unused variables",
    description: "Detects variables that are declared but never used",
    severity: "warning",
    defaultEnabled: true,
    check(content, filePath) {
      const issues = [];
      const lines = content.split("\n");

      // Simple heuristic: check for const/let declarations where the name
      // doesn't appear elsewhere in the file
      lines.forEach((line, i) => {
        const trimmed = line.trim();
        if (trimmed.startsWith("//") || trimmed.startsWith("*") || trimmed.startsWith("import ")) return;

        const match = trimmed.match(/^(?:const|let)\s+(\w+)\s*=/);
        if (match) {
          const name = match[1];
          // Count occurrences in entire file
          const regex = new RegExp(`\\b${name}\\b`, "g");
          const count = (content.match(regex) || []).length;

          if (count === 1) {
            issues.push({
              line: i + 1,
              message: `Variable "${name}" is declared but never used`,
              severity: "warning",
            });
          }
        }
      });

      return issues;
    },
  },

  "no-eval": {
    name: "No eval()",
    description: "eval() should not be used in production code",
    severity: "error",
    defaultEnabled: true,
    check(content, filePath) {
      const issues = [];
      const lines = content.split("\n");

      lines.forEach((line, i) => {
        if (/\beval\s*\(/.test(line) && !line.includes("// nolint")) {
          issues.push({
            line: i + 1,
            message: "eval() is a security risk and should not be used",
            severity: "error",
          });
        }
      });

      return issues;
    },
  },

  "consistent-semicolons": {
    name: "Consistent semicolons",
    description: "All statements should end with semicolons",
    severity: "warning",
    defaultEnabled: true,
    check(content, filePath) {
      const issues = [];
      const lines = content.split("\n");

      lines.forEach((line, i) => {
        const trimmed = line.trim();
        if (!trimmed || trimmed.startsWith("//") || trimmed.startsWith("*")) return;
        if (trimmed.endsWith("{") || trimmed.endsWith("}") || trimmed.endsWith(",")) return;
        if (trimmed.startsWith("export") && !trimmed.endsWith(";")) {
          issues.push({
            line: i + 1,
            message: "Missing semicolon at end of statement",
            severity: "warning",
          });
        }
      });

      return issues;
    },
  },
};

// ─── Linter Engine ───────────────────────────────────────────────────────────
class Linter {
  constructor(options = {}) {
    this.rules = { ...RULES };
    this.disabledRules = new Set(options.disable || []);
    this.enabledRules = new Set(options.enable || []);
    this.severity = options.severity || "all";

    // Apply rule config overrides
    if (options.maxFunctionLength) RULES["max-function-length"].maxLines = options.maxFunctionLength;
    if (options.maxNestingDepth) RULES["max-nesting-depth"].maxDepth = options.maxNestingDepth;
  }

  isRuleEnabled(ruleId) {
    if (this.disabledRules.has(ruleId)) return false;
    if (this.enabledRules.size > 0) return this.enabledRules.has(ruleId);
    return this.rules[ruleId]?.defaultEnabled !== false;
  }

  lintFile(filePath) {
    let content;
    try {
      content = fs.readFileSync(filePath, "utf-8");
    } catch {
      return [{ file: filePath, issues: [{ line: 0, message: "Could not read file", severity: "error" }] }];
    }

    const issues = [];

    for (const [ruleId, rule] of Object.entries(this.rules)) {
      if (!this.isRuleEnabled(ruleId)) continue;

      const ruleIssues = rule.check(content, filePath, rule);
      ruleIssues.forEach((issue) => {
        issues.push({ ...issue, rule: ruleId, ruleName: rule.name });
      });
    }

    return [{ file: filePath, issues }];
  }

  lintDirectory(dirPath, extensions = [".js", ".ts", ".jsx", ".tsx"]) {
    const results = [];

    const walk = (dir) => {
      try {
        const entries = fs.readdirSync(dir, { withFileTypes: true });
        for (const entry of entries) {
          const fullPath = path.join(dir, entry.name);
          if (entry.isDirectory()) {
            if (entry.name === "node_modules" || entry.name === ".git" || entry.name === "dist") continue;
            walk(fullPath);
          } else if (extensions.some((ext) => entry.name.endsWith(ext))) {
            results.push(...this.lintFile(fullPath));
          }
        }
      } catch {
        // Skip inaccessible directories
      }
    };

    walk(dirPath);
    return results;
  }
}

// ─── Output Formatter ────────────────────────────────────────────────────────
function formatResults(results, options = {}) {
  const { verbose = false, json = false } = options;
  let totalErrors = 0;
  let totalWarnings = 0;
  let filesWithIssues = 0;

  if (json) {
    console.log(JSON.stringify(results, null, 2));
    return;
  }

  results.forEach(({ file, issues }) => {
    if (issues.length === 0) return;
    filesWithIssues++;

    const relPath = path.relative(process.cwd(), file);
    console.log(chalk.bold(`\n📄 ${relPath}`));

    issues.forEach((issue) => {
      const icon = issue.severity === "error" ? "❌" : "⚠️ ";
      const color = issue.severity === "error" ? chalk.red : chalk.yellow;
      const lineInfo = issue.line > 0 ? chalk.dim(`:${issue.line}`) : "";
      const ruleInfo = verbose ? chalk.dim(` [${issue.rule}]`) : "";

      console.log(color(`  ${icon} ${lineInfo} ${issue.message}${ruleInfo}`));

      if (issue.severity === "error") totalErrors++;
      else totalWarnings++;
    });
  });

  // Summary
  console.log(chalk.bold("\n" + "═".repeat(50)));
  console.log(chalk.bold("  📊 Lint Summary"));
  console.log("═".repeat(50));
  console.log(`  📁 Files scanned: ${results.length}`);
  console.log(`  📄 Files with issues: ${filesWithIssues}`);

  if (totalErrors > 0) {
    console.log(chalk.red(`  ❌ Errors: ${totalErrors}`));
  } else {
    console.log(chalk.green(`  ❌ Errors: 0`));
  }

  if (totalWarnings > 0) {
    console.log(chalk.yellow(`  ⚠️  Warnings: ${totalWarnings}`));
  } else {
    console.log(chalk.green(`  ⚠️  Warnings: 0`));
  }

  console.log("═".repeat(50));

  if (totalErrors === 0 && totalWarnings === 0) {
    console.log(chalk.green.bold("\n  ✅ All clean! No issues found.\n"));
  }

  return { errors: totalErrors, warnings: totalWarnings };
}

// ─── CLI ─────────────────────────────────────────────────────────────────────
program
  .name("clint")
  .description("🔍 Custom JavaScript/TypeScript linter")
  .version("1.0.0");

program
  .command("lint [paths...]")
  .description("Lint files or directories")
  .option("-e, --enable <rules...>", "Enable specific rules only")
  .option("-d, --disable <rules...>", "Disable specific rules")
  .option("-s, --severity <level>", "Filter by severity (error, warning)")
  .option("--max-function-length <n>", "Max function length in lines", "50")
  .option("--max-nesting-depth <n>", "Max nesting depth", "4")
  .option("-v, --verbose", "Show rule IDs")
  .option("--json", "Output as JSON")
  .action((paths, options) => {
    const linter = new Linter({
      enable: options.enable,
      disable: options.disable,
      severity: options.severity,
      maxFunctionLength: parseInt(options.maxFunctionLength),
      maxNestingDepth: parseInt(options.maxNestingDepth),
    });

    const targetPaths = paths.length > 0 ? paths : ["."];
    let allResults = [];

    targetPaths.forEach((p) => {
      const fullPath = path.resolve(p);
      if (!fs.existsSync(fullPath)) {
        console.error(chalk.red(`❌ Path not found: ${p}`));
        return;
      }

      const stat = fs.statSync(fullPath);
      if (stat.isFile()) {
        allResults.push(...linter.lintFile(fullPath));
      } else {
        allResults.push(...linter.lintDirectory(fullPath));
      }
    });

    const summary = formatResults(allResults, { verbose: options.verbose, json: options.json });
    if (summary && summary.errors > 0) process.exit(1);
  });

program
  .command("rules")
  .description("List all available rules")
  .action(() => {
    console.log(chalk.bold.cyan("\n  📋 Available Rules\n"));

    Object.entries(RULES).forEach(([id, rule]) => {
      const enabled = rule.defaultEnabled ? chalk.green("ON") : chalk.dim("OFF");
      const sevColor = rule.severity === "error" ? chalk.red : chalk.yellow;

      console.log(chalk.bold(`  ${id}`));
      console.log(`    ${chalk.dim(rule.description)}`);
      console.log(`    Severity: ${sevColor(rule.severity)} | Default: ${enabled}`);
      console.log("");
    });
  });

program
  .command("init")
  .description("Create a .clintrc configuration file")
  .action(() => {
    const config = {
      rules: {},
      maxFunctionLength: 50,
      maxNestingDepth: 4,
    };

    Object.keys(RULES).forEach((id) => {
      config.rules[id] = RULES[id].defaultEnabled;
    });

    const configPath = path.join(process.cwd(), ".clintrc.json");
    fs.writeFileSync(configPath, JSON.stringify(config, null, 2));
    console.log(chalk.green(`\n✅ Created ${configPath}\n`));
  });

program.parse();
