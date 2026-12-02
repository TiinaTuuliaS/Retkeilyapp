import { useEffect, useState } from 'react';
import { API } from './api.js';
import { accountRequest, useAccount } from './Account';
import './privacy.css';

function ContactForm() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [receipt, setReceipt] = useState('');
  return <section id="yhteydenotto" aria-labelledby="privacy-contact-title">
    <h2 id="privacy-contact-title">Ota yhteyttä tietosuoja-asioissa</h2>
    <p>Voit kysyä henkilötietojesi käsittelystä tai pyytää esimerkiksi tietojesi kopion, korjauksen tai poistamisen. Kirjautumista ei tarvita.</p>
    <p>Käsittelemme viestisi luottamuksellisesti ja vastaamme antamaasi sähköpostiin. Tarvittaessa varmistamme henkilöllisyytesi ennen tietojen luovuttamista tai muuttamista. Älä lähetä salasanoja, henkilötunnusta tai henkilöllisyystodistusta.</p>
    {receipt ? <div role="status" className="privacy-receipt"><h3>Pyyntö on vastaanotettu</h3><p>Säilytä tunniste: <code>{receipt}</code>. Vastaamme pääsääntöisesti kuukauden kuluessa. Jos vastaaminen vaatii lisäaikaa, ilmoitamme siitä tämän ajan sisällä.</p><button className="secondary" onClick={() => setReceipt('')}>Kirjoita uusi viesti</button></div> : <form className="report-form" onSubmit={async e => {
      e.preventDefault(); if (busy) return;
      const form = e.currentTarget;
      setBusy(true); setError('');
      try {
        const response = await fetch(`${API}/privacy/requests`, {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(Object.fromEntries(new FormData(form))), signal: AbortSignal.timeout(15000),
        });
        if (!response.ok) throw Error(response.status === 429 ? 'Liian monta yhteydenottoa. Yritä myöhemmin uudelleen.' : 'Viestin vastaanottoa ei voitu vahvistaa. Teksti säilyy lomakkeella; yritä uudelleen myöhemmin.');
        const result = await response.json();
        if (!result.id) throw Error('Vastaanottokuittaus puuttuu. Teksti säilyy lomakkeella.');
        setReceipt(result.id);
      } catch (err) { setError(err instanceof TypeError || err.name === 'TimeoutError' ? 'Yhteys epäonnistui. Vastaanottoa ei voitu vahvistaa. Teksti säilyy lomakkeella.' : err.message); }
      finally { setBusy(false); }
    }}>
      <label htmlFor="privacy-email">Sähköposti vastausta varten</label>
      <input id="privacy-email" name="email" type="email" autoComplete="email" required maxLength={254} disabled={busy} />
      <label htmlFor="privacy-message">Viesti</label>
      <textarea id="privacy-message" name="message" required maxLength={4000} rows={6} disabled={busy} aria-describedby="privacy-message-help" />
      <p id="privacy-message-help">Kerro pyyntösi omin sanoin, enintään 4000 merkkiä. Vastausosoitetta ja viestiä käytetään pyyntösi käsittelyyn; ne eivät näy muille käyttäjille. Lomake tarvitsee verkkoyhteyden eikä tallenna luonnosta sivulta poistuttaessa.</p>
      <button className="primary" disabled={busy}>{busy ? 'Lähetetään…' : 'Lähetä tietosuojapyyntö'}</button>
      {error && <p role="alert">{error}</p>}
    </form>}
  </section>;
}

