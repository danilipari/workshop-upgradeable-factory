# Workshop Upgradeable Contracts & Factory

## Setup

```bash
npm install
```

Crea un file `.env` con:
- `PRIVATE_KEY` - chiave privata wallet (senza 0x)
- `POLYGONSCAN_API_KEY` - API key per verificare i contratti

## Comandi

```bash
# Test
npm test
npm run compile

# Deploy locale
npm run deploy:notarization
npm run deploy:factory
npm run deploy:clone-factory

# Deploy testnet
npm run deploy:notarization:amoy
npm run deploy:factory:amoy
npm run deploy:clone-factory:amoy

npm run deploy:notarization:sepolia
npm run deploy:factory:sepolia
npm run deploy:clone-factory:sepolia
```

## Upgrade

```bash
# 1. Deploy V1
npm run deploy:notarization

# 2. Salva PROXY_ADDRESS dall'output
export PROXY_ADDRESS=0x...

# 3. Upgrade a V2
npm run upgrade:notarization
```

## Cosa c'è

**Upgradeable (UUPS):**
- NotarizationV1 - salva hash documenti
- NotarizationV2 - aggiunge timestamp e autore

**Factory:**
- NFTFactory - deploy standard (~2-3M gas)
- NFTCloneFactory - minimal proxy EIP-1167 (~200k gas)

## Note

- UUPS: upgrade logic nell'implementazione
- V2 aggiunge variabili storage
- Clone factory risparmia ~10x gas
