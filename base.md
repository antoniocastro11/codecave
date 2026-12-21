Crie a estrutura inicial de um projeto Astro (versão mais recente) configurado para ser um Hub Pessoal de Aprendizado e Produtividade (Self-Hosted, Privacy-First, Open-Source).

Requisitos Técnicos:

1. Framework: Astro
2. Estilização: Tailwind CSS
3. TypeScript ativado em modo estrito/recomendado.
4. Suporte a Content Collections ativado.
5. Suporte a componentes React/MDX (com @astrojs/react e @astrojs/mdx).
6. Dockerfile e docker-compose.yml prontos para deploy Self-Hosted em produção ou desenvolvimento local.

Estrutura de Content Collections esperada (em `src/content/config.ts`):

- `study`: Schema com campos `title` (string), `description` (string opcional), `category` (string), `tags` (array de strings), `updatedAt` (data).
- `gym`: Schema com campos `title` (string), `platform` (enum: 'LeetCode', 'HackerRank', 'Beecrowd', 'Outro'), `difficulty` (enum: 'Easy', 'Medium', 'Hard'), `language` (string), `status` (enum: 'Solved', 'Attempted', 'Planned'), `tags` (array de strings), `date` (data).
- `pdi`: Schema com campos `title` (string), `targetDate` (data opcional), `status` (enum: 'In Progress', 'Completed', 'Backlog'), `priority` (enum: 'High', 'Medium', 'Low').

Estrutura de Pastas de Conteúdo:

- `src/content/study/example-note.md`
- `src/content/gym/example-exercise.md`
- `src/content/pdi/example-goal.md`
- `src/content/whiteboards/` (pasta para armazenar arquivos .excalidraw ou .json)

Componentes Visuais Especiais:

1. `ContributionBoard.astro` (Dashboard): Um componente de grid de contribuições estilo GitHub (quadradinhos verdes) que varre as datas dos arquivos das coleções (`study`, `gym`, `pdi`) dos últimos 365 dias e calcula a intensidade da cor verde com base no número de atividades/estudos criados naquele dia.
2. `ExcalidrawViewer.tsx`: Um componente React para renderizar/visualizar diagramas .excalidraw interativos dentro de páginas Astro (utilizando client:only="react").

Telas Base (em `src/pages`):

1. `index.astro`: Dashboard inicial limpo com o ContributionBoard no topo, atalhos para as seções, e cards mostrando resumos/estatísticas.
2. `study/index.astro` e `study/[...slug].astro`: Listagem de notas de estudo e página de visualização estilizada.
3. `gym/index.astro` e `gym/[...slug].astro`: Listagem dos exercícios do Gym e visualizador do código/solução em Markdown.
4. `pdi/index.astro` e `pdi/[...slug].astro`: Visualização do PDI e metas.
5. `whiteboard/index.astro`: Galeria de visualização de arquivos Excalidraw existentes em `src/content/whiteboards/`.

Considere que existe uma pasta `prototipo/` no projeto contendo referências visuais, caso existam assets ou inspirações de layout.
Instale e configure as dependências necessárias. Crie arquivos de exemplo com frontmatter e dados válidos para testar tudo imediatamente.
