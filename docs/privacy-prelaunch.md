# Tietosuoja ennen ulkoista testausta

Toteutus 2.12.2026: `#/privacy` on oma julkinen tietosuojasivu. Siihen johtaa
alareunan pieni linkki sekä lyhyt rekisteröitymisen ohje. Lomake on vain tällä
sivulla, ei etusivun nostona. Rekisterinpitäjän nimeksi annettu Tiina S.
Henkilökohtaista yhteyssähköpostia ei tallenneta julkiseen koodiin tai sivulle.

## Yhteydenottopyyntöjen käsittely

- `POST /privacy/requests` toimii ilman tiliä ja tarkistaa kirjoituspyynnön
  Originin. Enintään 5 yritystä tunnissa/IP/palvelinprosessi; IP-laskuri on vain
  muistissa. Tietokantaan tallentuvat viesti, vastausosoite, aikaleima ja UUID.
- Tietokantamuutos `010-privacy-requests.sql` lisää vain uuden taulun.
  Aja `.\retki.cmd backend db:privacy` jokaisessa käytettävässä kannassa ennen
  tämän version käyttöönottoa. Paikalliseen kantaan päivitys tehty 2.12.2026.
- Pyynnöt näkyvät tietosuojasivun lopussa kirjautuneelle `admin`-roolille.
  Palvelin tarkistaa roolin myös luku- ja poistopyynnöissä; tavallisen tilin
  käyttöliittymän muokkaaminen ei avaa tietoja.
- **Sähköposti-ilmoituksia tai automaattisia vastauksia ei lähetetä.** Ylläpitäjän
  on tarkistettava saapuneet säännöllisesti, esimerkiksi jokaisena arkipäivänä.
  Varmista ennen kutsutestiä, että oma olemassa oleva tilisi on ylläpitäjä ja
  näet saapuneiden näkymän. Roolia ei muutettu tämän työn yhteydessä.
- Vastaa pyynnössä annettuun osoitteeseen käsin. Tarkista henkilöllisyys
  suhteessa pyyntöön, älä lähetä tietokantakopiota tai muiden henkilöiden tietoja.
  Pelkkä lomakkeeseen kirjoitettu sähköposti ei todista tilin omistajuutta.
- Kirjaa vastaanotto, käsittely, vastaus ja perustelut suojattuun seurantaan.
  Vastaa kuukaudessa; ilmoita mahdollisesta perustellusta lisäajasta ajoissa.
- Kun käsittely ja välttämätön seuranta ovat päättyneet, poista viesti
  ylläpitonäkymän vahvistettavalla poistolla. Ei automaattista poistotyötä.
  Älä poista keskeneräistä pyyntöä ilman muuta toimivaa käsittelyseurantaa.
- Jos vastausosoitteena käytetään henkilökohtaista sähköpostia, osoite näkyy
  viestin vastaanottajalle. Sivusto ei julkaise rekisterinpitäjän sähköpostia.

## Vahvistettava ennen ulkoisten käyttäjien tietoja

1. Rekisterinpitäjän yksiselitteinen tunnistettavuus: varmista, riittääkö annettu
   nimi Tiina S vai tarvitaanko täysi nimi tai muu yksilöivä tieto.
2. Hosting ja käsittelijät: Railwayn valittu alue, käsittelysopimus,
   alikäsittelijät ja ETA:n ulkopuolisten siirtojen mekanismit; pelkkä EU-alue
   ei ratkaise kaikkia siirtokysymyksiä. Päivitä julkisen sivun testikuvaus.
3. Vahvista tilien, sisältöjen, lokien, varmuuskopioiden ja pyyntöjen
   säilytyskäytäntö. Testaa henkilötietojen poistaminen ja palautuskopioiden
   menettely niin, ettei poistettua tiliä palauteta vahingossa aktiiviseksi.
4. Tarkista tässä sivussa käytetyt oikeusperusteet: palvelusopimuksen
   välttämättömyys, väärinkäytön estämisen oikeutettu etu ja tasapainotus sekä
   oikeuspyyntöjen lakisääteinen velvoite. Älä käsittele tietosuojaselostetta
   yleissuostumuksena. Tarkista erikseen mahdolliset lasten käyttäjätilit.
5. Toimiva ylläpitotili, pyynnön vastaanotto- ja vastauskokeilu, tietopyynnön
   toteutus sekä poistopyynnön käsittely. Lomake ei itsessään toteuta poistoa.
6. Eväste-/laitetallennuskäytäntö ja OSM-karttapalvelun käyttö arvioidaan
   lopullista julkaisua varten. Ulkoinen Google Fonts -lataus poistettiin.

Tämä toteutus ei ole vahvistus kaikkien GDPR-velvoitteiden täyttymisestä.
Julkinen teksti kertoo avoimesti vielä vahvistamattomat julkaisuympäristön tiedot.

Lähteet: [EDPB, rekisteröityjen oikeudet ja informointi](https://www.edpb.europa.eu/sme/be-compliant/respect-individuals-rights_en),
[EDPB, käsittelyn oikeusperusteet](https://www.edpb.europa.eu/sme/be-compliant/process-personal-data-lawfully_en).
