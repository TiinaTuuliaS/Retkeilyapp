import { publicFetch } from './offline-area';
import { useEffect, useState } from 'react';
import App from './App';
import AccountPage from './Account';
import { CommunityPage } from './Community';
import PrivacyPage from './Privacy';

import { API } from './api.js';
export default function ParkRouter() {
  const [route, setRoute] = useState(() => window.location.hash);
  const [page, setPage] = useState(null);
  const [error, setError] = useState('');
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    const change = () => { setRoute(window.location.hash); setPage(null); setError(''); };
    window.addEventListener('hashchange', change);
    return () => window.removeEventListener('hashchange', change);
  }, []);
  useEffect(() => {
    if (route === '#/privacy') return;
    const abort = new AbortController();
    const slug = route.startsWith('#/parks/') ? route.slice(8) : null;
    async function load() {
      const get = async endpoint => {
        const response = await publicFetch(`${API}/${endpoint}`, { signal: abort.signal });
        if (!response.ok) throw new Error(response.status === 404 ? 'Puistosivua ei löydy.' : 'Puistotietojen lataus epäonnistui.');
        return response.json();
      };
      const [parks, park] = await Promise.all([get('parks'), slug ? get(`parks/${encodeURIComponent(slug)}`) : null]);
      if (!Array.isArray(parks)) throw new Error('Puistotietojen lataus epäonnistui.');
      if (!abort.signal.aborted) setPage({ parks, park, route });
    }
    load().catch(e => { if (e.name !== 'AbortError') setError(e.message); });
    return () => abort.abort();
  }, [route, attempt]);
  if (route === '#/privacy') return <PrivacyPage />;
  if (route === '#/account') return <AccountPage />;
  if (route === '#/community') return <CommunityPage />;
  if (!page || page.route !== route) return <main className="route-status"><a href="#/">← Kaikki kohteet</a>
    {error ? <><p role="alert">{error}</p><p>Ilman yhteyttä voit avata vain etukäteen tallennetun alueen. <a href="#/">Avaa tallennetut alueet kartalla</a>.</p><button onClick={() => { setError(''); setAttempt(n => n+1); }}>Yritä uudelleen</button></> : <p role="status">Ladataan puistotietoja…</p>}</main>;
  return <App initialLocationId={/^#\/location\/\d+$/.test(route) ? Number(route.split('/')[2]) : null} key={route} parks={page.parks} park={page.park} />;
}
