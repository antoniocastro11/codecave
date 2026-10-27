---
title: "React Hooks: além do useState"
description: "Anotações sobre useEffect, useMemo e a construção de hooks customizados."
category: Desenvolvimento
tags: [React, JavaScript]
updatedAt: 2026-10-09
---

## Por que hooks?

Hooks permitem reutilizar lógica com estado sem classes.

```tsx
function useToggle(initial = false) {
  const [on, setOn] = useState(initial);
  return [on, () => setOn((v) => !v)] as const;
}
```

- `useEffect` para efeitos colaterais
- `useMemo` para valores derivados caros
