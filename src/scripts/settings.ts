type Listing = { path: string; root: string; dirs: string[]; files: string[] };
const FOLDER = '<svg viewBox="0 0 24 24" class="size-4 shrink-0 text-brand" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/></svg>';
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

async function request(url: string, init?: RequestInit) {
  const res = await fetch(url, init);
  const body = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(body.error ?? 'Não foi possível acessar o servidor.');
  return body;
}

async function reloadWhenApplied(key: string, value: string) {
  for (let i = 0; i < 120; i++) {
    await sleep(1000);
    const html = await fetch(location.href, { cache: 'no-store' }).then((r) => (r.ok ? r.text() : '')).catch(() => '');
    const doc = new DOMParser().parseFromString(html, 'text/html');
    if (doc.querySelector<HTMLElement>(`[data-setting="${key}"]`)?.dataset.value === value) return location.reload();
  }
  throw new Error('Salvo, mas o site não foi atualizado. Veja o log: docker logs codecave');
}

document.querySelectorAll<HTMLElement>('[data-setting]').forEach((root) => {
  const key = root.dataset.setting!;
  const dialog = root.querySelector('dialog')!;
  const form = root.querySelector('form')!;
  const input = form.elements.namedItem('value') as HTMLInputElement;
  const status = root.querySelector<HTMLElement>('[data-status]')!;
  const submit = form.querySelector<HTMLButtonElement>('[type=submit]')!;
  const list = root.querySelector<HTMLUListElement>('[data-list]');
  const fail = (e: unknown) => { status.textContent = (e as Error).message; };

  const filter = root.querySelector<HTMLInputElement>('[data-filter-dirs]');
  let current: Listing;

  const button = (text: string, cls: string, to: string) => {
    const b = Object.assign(document.createElement('button'), { type: 'button', textContent: text, className: cls });
    b.onclick = () => browse(to).catch(fail);
    return b;
  };

  function renderList() {
    const query = filter!.value.trim().toLowerCase();
    const dirs = current.dirs.filter((d) => d.toLowerCase().includes(query));
    list!.replaceChildren(
      ...dirs.map((name) => {
        const b = button('', 'flex w-full items-center gap-3 rounded-md px-3 py-2 text-left hover:bg-brand-soft', `${current.path}/${name}`);
        b.innerHTML = `${FOLDER}<span class="min-w-0 flex-1 truncate"></span><span class="text-muted" aria-hidden="true">›</span>`;
        b.querySelector('span')!.textContent = name;
        const li = document.createElement('li');
        li.append(b);
        return li;
      }),
    );
    if (!dirs.length) {
      const li = Object.assign(document.createElement('li'), { className: 'px-3 py-8 text-center text-xs text-muted' });
      li.textContent = query ? 'Nenhuma pasta com esse nome.' : 'Sem subpastas. Use esta pasta ou volte pelo caminho acima.';
      list!.append(li);
    }
  }

  async function browse(path: string) {
    status.textContent = '';
    current = await request(`/api/dirs?path=${encodeURIComponent(path)}`);
    const { root: base, files } = current;
    input.value = current.path;
    filter!.value = '';

    const parts = current.path.slice(base.length).split('/').filter(Boolean);
    const crumbs = [base.split('/').pop() || '/', ...parts];
    root.querySelector('[data-path]')!.replaceChildren(
      ...crumbs.flatMap((name, i) => {
        const last = i === crumbs.length - 1;
        const b = button(name, `rounded px-1.5 py-1 hover:bg-brand-soft ${last ? 'text-brand' : ''}`, [base, ...parts.slice(0, i)].join('/'));
        return last ? [b] : [b, document.createTextNode('/')];
      }),
    );

    root.querySelector('[data-preview]')!.textContent = files.length
      ? `${files.length} ${files.length === 1 ? 'arquivo' : 'arquivos'} aqui: ${files.slice(0, 6).join(', ')}${files.length > 6 ? '…' : ''}`
      : 'Nenhum arquivo direto nesta pasta.';
    submit.disabled = current.path === base;
    submit.textContent = submit.disabled ? 'Abra uma pasta' : 'Usar esta pasta';
    list!.scrollTop = 0;
    renderList();
  }

  if (filter) {
    filter.oninput = renderList;
    filter.onkeydown = (e) => {
      if (e.key !== 'Enter') return;
      e.preventDefault();
      list!.querySelector('button')?.click();
    };
  }

  root.querySelector<HTMLButtonElement>('[data-open]')!.onclick = () => {
    dialog.showModal();
    if (list) browse(root.dataset.value!).catch(() => browse('')).catch(fail);
  };
  root.querySelectorAll<HTMLButtonElement>('[data-close]').forEach((b) => (b.onclick = () => dialog.close()));

  form.onsubmit = async (e) => {
    e.preventDefault();
    submit.disabled = true;
    try {
      const { value } = await request('/api/settings', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ key, value: input.value }),
      });
      status.textContent = 'Salvo. Atualizando o site…';
      await reloadWhenApplied(key, value);
    } catch (err) {
      fail(err);
      submit.disabled = false;
    }
  };
});
