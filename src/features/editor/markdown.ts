const STORED_HIGHLIGHT = /==([^=\n]+?)==/g;
const EDITOR_HIGHLIGHT = /\|\|([^|\n]+?)\|\|/g;

export function toEditorMarkdown(stored: string): string {
  return stored.replace(STORED_HIGHLIGHT, "||$1||");
}

export function toStoredMarkdown(editorMarkdown: string): string {
  return editorMarkdown.replace(EDITOR_HIGHLIGHT, "==$1==");
}
