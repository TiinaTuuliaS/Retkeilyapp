import { useEffect, useState } from 'react';
import OfflineArea from './OfflineArea';
import { readAreas, areaKey, selectArea } from './offline-area';

export default function OfflineAreas() {
  const [packs, setPacks] = useState([]);
  const [shown, setShown] = useState(null);
  useEffect(() => {
    let live = true;
    const refresh = () => readAreas().then(rows => { if (live) setPacks(rows); }).catch(() => {});
    const state = e => setShown(e.detail);
    refresh();
    window.addEventListener('konkari-area', refresh);
    window.addEventListener('konkari-map-state', state);
    return () => { live = false; window.removeEventListener('konkari-area', refresh); window.removeEventListener('konkari-map-state', state); };
  }, []);
  return <div className="offline-area-directory">
    <p>Tallenna alue ennen retkeä. Havainnot lähetetään yhteyden palattua, kun Konkari on auki.</p>
    {['hervanta', 'ukk'].map(key => <OfflineArea key={key} area={key} pack={packs.find(p => areaKey(p.manifest) === key)} active={shown === key} onToggle={() => {
      const onMap = location.hash === '#/' || location.hash === '' || (key === 'ukk' && location.hash === '#/parks/ukk');
      const show = !onMap || shown !== key;
      selectArea(key);
      sessionStorage.setItem('konkari-offline-view', String(show));
      window.dispatchEvent(new CustomEvent('konkari-show-area', { detail: { key, show } }));
      // A different park or a profile page cannot display this area's map.
      if (!onMap) location.hash = '#/';
    }} />)}
  </div>;
}
