/** Plain-data shapes stored in /content. Domain classes wrap these. */

export interface ContentNode {
  /** tag name */ t?: string;
  /** class list */ c?: string;
  /** attributes */ a?: Record<string, string>;
  /** children */ k?: ContentNode[];
  /** text (leaf) */ x?: string;
}

export interface PageData {
  cover: boolean;
  main: ContentNode;
}

export interface TopicData {
  slug: string;
  number: number;
  suffix: string;
  titleFa: string;
  titleEn: string;
  lead: string;
  summary: string;
  examples: string[];
  pages: PageData[];
}

export interface PartData {
  id: string;
  titleFa: string;
  titleEn: string;
  from: number;
  to: number;
}

export interface BookData {
  id: string;
  titleFa: string;
  titleEn: string;
  subtitleFa: string;
  descriptionFa: string;
  author: string;
  repository: string;
  version: string;
  parts: PartData[];
}
