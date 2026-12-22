import { getCollection, type CollectionEntry } from "astro:content";
import { statSync } from "node:fs";
import { codeFiles } from "./codeFiles";
import { GYM_DIR } from "./contentDir";

type Filled<N extends "study" | "gym"> = CollectionEntry<N> & {
  data: { title: string; updatedAt: Date; date: Date };
  bare: boolean;
  lang?: string;
};

export async function entries<N extends "study" | "gym">(
  name: N,
): Promise<Filled<N>[]> {
  const list = (await getCollection(name)) as CollectionEntry<N>[];
  const code =
    name === "gym" && GYM_DIR
      ? codeFiles(GYM_DIR).map((f) => ({
          id: f.id,
          collection: "gym",
          body: f.body,
          lang: f.lang,
          bare: false,
          data: { title: f.title, platform: "Outro", language: f.language, tags: [], date: f.mtime, updatedAt: f.mtime },
        }))
      : [];
  const notes = list.map((e) => {
    const d = e.data as { title?: string; updatedAt?: Date; date?: Date };
    const title =
      d.title ??
      e.body?.match(/^#\s+(.+)$/m)?.[1].trim() ??
      e.id
        .split("/")
        .pop()!
        .replace(/\.mdx?$/, "");
    const own = name === "study" ? d.updatedAt : d.date;
    const mtime = (() => {
      try {
        return statSync(e.filePath!).mtime;
      } catch {
        return new Date();
      }
    })();
    const date = own ?? mtime;
    return {
      ...e,
      data: { ...e.data, title, updatedAt: date, date },
      bare: !d.title || !own,
    };
  });
  return [...notes, ...code] as unknown as Filled<N>[];
}
