# Konkari puhelintestaukseen Railwayhin

Tämä on keskeneräisen sovelluksen omaa testausta varten. Paikallinen kehitys
jatkuu komennoilla `back`, `front` ja `offline` entiseen tapaan.

## Toteutus

Projektin juuren Dockerfile rakentaa frontendin ja backendin samaan palveluun.
Frontend avautuu juuresta, API osoitteesta `/api`. Yksi HTTPS-osoite säilyttää
nykyisen Strict/HttpOnly/Secure-istuntoevästeen toiminnan. Toinen Railway-palvelu
on PostgreSQL, jossa on PostGIS. Tietokanta käyttää pysyvää levyä ja yksityistä
verkkoa. Windowsin .tools-kansiota tai .env-tiedostoja ei kopioida konttiin.

## Tietojen siirto: nykyiset kohteet säilytetään

1. Ota nykyisestä kannasta PostgreSQL:n custom-muotoinen `pg_dump`-varmuuskopio
   (schema, data ja sekvenssit). Säilytä kopio paikallisesti Gitin ulkopuolella.
   Käytä lähdepalvelimen kanssa yhteensopivaa pg_dump-versiota.
2. Selvitä ennen siirtoa nykyiset testitilit ja havainnot. Älä poista mitään
   paikallisesta kannasta. Päätä erikseen, mitä yksityisiä tietoja siirretään.
3. Luo tyhjä kohdekanta PostGIS-tuella. Tarkista PostgreSQL- ja PostGIS-versiot.
4. Palauta kopio tyhjään kohdekantaan `pg_restore --no-owner --no-acl` -työkalulla.
   Älä käytä tuotavaa aineistoa uudelleen luovia tuontiskriptejä. Älä aja
   tyhjentäviä komentoja olemassa olevaan kantaan. Kokonaisen kannan palautus
   sisältää myös jo tehdyt tietokantamuutokset.
5. Vertaa lähteen ja kohteen julkisten taulujen rivimääriä, kohteiden tunnisteita,
   lähdetunnisteita ja sekvenssejä sekä pistokokein koordinaatteja ja palveluita.
   Tarkista erityisesti kohteet 96 ja 97 sekä kansallispuistot.
6. Mitätöi kohdekannassa siirretyt istunnot ennen käyttöönottoa. Tarkista,
   että pääset kirjautumaan uudelleen. Paikallinen kanta jää kehityskäyttöön.

Varmuuskopio sisältää henkilötietoja: älä lisää sitä Gitiin tai julkaisuimageen.
Palautus on testattava; pelkkä varmuuskopion olemassaolo ei riitä.

## Railway-asetukset

- Sovelluspalvelun lähde on koko repository, root directory projektin juuri.
- Dockerfile ja railway.json ovat juuressa. Start-komento tulee Dockerfilestä.
- Aseta DB_HOST, DB_PORT, DB_USER, DB_PASSWORD ja DB_NAME kohdekannan
  yksityisen yhteyden arvoilla. Älä käytä paikallista localhost:5433-osoitetta.
- Luo julkinen HTTPS-domain. Aseta FRONTEND_ORIGIN täsmälleen sen originiksi,
  esimerkiksi `https://oma-palvelu.up.railway.app`, ilman loppukauttaviivaa.
- NODE_ENV=production ja SERVE_FRONTEND=true tulevat kontista.
- Railway antaa PORT-arvon. Käynnistyksen tarkistusosoite on `/api/health`;
  se tarkistaa myös tietokantayhteyden.
- Aluksi yksi sovellusinstanssi: kirjautumisen yritysrajoitus on prosessikohtainen.
- Aseta budjettihälytys ja käyttöraja sekä varmista tietokannan varmuuskopiointi.
- Älä aktivoi automaattisia julkaisuja jokaisesta kehitysmuutoksesta ennen kuin
  julkaisukäytäntö ja palautus edelliseen versioon on sovittu.

## Puhelintestin järjestys

1. Kohteet, palvelut, puistorajat ja lähdelinkit näkyvät.
2. Kirjautuminen, oma sivu, yksityinen päiväkirja ja uloskirjautuminen toimivat.
3. GPS paikantaa puhelimella HTTPS-sivulla.
4. Lataa molemmat offline-alueet. Sulje sivu, kytke lentotila ja avaa uudelleen.
5. Tallenna testihavainto, varmista jonon säilyminen ja palauta verkkoyhteys.
6. Tarkista havainnon lähetys vain kerran ja oikean käyttäjän nimissä.
7. Testaa kirjautumisen vanheneminen ja version päivitys jonon ollessa kesken.

Paikallisen sivun IndexedDB ja offline-paketit eivät siirry uuteen osoitteeseen.
Lähetä paikalliset jonot ennen siirtymistä; älä tyhjennä selaintietoja.

## Ennen muiden testaajien kutsumista

Tietosuojasivu ja yksityinen yhteydenottolomake lisätty 2.12.2026.
Katso `docs/privacy-prelaunch.md`: migraatio `db:privacy`, ylläpitäjän
saapuneiden seuranta sekä vielä vahvistettavat julkaisutiedot.

Tietosuojakuvaus todellisen tietojenkäsittelyn mukaan, yhteydenottotapa,
menettely omien tietojen saamiseen ja poistamiseen sekä selkeät beta-rajaukset.
Tarkista palveluntarjoajan käsittelyehdot ja tietojen sijainti. Salasanan palautus
ja sähköpostin vahvistus tehdään myöhemmässä vaiheessa sovitun laajuuden mukaan.

Valmistelut eivät itsessään julkaise palvelua tai siirrä tietokantaa.

## Tarkistettu paikallisesti 12.11.2026

- Backendin 84 yksikkötestiä ja 4 eristettyä HTTP-testiä läpi.
- Frontendin 11 yksikkötestiä läpi; paikallinen ja /api-build onnistuvat.
- Julkaisuasetusten koeajo erillisessä portissa: frontend, /api/health,
  128 kohdetta (myös 96 ja 97), 9 puiston rajat ja offline-tiedostot löytyvät.
- Yksityiset API-reitit palauttavat kirjautumattomalle 401 ja no-store.
- Tietokantaan ei tehty kirjoituksia näissä tarkistuksissa.

Vielä ennen julkaisua: Docker-image täytyy rakentaa ja kokeilla. Koneelta ei
löytynyt Dockeria. Lisäksi varmuuskopio, palautuksen kokeilu ja tietojen vertailu
tehdään ennen varsinaista tietokannan siirtoa. HTTPS-evästeen ja puhelimen
offline-toiminnan lopullinen testi tehdään Railwayn testiosoitteessa.
