import { existsSync } from "node:fs";

export const CONTENT_DIR = process.env.CONTENT_DIR ?? "./content-example";
export const STRUCTURED =
  existsSync(`${CONTENT_DIR}/study`) || existsSync(`${CONTENT_DIR}/gym`);
export const STUDY_DIR = STRUCTURED ? `${CONTENT_DIR}/study` : CONTENT_DIR;
export const GYM_DIR = STRUCTURED ? `${CONTENT_DIR}/gym` : null;
