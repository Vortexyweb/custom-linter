# 🔍 Custom Linter

> A configurable JavaScript/TypeScript linter with custom rules for naming conventions, code structure, and quality checks.

![Node.js](https://img.shields.io/badge/Node.js-339933?style=flat&logo=node.js&logoColor=white)
![License](https://img.shields.io/badge/License-MIT-yellow.svg)
![Version](https://img.shields.io/badge/Version-1.0.0-blue.svg)

---

## 📖 Description

Custom Linter (`clint`) is a JavaScript/TypeScript linting tool that enforces custom rules for code quality. It checks for naming conventions, function length, nesting depth, unused variables, and more — with beautiful colored terminal output.

## ✨ Features

- 🔍 **8 Built-in Rules** — Covering common code quality issues
- 📝 **Naming Conventions** — Enforce camelCase for variables, PascalCase for classes
- 📏 **Function Length** — Configurable maximum function line count
- 🪆 **Nesting Depth** — Prevent deeply nested code
- 🔒 **Security Checks** — Detect eval() usage
- 🎯 **No console.log** — Flag console statements in production code
- 🗑️ **Unused Variables** — Detect declared but unused variables
- ⚙️ **Configurable** — Enable/disable rules, set thresholds
- 📊 **Rich Output** — Colored terminal output with summary statistics
- 📄 **JSON Output** — Machine-readable output for CI/CD integration
- 🚀 **Zero Dependencies** (beyond chalk & commander)

## 🛠️ Available Rules

| Rule | Severity | Description |
|------|----------|-------------|
| `no-console-log` | ⚠️ Warning | Detects console.log statements |
| `max-function-length` | ⚠️ Warning | Functions exceeding max lines (default: 50) |
| `camelCase-variables` | ❌ Error | Variables must use camelCase |
| `PascalCase-classes` | ❌ Error | Classes must use PascalCase |
| `max-nesting-depth` | ⚠️ Warning | Nesting beyond max depth (default: 4) |
| `no-unused-vars` | ⚠️ Warning | Declared but unused variables |
| `no-eval` | ❌ Error | eval() is a security risk |
| `consistent-semicolons` | ⚠️ Warning | Missing semicolons |

## 🛠️ Technologies

- **Runtime:** Node.js
- **Language:** JavaScript
- **CLI Framework:** Commander.js
- **Terminal Colors:** Chalk

## 📦 Installation

```bash
# Clone the repository
git clone https://github.com/nyox/custom-linter.git
cd custom-linter

# Install dependencies
npm install

# Link globally (optional)
npm link
```

## 🚀 Usage

### Lint Files
```bash
# Lint current directory
node index.js lint

# Lint specific files
node index.js lint src/index.js src/utils.js

# Lint specific directory
node index.js lint src/
```

### Options
```bash
# Show verbose output with rule IDs
node index.js lint src/ --verbose

# Output as JSON
node index.js lint src/ --json

# Enable only specific rules
node index.js lint src/ --enable no-console-log no-eval

# Disable specific rules
node index.js lint src/ --disable max-function-length

# Set custom thresholds
node index.js lint src/ --max-function-length 30 --max-nesting-depth 3
```

### List Rules
```bash
node index.js rules
```

### Create Config
```bash
# Generate .clintrc.json
node index.js init
```

## 📁 Project Structure

```
custom-linter/
├── index.js          # Linter engine + CLI
├── package.json      # Dependencies
└── README.md         # This file
```

## 📜 License

This project is licensed under the MIT License — see the [LICENSE](LICENSE) file for details.

---

Made with ❤️ by **Nyox**