function PrivacyInbox() {
  const [messages, setMessages] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [confirm, setConfirm] = useState(null);
  async function load() {
    setBusy(true); setError('');
    try { setMessages(await accountRequest('/account/privacy-requests')); }
    catch (e) { setError(e.message); }
    finally { setBusy(false); }
  }
  useEffect(() => { void load(); }, []);
  return <section aria-labelledby="privacy-inbox-title"><h2 id="privacy-inbox-title">Ylläpidon tietosuojapyynnöt</h2>
    <p>Vain ylläpitäjälle. Tarkista tämä näkymä säännöllisesti: uusista pyynnöistä ei lähetetä sähköposti-ilmoitusta. Vastaa asiakkaalle käsin turvallista yhteyttä käyttäen. Poista viesti, kun käsittely ja tarpeellinen seuranta ovat päättyneet. Näytetään enintään 100 vanhinta viestiä.</p>
    <button className="secondary" disabled={busy} onClick={load}>Päivitä pyynnöt</button>
    {error && <p role="alert">{error}</p>}
    {messages?.length === 0 && <p>Ei odottavia pyyntöjä.</p>}
    {messages?.map(item => <article className="journal-entry" key={item.id}>
      <p>{new Date(item.createdAt).toLocaleString('fi-FI')} · <code>{item.id}</code></p>
      <p>Vastausosoite: {item.email}</p><p className="journal-body">{item.message}</p>
      {confirm === item.id ? <div className="journal-actions"><span>Poistetaanko viesti pysyvästi saapuneista?</span><button className="secondary" disabled={busy} onClick={async () => {
        setBusy(true); setError('');
        try { await accountRequest(`/account/privacy-requests/${item.id}`, { method: 'DELETE' }); setMessages(rows => rows.filter(row => row.id !== item.id)); setConfirm(null); }
        catch (e) { setError(e.message); } finally { setBusy(false); }
      }}>Vahvista poisto</button><button className="secondary" disabled={busy} onClick={() => setConfirm(null)}>Peruuta</button></div> : <button className="secondary" disabled={busy} onClick={() => setConfirm(item.id)}>Poista käsitelty viesti</button>}
    </article>)}
  </section>;
}

