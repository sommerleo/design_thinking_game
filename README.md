# Boardgame Prototype

Protótipo front-end de jogo de tabuleiro criado com Svelte, Vite, TypeScript e Konva.

## Requisitos

- Node.js 18+
- npm 8+

## Instalação

```bash
npm install
```

## Desenvolvimento

```bash
npm run dev
```

## Build de produção

```bash
npm run build
```

O build final fica em `dist/` e pode ser servido como site estático em uma VM com Nginx.

## Funcionalidades da primeira versão

- Tabuleiro 2D em grade
- Peças renderizadas em canvas com Konva
- Seleção de peça e destaque de movimentos válidos
- Movimento por clique ou drag-and-drop
- Alternância de turno entre dois jogadores
- Painel de status
- Salvamento e carregamento com `localStorage`
- Reset da partida
- Exportação e importação do estado em JSON
