// Tiny event bus so any button (hero, command palette, nav) can open Jack, optionally with a question.
export const openJack = (question?: string) =>
  window.dispatchEvent(new CustomEvent('jack:open', { detail: { question } }));
