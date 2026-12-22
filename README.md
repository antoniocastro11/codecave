# codecave

Hub pessoal de aprendizado e produtividade. Self-hosted, privacy-first, open-source.
Caderno, exercícios e whiteboards Excalidraw, tudo a partir de arquivos Markdown, com um dashboard de contribuições estilo GitHub.

**Stack:** Astro 7 · Tailwind 4 · TypeScript (strict) · React + MDX · Excalidraw · Docker

## Como funciona: código público, notas privadas

Este repositório contém **só o código** (mais `content-example/`, com exemplos).
Suas anotações ficam num **repositório separado (privado)**, e o app lê essa pasta por `CONTENT_DIR`.
Assim você atualiza o app com `git pull` sem conflito com as notas, e baixa suas notas com `git clone` do seu repo.

```
seu-repo-de-notas/
├── study/        *.md   title, description?, category, tags[], updatedAt
├── gym/          *.md   title, platform, url?, language, tags[], date
└── whiteboards/  *.excalidraw | *.json
```

Veja `content-example/` para o frontmatter exato de cada tipo.
O dashboard conta uma atividade por `updatedAt` (study) e `date` (gym).

## Rodar (Docker)

```bash
git clone <este-repo> codecave && cd codecave
git clone <seu-repo-de-notas> ../codecave-content
cp .env.example .env            # obrigatório: as escolhas da tela são salvas nele
docker compose up -d --build
```

Abra **http://localhost:48080** (porta configurável com `PORT` no `.env`) e escolha seu nome e suas pastas na própria página inicial.

As pastas de **anotações**, **exercícios** e **whiteboards** são independentes. O seletor enxerga apenas a sua `HOME` (ou `BROWSE_ROOT`), montada somente leitura. Sem login, o app só escuta em `localhost`; `BIND=0.0.0.0` libera a rede local, e qualquer pessoa nela poderá trocar as configurações e ler as pastas escolhidas.

- **prod**: build + nginx. O container vigia as pastas escolhidas (a cada 10 s, `WATCH_INTERVAL`) e **refaz o build sozinho** quando um arquivo muda (ou quando o dia vira). Se o build falhar, o site anterior continua no ar e o erro aparece em `docker logs codecave`. Usa `restart: unless-stopped`, então sobe junto com o Docker após reboot.
- **dev**: `docker compose --profile dev up dev` serve em http://localhost:4321 com hot reload.

`CONTENT_DIR` aceita qualquer pasta: se tiver `study/` e/ou `gym/` dentro, usa essa estrutura; senão lê a própria pasta (e subpastas) como notas de estudo. Sem `CONTENT_DIR`, o app usa `content-example/`. O `.env` é lido também em `npm run dev` e `npm run build`.

O frontmatter é opcional: sem ele, o título vem do primeiro `# título` (ou do nome do arquivo) e a data, da modificação do arquivo. O app mostra um aviso nas listas recomendando adicioná-lo.

### Sincronizar notas de outra máquina

O watcher só enxerga o disco. Para puxar mudanças do seu repo de notas automaticamente, agende um `git pull` no host, por exemplo:

```cron
*/5 * * * * git -C /caminho/codecave-content pull -q
```

## Rodar (sem Docker)

```bash
npm ci
CONTENT_DIR=../codecave-content npm run dev      # http://localhost:4321
CONTENT_DIR=../codecave-content npm run build    # saída em dist/
```

## Personalização

- Cores do dashboard: variáveis `--lvl-0..4` em `src/styles/global.css` (troque por verde, se preferir).
- Schemas: `src/content.config.ts`.
- Nome e pastas: botões na página inicial (salvos no `.env` como `CAVE_DWELLER`, `NOTES_DIR`, `GYM_DIR`, `WHITEBOARDS_DIR`); cada aba também tem um ícone para trocar a sua pasta).
