# codecave

Hub pessoal de aprendizado. Self-hosted, privacy-first, open-source.
Caderno de notas, exercícios de programação e whiteboards Excalidraw, lidos direto de pastas do seu computador, com um painel de atividade estilo GitHub.

**Stack:** Astro 7 · Tailwind 4 · TypeScript (strict) · React + MDX · Excalidraw · Docker

## Instalação (Docker)

```bash
git clone <este-repo> codecave && cd codecave
cp .env.example .env            # obrigatório: as escolhas da tela são salvas nele
docker compose up -d --build
```

Abra **http://localhost:48080**. O container usa `restart: unless-stopped`, então volta junto com o Docker depois de reiniciar o computador, sempre na mesma porta.

Para atualizar: `git pull && docker compose up -d --build`.

## Primeiro acesso

Na página inicial, defina seu nome e escolha as pastas. Cada uma é independente:

| Pasta       | O que aparece                                                      |
| ----------- | ------------------------------------------------------------------ |
| Anotações   | `.md` e `.mdx`, incluindo subpastas                                |
| Exercícios  | `.md`, `.mdx` e código (`.cs`, `.py`, `.js`…), incluindo subpastas |
| Whiteboards | `.excalidraw` ou `.json` do Excalidraw, sem subpastas              |

Cada aba tem um ícone de pasta ao lado do título para trocar a sua. Sem nenhuma escolha, o app mostra os exemplos de `content-example/`.

Na aba Exercícios ficam de fora: arquivos ocultos, binários, arquivos de código com mais de 200 KB e as pastas `node_modules`, `bin`, `obj`, `target`, `dist`, `__pycache__` e `venv`.

## Privacidade e segurança

- O app **não tem login**. No Docker, ele só responde em `localhost`.
- `BIND=0.0.0.0` libera a rede local. Qualquer pessoa nela poderá trocar as pastas e ler o conteúdo delas.
- O seletor enxerga apenas a sua `HOME`, ou a pasta definida em `BROWSE_ROOT`, montada somente leitura no container.

## Configuração (`.env`)

| Variável         | Para que serve                                  | Padrão              |
| ---------------- | ----------------------------------------------- | ------------------- |
| `PORT`           | Porta no Docker                                 | `48080`             |
| `BIND`           | Endereço em que o Docker publica a porta        | `127.0.0.1`         |
| `BROWSE_ROOT`    | O que o seletor de pastas pode navegar          | sua `HOME`          |
| `WATCH_INTERVAL` | Segundos entre verificações de mudança (Docker) | `10`                |
| `CONTENT_DIR`    | Pasta de conteúdo inicial                       | `./content-example` |

`CAVE_DWELLER`, `NOTES_DIR`, `GYM_DIR` e `WHITEBOARDS_DIR` são gravados pela tela. Depois de editar as demais à mão, rode `docker compose up -d`.

Uma `CONTENT_DIR` com `study/`, `gym/` e `whiteboards/` dentro preenche as três abas de uma vez. Sem `study/` nem `gym/`, a pasta inteira é lida como anotações.

## Frontmatter

É opcional. Sem ele, o título vem do primeiro `# título` (ou do nome do arquivo) e a data, da modificação do arquivo.

```yaml
# anotação
title: Título da nota
description: Resumo opcional
category: Desenvolvimento
tags: [react, hooks]
updatedAt: 2026-10-09
```

```yaml
# exercício
title: Valid Parentheses
platform: LeetCode # LeetCode | HackerRank | Beecrowd | Outro
url: https://leetcode.com/problems/valid-parentheses/
language: Python
tags: [stack]
date: 2026-10-09
```

Um valor inválido (por exemplo, outra `platform`) faz o build falhar. No Docker, o site anterior continua no ar e o erro aparece em `docker logs codecave`.

## Atualização do conteúdo

No Docker, o app vigia as pastas escolhidas e refaz o site quando um arquivo muda ou quando o dia vira.

Se as notas vêm de um repositório Git, agende o `pull` no seu computador:

```cron
*/5 * * * * git -C /caminho/das/notas pull -q
```

## Desenvolvimento

Com Docker (hot reload em http://localhost:4321):

```bash
docker compose --profile dev up --build dev
```

Mudanças em `server/` ou `astro.config.mjs` exigem reiniciar o container (com `--build` no caso da config).

Sem Docker (Node 22.12 ou mais novo):

```bash
npm ci
npm run dev                    # http://localhost:4321
npm run build                  # saída em dist/
node --test server/*.test.mjs
```

O `npm run dev` escuta também na rede local (`--host`), sem login. O `npm run preview` serve o site, mas os botões de configuração não funcionam nele.

## Estrutura

```
server/      API de configurações e seletor de pastas
src/         páginas, componentes e estilos
docker/      nginx e o script que refaz o build
```

- Schemas do frontmatter: `src/content.config.ts`.

## Contribuindo

Veja o [CONTRIBUTING.md](CONTRIBUTING.md).

## Autor

**Antonio Castro**

- LinkedIn: [linkedin.com/in/antoniocastro11](https://www.linkedin.com/in/antoniocastro11/)
- Site: [astronomical.com.br](https://astronomical.com.br)
