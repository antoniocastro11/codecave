# Contribuindo com o codecave

Obrigado pelo interesse! Bugs, ideias e pull requests são bem-vindos.

## Reportar um bug ou sugerir algo

Abra uma issue dizendo o que você fez, o que esperava e o que aconteceu. Inclua o modo de execução (Docker prod, Docker dev ou `npm run dev`) e o log, se houver (`docker logs codecave`).

Antes de colar logs ou capturas, remova caminhos, nomes de arquivos e trechos das suas notas que sejam privados.

## Rodar o projeto

Veja a seção [Desenvolvimento](README.md#desenvolvimento) do README.

## Enviar um pull request

1. Faça um fork e crie um branch a partir de `main`.
2. Faça uma mudança por pull request.
3. Antes de enviar, confira que passam:
   ```bash
   npx astro check
   node --test server/*.test.mjs
   npm run build
   ```
4. Descreva o que mudou e por quê. Se mexer na interface, anexe uma captura de tela.

## Diretrizes

- Commits no padrão `feat:`, `fix:`, `docs:`, em português.
- Textos da interface em português.
- Prefira recursos nativos e o que já existe no projeto a uma dependência nova.
- Privacidade em primeiro lugar: nada de telemetria nem de chamadas a serviços externos.
- Mudanças em `server/` precisam manter o seletor restrito a `BROWSE_ROOT` e vir com teste.
- Cores seguem os tokens de `src/styles/global.css`.
