import { useEffect } from 'react';

/** Keeps document.title in sync with `title` (extra x1). */
export function useDocumentTitle(title: string): void {
  useEffect(() => {
    document.title = title;
  }, [title]);
}
