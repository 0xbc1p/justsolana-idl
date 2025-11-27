# JustSolanaIDL

> **Remix IDE for Solana** - Interact with Solana Anchor programs using IDL

[![Solana](https://img.shields.io/badge/Solana-black?logo=solana&logoColor=14F195)](https://solana.com)
[![Anchor](https://img.shields.io/badge/Anchor-0.30+-blue)](https://www.anchor-lang.com/)
[![Next.js](https://img.shields.io/badge/Next.js-14-black)](https://nextjs.org)
[![License](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)

## What is JustSolanaIDL?

JustSolanaIDL is a web-based tool for Solana developers - similar to what [Remix IDE](https://remix.ethereum.org/) is for Ethereum. Load any Anchor program's IDL and instantly interact with it.

**No code required. Just load IDL and execute.**

## Features

| Feature | Description |
|---------|-------------|
| **Load IDL** | Upload JSON, fetch from chain, or paste directly |
| **Execute Instructions** | Auto-generated forms with type validation |
| **Decode Accounts** | View and decode on-chain account data |
| **Derive PDAs** | Automatic PDA derivation with seed detection |
| **Multi-Network** | Mainnet, Devnet, or custom RPC |
| **Wallet Support** | Phantom, Solflare, Backpack, etc. |

## Quick Start

```bash
# Install dependencies
npm install

# Run development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

## How to Use

1. **Connect** your Solana wallet
2. **Load** IDL (upload file, fetch by address, or paste JSON)
3. **Select** an instruction from the list
4. **Fill** in accounts and arguments
5. **Execute** and view transaction result

## Supported IDL Formats

- Anchor 0.30+ (new format with `address` field)
- Legacy Anchor IDL (pre-0.30)

## Tech Stack

- **Frontend**: Next.js 14, React, TypeScript
- **Styling**: Tailwind CSS
- **Blockchain**: @solana/web3.js, @coral-xyz/anchor
- **Wallet**: @solana/wallet-adapter-react

## Deploy

Deploy to Vercel with one click:

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/0xbc1p/justsolana-idl)

## Contributing

Contributions are welcome! Feel free to open issues or submit PRs.

## License

MIT

---

### Tags

`solana` `anchor` `idl` `remix-ide` `web3` `blockchain` `dapp` `smart-contract` `pda` `devtools` `solana-explorer` `anchor-idl` `program-debugger` `defi-tools` `solana-development`

**Keywords**: Remix for Solana, Solana Remix IDE, Anchor IDL Explorer, Solana Program Interaction, Solana Contract Debugger, Web3 Developer Tools, Solana DApp Tools
