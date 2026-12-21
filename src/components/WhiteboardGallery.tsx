import { useEffect, useRef, useState } from 'react';

interface Board { name: string; data: { elements?: any[]; appState?: Record<string, any>; files?: Record<string, any> } }

// the Excalidraw bundle is heavy: load it on demand and share the promise
let lib: Promise<typeof import('@excalidraw/excalidraw')> | undefined;
const excalidraw = () => (lib ??= import('@excalidraw/excalidraw/index.css').then(() => import('@excalidraw/excalidraw')));

const appState = (b: Board) => ({ ...b.data.appState, viewBackgroundColor: '#f5efe3', collaborators: [] }) as any;

function Preview({ board }: { board: Board }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let live = true;
    excalidraw().then(async ({ exportToSvg }) => {
      const svg = await exportToSvg({
        elements: (board.data.elements ?? []).filter((e) => !e.isDeleted),
        appState: { ...appState(board), exportBackground: true },
        files: board.data.files ?? {},
      });
      if (!live || !ref.current) return;
      svg.removeAttribute('width');
      svg.removeAttribute('height');
      svg.setAttribute('class', 'h-full w-full');
      ref.current.replaceChildren(svg);
    });
    return () => { live = false; };
  }, [board]);
  return <div ref={ref} className="h-56 bg-[#f5efe3] p-2" />;
}

function Full({ board, onClose }: { board: Board; onClose: () => void }) {
  const [Ex, setEx] = useState<any>(null);
  useEffect(() => {
    excalidraw().then((m) => setEx(() => m.Excalidraw));
    const key = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  }, [onClose]);
  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-canvas">
      <div className="flex items-center justify-between border-b border-line px-4 py-2 text-sm">
        <b>{board.name}</b>
        <button type="button" className="btn" onClick={onClose}>Fechar (Esc)</button>
      </div>
      <div className="min-h-0 flex-1">
        {Ex && (
          <Ex viewModeEnabled zenModeEnabled
            excalidrawAPI={(api: any) => api && setTimeout(() => api.scrollToContent(undefined, { fitToViewport: true, animate: false }), 150)}
            initialData={{ elements: board.data.elements ?? [], appState: appState(board), files: board.data.files, scrollToContent: true }} />
        )}
      </div>
    </div>
  );
}

export default function WhiteboardGallery({ boards }: { boards: Board[] }) {
  const [open, setOpen] = useState<string | null>(null);

  // ?board=name makes the fullscreen view linkable
  useEffect(() => {
    const read = () => setOpen(new URLSearchParams(location.search).get('board'));
    read();
    window.addEventListener('popstate', read);
    return () => window.removeEventListener('popstate', read);
  }, []);
  const go = (name: string | null) => {
    history.pushState(null, '', name ? `?board=${encodeURIComponent(name)}` : location.pathname);
    setOpen(name);
  };
  const current = boards.find((b) => b.name === open);

  return (
    <>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
        {boards.map((b) => (
          <button key={b.name} type="button" onClick={() => go(b.name)}
            className="card overflow-hidden text-left transition hover:border-brand">
            <Preview board={b} />
            <p className="border-t border-line p-3 text-sm font-medium">{b.name}</p>
          </button>
        ))}
      </div>
      {current && <Full board={current} onClose={() => go(null)} />}
    </>
  );
}
