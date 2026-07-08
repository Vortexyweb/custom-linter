# 🔍 Custom Linter | Linter Personalizado

> Um linter configurável para JavaScript/TypeScript com regras personalizadas para convenções de nomenclatura, estrutura de código e verificações de qualidade.

![Node.js](https://img.shields.io/badge/Node.js-339933?style=flat&logo=node.js&logoColor=white)
![License](https://img.shields.io/badge/License-MIT-yellow.svg)
![Version](https://img.shields.io/badge/Version-1.0.0-blue.svg)

---

## 🚀 O que é o Custom Linter?

Ferramenta de linting para JavaScript/TypeScript (`clint`) que aplica regras personalizadas para qualidade de código. Verifica convenções de nomenclatura, tamanho de funções, profundidade de aninhamento, variáveis não utilizadas e mais — com saída colorida e formatada no terminal.

## ⚡ Funcionalidades Principais

- 🔍 **8 Regras Integradas** — Cobrindo problemas comuns de qualidade de código
- 📝 **Convenções de Nomenclatura** — Exige camelCase para variáveis e PascalCase para classes
- 📏 **Tamanho de Função** — Número máximo configurável de linhas por função
- 🪆 **Profundidade de Aninhamento** — Previne código profundamente aninhado
- 🔒 **Verificações de Segurança** — Detecta uso de eval()
- 🎯 **Sem console.log** — Sinaliza instruções console em código de produção
- 🗑️ **Variáveis Não Utilizadas** — Detecta variáveis declaradas mas não usadas
- ⚙️ **Configurável** — Ative/desative regras e defina limites
- 📊 **Saída Rica** — Saída colorida no terminal com estatísticas resumidas
- 📄 **Saída JSON** — Saída legível por máquinas para integração CI/CD
- 🚀 **Zero Dependências** (além de chalk & commander)

## 🛠️ Regras Disponíveis

| Regra | Severidade | Descrição |
|-------|------------|-----------|
| `no-console-log` | ⚠️ Aviso | Detecta instruções console.log |
| `max-function-length` | ⚠️ Aviso | Funções que excedem o número máximo de linhas (padrão: 50) |
| `camelCase-variables` | ❌ Erro | Variáveis devem usar camelCase |
| `PascalCase-classes` | ❌ Erro | Classes devem usar PascalCase |
| `max-nesting-depth` | ⚠️ Aviso | Aninhamento além da profundidade máxima (padrão: 4) |
| `no-unused-vars` | ⚠️ Aviso | Variáveis declaradas mas não utilizadas |
| `no-eval` | ❌ Erro | eval() é um risco de segurança |
| `consistent-semicolons` | ⚠️ Aviso | Ponto e vírgula faltando |

## 🛠️ Tecnologias Utilizadas

- **Runtime:** Node.js
- **Linguagem:** JavaScript
- **Framework CLI:** Commander.js
- **Cores no Terminal:** Chalk

## 📦 Como Usar

### Lint de Arquivos

```bash
# Lint do diretório atual
node index.js lint

# Lint de arquivos específicos
node index.js lint src/index.js src/utils.js

# Lint de um diretório específico
node index.js lint src/
```

### Opções

```bash
# Saída detalhada com IDs das regras
node index.js lint src/ --verbose

# Saída em JSON
node index.js lint src/ --json

# Ativar apenas regras específicas
node index.js lint src/ --enable no-console-log no-eval

# Desativar regras específicas
node index.js lint src/ --disable max-function-length

# Definir limites personalizados
node index.js lint src/ --max-function-length 30 --max-nesting-depth 3
```

### Listar Regras

```bash
node index.js rules
```

### Criar Configuração

```bash
# Gerar .clintrc.json
node index.js init
```

## 🔧 Como Instalar e Rodar Localmente

1. Clone o repositório

```bash
git clone https://github.com/nyox/custom-linter.git
cd custom-linter
```

2. Instale as dependências

```bash
npm install
```

3. Rodar o projeto

```bash
node index.js lint src/
```

Opcionalmente, vincule globalmente:

```bash
npm link
```

## 📁 Estrutura do Projeto

```
custom-linter/
├── index.js          # Motor do linter + CLI
├── package.json      # Dependências
└── README.md         # Este arquivo
```

## 📜 Licença

Este projeto está licenciado sob a Licença MIT — veja o arquivo [LICENSE](LICENSE) para detalhes.

---

Feito com ❤️ por **Nyox**
