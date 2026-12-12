export type PolicyListItem = {
  label?: string;
  text: string;
};

export type PolicyBlock =
  { kind: "paragraph"; text: string } | { kind: "list"; items: readonly PolicyListItem[] };

export type PolicySection = {
  heading: string;
  blocks: readonly PolicyBlock[];
};

export type PrivacyPolicy = {
  locale: string;
  title: string;
  lastUpdated: string;
  summary: string;
  sections: readonly PolicySection[];
};
