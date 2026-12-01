// Las pantallas se eligen por el hash (ADR-10): #/corrida, #/unirse/ABC123. Sin librería de rutas.
import { useEffect, useState } from 'react';

export type Route =
  | { name: 'home' }
  | { name: 'free' }
  | { name: 'tutorial' }
  | { name: 'new-run' }
  | { name: 'run' }
  | { name: 'daily' }
  | { name: 'decks'; tab: 'decks' | 'charms' }
  | { name: 'settings' }
  | { name: 'login' }
  | { name: 'ranking' }
  | { name: 'versus' }
  | { name: 'versus-local' }
  | { name: 'match'; id: string }
  | { name: 'join'; code: string };

export function parse(hash: string): Route {
  const [, a = '', b = ''] = hash.replace(/^#/, '').split('/');
  switch (a) {
    case 'libre': return { name: 'free' };
    case 'tutorial': return { name: 'tutorial' };
    case 'nueva-corrida': return { name: 'new-run' };
    case 'corrida': return { name: 'run' };
    case 'desafio': return { name: 'daily' };
    case 'barajas': return { name: 'decks', tab: 'decks' };
    case 'cabalas': return { name: 'decks', tab: 'charms' };
    case 'ajustes': return { name: 'settings' };
    case 'entrar': return { name: 'login' };
    case 'ranking': return { name: 'ranking' };
    case 'dos': return { name: 'versus' };
    case 'dos-aca': return { name: 'versus-local' };
    case 'partida': return b ? { name: 'match', id: b } : { name: 'versus' };
    case 'unirse': return b ? { name: 'join', code: b.toUpperCase() } : { name: 'versus' };
    default: return { name: 'home' };
  }
}

export const go = (path: string) => {
  window.location.hash = path;
};

export function useRoute(): Route {
  const [route, setRoute] = useState(() => parse(window.location.hash));
  useEffect(() => {
    const on = () => {
      setRoute(parse(window.location.hash));
      window.scrollTo(0, 0);
    };
    window.addEventListener('hashchange', on);
    return () => window.removeEventListener('hashchange', on);
  }, []);
  return route;
}