export default function PrivacyPage() {
  const { user } = useAccount();
  useEffect(() => { window.scrollTo(0, 0); }, []);
  return <><header className="site-header"><a className="brand" href="#/">⌁ Konkari</a><a className="nav-home" href="#/">Takaisin kartalle</a></header>
    <main className="privacy-page">
      <h1>Tietosuoja</h1><p className="source-note">Päivitetty 2.12.2026 · Julkaisua valmistelevan testiversion kuvaus</p>
      <p>Konkari auttaa löytämään retkikohteita ja jakamaan havaintoja. Tällä sivulla kerromme, mitä henkilötietoja palvelussa käsitellään. <a href="#privacy-contact-title" onClick={e => { e.preventDefault(); document.getElementById('privacy-contact-title')?.scrollIntoView(); }}>Siirry yhteydenottolomakkeeseen</a>.</p>
      <section><h2>Rekisterinpitäjä ja yhteydenotot</h2><p>Rekisterinpitäjä on Tiina S. Jos sinulla on kysyttävää henkilötietojesi käsittelystä, voit ottaa yhteyttä tämän sivun lomakkeella.</p></section>
      <section><h2>Mitä tietoja käytämme ja miksi?</h2>
        <ul><li><strong>Tili:</strong> sähköposti, nimimerkki, salasanan suojattu tiiviste, tilin luontiaika, rooli ja kirjautumisistunnot. Näitä tarvitaan tilin ja kirjautumisen toteuttamiseen. Ilman vaadittuja tilitietoja et voi luoda tiliä; julkisia kohteita voi selata ilman tiliä.</li>
          <li><strong>Omat sisällöt:</strong> tallennetut kohteet, vapaaehtoinen profiilikuva ja esittely sekä päiväkirjamerkintöjen tekstit, paikat, retkipäivät ja eläinhavainnot.</li>
          <li><strong>Yhteisötoiminnot:</strong> kaveripyynnöt ja -suhteet, merkintöjen yleisövalinnat sekä retkisuunnitelmat, osallistujat ja yhteiset muistiinpanot.</li>
          <li><strong>Julkiset havainnot:</strong> kohde, raportin sisältö, mahdollinen havaintopäivä, tallennusaika ja yhteys kirjoittajan tiliin. Älä kirjoita julkisiin teksteihin toisten henkilötietoja.</li>
          <li><strong>Tietosuojapyynnöt:</strong> vastausosoite, viesti, vastaanottoaika ja pyynnön tunniste. Tietoja käytetään vain yhteydenoton ja käyttäjän oikeuksien käsittelyyn.</li>
          <li><strong>Tekniset tiedot:</strong> palvelin käsittelee yhteyden IP-osoitetta ja pyyntöjen teknisiä tietoja. Kirjautumisen ja yhteydenottojen väärinkäytön rajoittamiseen käytetään tilapäisiä, palvelinmuistissa olevia yrityslaskureita.</li></ul>
        <p>Tilin ja pyytämiesi ominaisuuksien tarjoamisen oikeusperuste on sopimuksen täytäntöönpano (GDPR 6(1)(b)). Palvelun ja tietojen suojaaminen perustuu oikeutettuun etuun (6(1)(f)); etuna on väärinkäytön estäminen. Lakisääteisten tietosuojapyyntöjen käsittely perustuu lakisääteiseen velvoitteeseen (6(1)(c)). Yleiset tietosuojakysymykset käsitellään oikeutetun edun perusteella, jotta voimme vastata yhteydenottoihin. Tiedot saadaan pääosin sinulta; kaverit voivat lisätä sinut pyyntöihin ja retkikutsuihin.</p>
      </section>
      <section><h2>Kenelle tiedot näkyvät?</h2>
        <p>Kohteiden havainnot ovat julkisia. Päiväkirjamerkinnät ovat oletuksena yksityisiä. Kavereille tai kaikille julkaiseminen jakaa koko merkinnän, paikan, retkipäivän, eläinhavaintotekstin ja nimimerkin valitulle yleisölle. Jo luettua tai kopioitua tietoa ei voi perua palauttamalla merkintää yksityiseksi.</p>
        <p>Retkikutsun vastaanottaja näkee suunnitelman perustiedot; hyväksytyt osallistujat näkevät myös osallistujat ja yhteiset muistiinpanot. Profiilin kuvaus ja kuva sekä tallennetut kohteet näkyvät tässä versiossa vain itsellesi. Sähköpostia ei julkaista muiden käyttäjien nähtäväksi.</p>
        <p>Palvelun teknisestä ylläpidosta vastaava voi päästä tietokannan tietoihin ylläpitotehtävissä. Päiväkirja ei ole päästä päähän salattu. Tietosuojalomakkeen viestit näkyvät vain ylläpitäjäroolille sovelluksen kautta.</p>
      </section>
      <section><h2>Sijainti, karttapalvelut ja palvelinympäristö</h2>
        <p>Paikanna minut -toiminto pyytää selaimelta sijaintiluvan. Nykyinen toteutus käyttää koordinaatteja kartan keskittämiseen selaimessa eikä tallenna GPS-sijaintia Konkarin palvelimelle. Karttaruutujen haku voi kuitenkin paljastaa katsotun alueen karttapalvelulle.</p>
        <p>Verkkokartta ladataan OpenStreetMapin palvelusta. Se vastaanottaa yhteyden teknisiä tietoja, kuten IP-osoitteen ja pyydetyt karttaruudut. Lisätiedot: <a href="https://osmfoundation.org/wiki/Privacy_Policy" target="_blank" rel="noreferrer">OpenStreetMap Foundationin tietosuojakäytäntö</a>. Tallennettu maastokartta näytetään laitteelta. Lähdelinkkien avaaminen siirtää sinut kyseisen sivuston tietosuojakäytäntöjen piiriin.</p>
        <p>Testiversion tietokanta on kehitysympäristössä. Railway-julkaisun palveluntarjoajat, sijainti, lokien ja varmuuskopioiden säilytys sekä mahdolliset EU/ETA-alueen ulkopuoliset siirrot ja niiden suojatoimet vahvistetaan ja tämä kuvaus päivitetään ennen ulkoisen testiryhmän käyttöönottoa.</p>
      </section>
      <section><h2>Evästeet ja laitteen tallennustila</h2>
        <p>Kirjautuminen käyttää välttämätöntä istuntoevästettä, jonka voimassaolo on seitsemän päivää. Uloskirjautuminen mitätöi kyseisen istunnon palvelimella. Vanhentuneita istuntotietoja poistetaan kirjautumisten yhteydessä. Tässä toteutuksessa ei ole mainos- tai analytiikkaseurantaa.</p>
        <p>Offline-alueet, kohdetietojen kopiot ja havaintojono tallennetaan selaimen IndexedDB-tietokantaan. Sovelluksen tiedostoja säilytetään selaimen välimuistissa. Paikallinen käyttäjämuisti sisältää tunnisteen ja nimimerkin; aluevalinta tallentuu selaimeen. Uloskirjautuminen poistaa käyttäjämuistin mutta ei offline-alueita eikä havaintojonoa.</p>
        <p>Myös lähetetty havainto voi jäädä jonon historiaan, kunnes poistat sen. Voit poistaa alueet ja jonon merkinnät sovelluksesta. Selaintietojen tyhjentäminen poistaa paikalliset tiedot, mutta myös lähettämättömät havainnot menetetään. Palvelimelle jo lähetetyt tiedot eivät poistu selaintietoja tyhjentämällä. Käytä yhteiskäyttölaitetta harkiten.</p>
      </section>
      <section><h2>Kuinka kauan tietoja säilytetään?</h2>
        <p>Tilitietoja ja niihin liittyviä sisältöjä säilytetään tilin ja valittujen toimintojen tarjoamiseksi. Testiversiossa ei ole automaattista käyttämättömien tilien vanhenemista. Voit poistaa päiväkirjamerkintöjä ja muuttaa niiden näkyvyyttä itse. Tilin ja muiden tietojen poistamista pyydetään lomakkeella; pyyntö käsitellään oikeuksiesi mukaisesti, eikä sen lähettäminen vielä poista tietoja.</p>
        <p>Tietosuojaviestit säilytetään pyynnön käsittelyn ja sen välttämättömän seurannan ajan ja poistetaan tämän jälkeen käsin. Mahdollinen pidempi säilytystarve arvioidaan ja perustellaan erikseen. Laitteelle tallennetut tiedot säilyvät, kunnes poistat ne tai selain poistaa ne. Varmuuskopioiden ja palvelinlokien julkaisuympäristön säilytysajat on vielä vahvistettava.</p>
      </section>
      <section><h2>Oikeutesi</h2><p>Voit pyytää tietojesi tarkastamista ja kopion, korjaamista, poistamista tai käsittelyn rajoittamista. Voit vastustaa oikeutettuun etuun perustuvaa käsittelyä sekä pyytää tietojen siirtoa soveltuvissa tilanteissa. Oikeuksien soveltuminen riippuu käsittelystä ja sen oikeusperusteesta. Palvelussa ei tehdä sinua koskevia automaattisia päätöksiä tai profilointia.</p>
        <p>Oikeuksia koskevat pyynnöt käsitellään pääsääntöisesti maksutta ja niihin vastataan kuukauden kuluessa. Mahdollisesta perustellusta lisäajasta ilmoitetaan kuukauden sisällä. Voit tehdä kantelun <a href="https://tietosuoja.fi" target="_blank" rel="noreferrer">tietosuojavaltuutetun toimistolle</a>.</p>
      </section>
      <ContactForm />
      {user?.role === 'admin' && !user.offline && <PrivacyInbox />}
    </main></>;
}
