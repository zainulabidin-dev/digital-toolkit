import { useEffect, useState } from 'react';

/** Tiny hash router: `#/json-formatter` etc. Keeps the app a single static file. */
export function useHashRoute(fallback: string): [string, (route: string) => void] {
  const read = () => window.location.hash.replace(/^#\/?/, '') || fallback;
  const [route, setRoute] = useState<string>(read);

  useEffect(() => {
    const onChange = () => setRoute(read());
    window.addEventListener('hashchange', onChange);
    return () => window.removeEventListener('hashchange', onChange);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fallback]);

  const navigate = (next: string) => {
    window.location.hash = `/${next}`;
  };
  return [route, navigate];
}
