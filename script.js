/* =====================================================================
   MKTech — script.js
   Tot JavaScript-ul site-ului: date produse, randare, coș, favorite,
   cont, căutare, carusel, meniu mobil, formular de contact.
   Vanilla JS, fără librării externe.

   CUPRINS
   1.  Configurare (link-uri social media, spot video, folder imagini, formular contact)
   1B. Date de completat de Robert (organigramă, noutăți, data actualizării)
   1C. Limbi și traducere (RO / EN / ES / DE) + dicționarul UI_DICT
   2.  Categorii & catalog produse (nume și descrieri în 4 limbi)
   3.  Utilitare (formatare preț, căutare, localStorage, iconițe)
   4.  Coș, favorite, cont (stocate în localStorage)
   5.  Header, navigare, footer (comune pe toate paginile)
   6.  Căutare live
   7.  Card produs + notificări (toast)
   8.  Pagini: index, produse, produs, coș, favorite, cont, contact,
       organigramă (despre), noutăți, listă de prețuri
   9.  Pornire
   10. Stoc, TVA, Supabase (mesaje, recenzii, newsletter), spot video,
       întrebări frecvente, asistent virtual
   ===================================================================== */

'use strict';

/* =====================================================================
   1. CONFIGURARE — AICI modifici setările site-ului
   ===================================================================== */
const CONFIG = {
  /* Folderul în care stau TOATE imaginile (logo, bannere, produse):
     folderul „imagini”, aflat lângă index.html. */
  imageFolder: 'imagini/',

  /* ✏️ LINK-URI SOCIAL MEDIA (apar în footer, pe toate paginile).
     Lipește linkul complet al paginii, care începe cu https://, de ex.:
       instagram: 'https://www.instagram.com/numele_paginii/',
     În footer apar DOAR iconițele care au un link real (care începe cu https://).
     Cât timp o valoare rămâne goală (''), iconița ei nu apare deloc.
     Dacă toate trei sunt goale, blocul cu social media dispare complet.
     Linkurile se deschid într-un tab nou. */
  social: {
    instagram: 'https://www.instagram.com/mktech.srl',
    tiktok: 'https://www.tiktok.com/@mktech.srl',
    facebook: '',
  },

  /* ✏️ SPOT VIDEO (pagina principală, secțiunea „Descoperă MKTech”)
     Pune aici DOAR ID-ul video-ului de pe YouTube, între ghilimele.
     ID-ul e partea de după „v=” din link:
       https://www.youtube.com/watch?v=dQw4w9WgXcQ  →  videoYoutubeId: 'dQw4w9WgXcQ'
     (merge și din linkul scurt https://youtu.be/dQw4w9WgXcQ — tot ce e după „youtu.be/”).
     Cât timp rămâne gol (''), secțiunea video nu apare deloc pe site. */
  videoYoutubeId: '',

  /* ✏️ FORMULAR DE CONTACT (contact.html, „Trimite-ne un mesaj”)
     Fiecare mesaj se salvează în Supabase, în tabela „mesaje” (vezi supabase-final.sql);
     îl vezi în Supabase → Table Editor → mesaje.
     OPȚIONAL — ca mesajele să-ți vină și pe email, prin Formspree:
       1. Intră pe https://formspree.io și fă-ți un cont gratuit.
       2. Apasă „New form”, dă-i un nume (ex. „Contact MKTech”) și emailul unde vrei mesajele.
       3. Copiază endpoint-ul primit, arată ca: https://formspree.io/f/abcdwxyz
       4. Lipește-l mai jos, între ghilimele: contactFormEndpoint: 'https://formspree.io/f/abcdwxyz'
     Dacă rămâne gol (''), mesajele se salvează doar în Supabase. */
  contactFormEndpoint: '',

  /* Cantitatea maximă dintr-un produs care poate fi pusă în coș */
  maxQty: 99,

  /* Bannerele din caruselul de pe pagina principală.
     Dimensiune recomandată: 1600 × 500 px. Ține textul și elementele importante
     în zona centrală, pentru că pe telefon marginile laterale se decupează puțin.
     href = pagina deschisă la click pe banner (poți pune și produs.html?id=laptop-5). */
  banners: [
    { file: 'banner1.png', alt: 'Ofertele MKTech', href: 'produse.html' },
    { file: 'banner2.png', alt: 'Echipamente pentru birou', href: 'produse.html#monitoare' },
    { file: 'banner3.png', alt: 'Laptopuri și unități PC', href: 'produse.html#laptopuri' },
  ],
  bannerInterval: 5500, // milisecunde între slide-uri

  /* Galeria (galerie.html): întâi pozele echipei (imagini/echipa1.png … echipa5.png),
     apoi restul pozelor (imagini/poza1.png … poza20.png). */
  teamPhotoCount: 5,
  galleryCount: 20,
};

/* =====================================================================
   1B. DATE DE COMPLETAT DE ROBERT (organigramă, noutăți, data actualizării)
   ===================================================================== */

/* ✏️ DATA ULTIMEI ACTUALIZĂRI — apare în footer, pe toate paginile.
   ATENȚIE: se schimbă DOAR manual, de aici. Site-ul e static (fără server),
   deci nu se actualizează singur. Modific-o de fiecare dată când schimbi
   ceva important pe site (produse, prețuri, texte, poze). */
const ULTIMA_ACTUALIZARE = '20 decembrie 2026';

/* ✏️ DATELE DE IDENTIFICARE ALE FIRMEI — apar în footer (pe toate paginile) și pe contact.html.
   Le modifici o singură dată, de aici.
   CUI — de adăugat: când îl afli, îl scrii între ghilimele la `cui`.
   Cât timp `cui` rămâne gol (''), rândul cu CUI NU se afișează nicăieri. */
const DATE_FIRMA = {
  denumire: 'F.E. MKTech S.R.L.',
  statut: 'firmă de exercițiu înregistrată în rețeaua ROCT',
  regCom: 'J39/21/5.10.2012',
  caen: '4650',
  caenDescriere: 'Comerț cu ridicata al echipamentului informatic și de telecomunicații',
  cui: '', // CUI — de adăugat
  persoanaContact: 'Constantin Maria',
  adresa: 'Bulevardul Gării 25, Focșani, jud. Vrancea',
  telefon: '0237 212 544',
  email: 'mktech2026@yahoo.com',
};

/* ✏️ ORGANIGRAMA (apare în despre.html, secțiunea „Organigramă”)
   Structura reală a firmei MK Tech S.R.L.
   - `conducere`     → nivelurile de sus, unul sub altul: AGA → CA → MG
   - `departamente`  → cele trei direcții, fiecare cu birourile și membrii ei
   - `subordonate`   → birourile/departamentele aflate în subordinea altui birou
   - `membri`        → lista de nume afișată în fiecare cutie
   Denumirile funcțiilor și ale birourilor sunt traduse automat în EN/ES/DE
   (vezi dicționarul UI_DICT); numele persoanelor rămân la fel în toate limbile. */
const ORGANIGRAMA = {
  conducere: [
    { rol: 'AGA', detaliu: 'Adunarea Generală a Asociaților', membri: ['Gavrilă', 'Ghencea'] },
    { rol: 'CA', detaliu: 'Consiliul de Administrație', membri: ['Constantin', 'Negoiță', 'Gogonel'] },
    { rol: 'MG', detaliu: 'Manager General', membri: ['Negoiță'] },
  ],
  departamente: [
    {
      rol: 'Manager comercial',
      nume: 'Gogonel',
      icon: 'tag',
      birouri: [
        {
          titlu: 'B. Com',
          detaliu: 'Birou comercial',
          membri: ['Sava', 'Răzmeriță'],
          /* departamentele din subordinea biroului comercial */
          subordonate: [
            { titlu: 'D. Aprovizionare', detaliu: 'Departament aprovizionare', membri: ['Dragu', 'Corcoz', 'Cristea', 'Ene'] },
            { titlu: 'D. Desfacere', detaliu: 'Departament desfacere', membri: ['Moise', 'Iordache', 'Mihăilă', 'Manolache'] },
          ],
        },
        { titlu: 'B. MK', detaliu: 'Birou marketing', membri: ['Măciucă', 'Matei'] },
      ],
    },
    {
      rol: 'Director economic',
      nume: 'Gavrilă',
      icon: 'bag',
      birouri: [
        { titlu: 'Birou contabil', membri: ['Barniță', 'Tîrlă', 'Băjenaru'] },
        { titlu: 'Compartiment IT', membri: ['Vișoiu', 'Bălălău', 'Piftor'] },
      ],
    },
    {
      rol: 'Manager resurse umane',
      nume: 'Ghencea',
      icon: 'users',
      birouri: [
        { titlu: 'Birou calcul salarii', membri: ['Costăchioiu', 'Platon'] },
        { titlu: 'Birou resurse umane', membri: ['Olteanu', 'Cârjică', 'Vîlcu'] },
      ],
    },
  ],
};

/* ✏️ NOUTĂȚI (apar în noutati.html, „Forum de noutăți”)
   ROBERT: completează aici știrile — câte un obiect { } pentru fiecare.
   - `data`    → data afișată pe card (ex. 'Octombrie 2026'); data_en / data_es / data_de = traducerile
   - `imagine` → numele fișierului din folderul „imagini” (dacă lipsește poza,
                 cardul apare cu un antet decorativ în culorile firmei)
   - `titlu` și `text` → conținutul știrii, în română
   - traduceri: titlu_en / text_en, titlu_es / text_es, titlu_de / text_de
     (dacă lipsesc, se afișează automat varianta în română)
   - link în text: scrii [textul linkului](pagina.html), ca în ultima știre
   Prima știre din listă apare prima pe pagină. */
const NOUTATI = [
  {
    data: 'Octombrie 2026',
    data_en: 'October 2026',
    data_es: 'Octubre de 2026',
    data_de: 'Oktober 2026',
    imagine: 'stire1.png',
    titlu: 'Primul stoc de produse al noii echipe MK Tech',
    text: 'Noua echipă a F.E. MK Tech S.R.L., formată din elevii clasei a XI-a A, a primit primul stoc de produse de când a preluat firma. Am completat oferta în toate cele cinci categorii: monitoare, periferice, unități PC, laptopuri, plus consumabile și rechizite. Fiecare produs a fost ales după raportul calitate-preț și după ce are nevoie un birou modern. Toate produsele sunt deja în catalogul online, cu descrieri complete și prețuri afișate clar.',
    titlu_en: 'The first stock of products for the new MK Tech team',
    text_en: 'The new team of F.E. MK Tech S.R.L., made up of the students of class 11 A, has received its first stock of products since taking over the company. We completed the offer in all five categories: monitors, peripherals, desktop PCs, laptops, plus supplies and consumables. Every product was chosen for its value for money and for what a modern office actually needs. All the products are already in the online catalog, with full descriptions and clearly displayed prices.',
    titlu_es: 'El primer stock de productos del nuevo equipo de MK Tech',
    text_es: 'El nuevo equipo de F.E. MK Tech S.R.L., formado por los alumnos de 11.º A, ha recibido su primer stock de productos desde que asumió la empresa. Hemos completado la oferta en las cinco categorías: monitores, periféricos, ordenadores de sobremesa, portátiles, además de consumibles y material de oficina. Cada producto se ha elegido por su relación calidad-precio y por lo que necesita realmente una oficina moderna. Todos los productos ya están en el catálogo en línea, con descripciones completas y precios indicados con claridad.',
    titlu_de: 'Der erste Warenbestand des neuen MK-Tech-Teams',
    text_de: 'Das neue Team der F.E. MK Tech S.R.L., bestehend aus den Schülerinnen und Schülern der Klasse 11 A, hat seinen ersten Warenbestand erhalten, seit es die Firma übernommen hat. Wir haben das Sortiment in allen fünf Kategorien ergänzt: Monitore, Peripheriegeräte, Desktop-PCs, Laptops sowie Verbrauchsmaterial und Bürobedarf. Jedes Produkt wurde nach dem Preis-Leistungs-Verhältnis und nach dem Bedarf eines modernen Büros ausgewählt. Alle Produkte sind bereits im Online-Katalog, mit vollständigen Beschreibungen und klar angegebenen Preisen.',
  },
  {
    data: 'Octombrie 2026',
    data_en: 'October 2026',
    data_es: 'Octubre de 2026',
    data_de: 'Oktober 2026',
    imagine: 'stire2.png',
    titlu: 'MK Tech are un site nou',
    text: 'Am lansat noul site al firmei MK Tech, unde ne poți găsi toată oferta într-un singur loc. Poți căuta rapid produse, să le pui la favorite și să le adaugi în coș. Ai și o listă de prețuri completă. Site-ul e disponibil în română, engleză, spaniolă și germană, ca să îl poată folosi și partenerii din alte țări. La târguri ne găsești și prin codul QR de pe materialele noastre.',
    titlu_en: 'MK Tech has a new website',
    text_en: 'We have launched the new MK Tech website, where you can find our whole offer in one place. You can search for products quickly, save them to favorites and add them to the cart. There is also a full price list. The site is available in Romanian, English, Spanish and German, so partners from other countries can use it too. At trade fairs you can also find us through the QR code on our materials.',
    titlu_es: 'MK Tech tiene una web nueva',
    text_es: 'Hemos lanzado la nueva web de MK Tech, donde puedes encontrar toda nuestra oferta en un solo lugar. Puedes buscar productos rápidamente, guardarlos en favoritos y añadirlos al carrito. También tienes una lista de precios completa. La web está disponible en rumano, inglés, español y alemán, para que también la puedan usar los socios de otros países. En las ferias también nos encuentras mediante el código QR de nuestros materiales.',
    titlu_de: 'MK Tech hat eine neue Website',
    text_de: 'Wir haben die neue Website von MK Tech gestartet, auf der du unser gesamtes Angebot an einem Ort findest. Du kannst Produkte schnell suchen, zu den Favoriten hinzufügen und in den Warenkorb legen. Außerdem gibt es eine vollständige Preisliste. Die Website ist auf Rumänisch, Englisch, Spanisch und Deutsch verfügbar, damit sie auch Partner aus anderen Ländern nutzen können. Auf Messen findest du uns auch über den QR-Code auf unseren Materialien.',
  },
  {
    data: 'Octombrie 2026',
    data_en: 'October 2026',
    data_es: 'Octubre de 2026',
    data_de: 'Oktober 2026',
    imagine: 'stire3.png',
    titlu: 'Reduceri în fiecare categorie de produse',
    text: 'Ca să sărbătorim noul început, am pus câte o reducere în fiecare categorie de produse. Le găsești pe toate pe pagina [Reduceri](reduceri.html) din meniul Produse și în secțiunea „Top reduceri” de pe pagina principală. Ofertele sunt valabile în limita stocului disponibil.',
    titlu_en: 'Discounts in every product category',
    text_en: 'To celebrate the new beginning, we have added one discount in every product category. You can find them all on the [Discounts](reduceri.html) page in the Products menu and in the “Top Deals” section on the home page. The offers are valid while stocks last.',
    titlu_es: 'Descuentos en todas las categorías de productos',
    text_es: 'Para celebrar el nuevo comienzo, hemos puesto un descuento en cada categoría de productos. Los encuentras todos en la página [Descuentos](reduceri.html) del menú Productos y en la sección «Mejores ofertas» de la página principal. Las ofertas son válidas hasta agotar existencias.',
    titlu_de: 'Rabatte in jeder Produktkategorie',
    text_de: 'Um den Neuanfang zu feiern, haben wir in jeder Produktkategorie einen Rabatt eingerichtet. Du findest sie alle auf der Seite [Rabatte](reduceri.html) im Menü Produkte und im Bereich „Top-Angebote“ auf der Startseite. Die Angebote gelten, solange der Vorrat reicht.',
  },
];


/* =====================================================================
   1C. LIMBI ȘI TRADUCERE (Română / English / Español / Deutsch)

   CUM FUNCȚIONEAZĂ (pe scurt):
   - Textele site-ului se scriu normal, în ROMÂNĂ, direct în HTML sau în JS.
   - Dicționarul UI_DICT de mai jos leagă fiecare text românesc de cele 3 traduceri.
   - Când vizitatorul schimbă limba, textele de pe pagină sunt înlocuite automat,
     iar alegerea se salvează în localStorage (cheia „mktech_lang”).
   - Dacă un text NU are traducere în dicționar, rămâne afișat în română (fallback).

   CA SĂ ADAUGI UN TEXT NOU TRADUS:
     1. scrii textul în română, ca de obicei;
     2. adaugi o linie în UI_DICT, exact cu textul românesc între ghilimele:
        'Textul meu nou': ['English text', 'Texto en español', 'Deutscher Text'],

   ATENȚIE: prețurile rămân în LEI în toate limbile (nu se face conversie valutară).
   ===================================================================== */
const LANGS = [
  { code: 'ro', short: 'RO', label: 'Română' },
  { code: 'en', short: 'EN', label: 'English' },
  { code: 'es', short: 'ES', label: 'Español' },
  { code: 'de', short: 'DE', label: 'Deutsch' },
];

/* poziția fiecărei limbi în listele din UI_DICT: ['EN', 'ES', 'DE'] */
const LANG_INDEX = { en: 0, es: 1, de: 2 };

let CURRENT_LANG = 'ro';

/* ✏️ DICȚIONARUL DE TRADUCERI
   Format:  'text în română': ['English', 'Español', 'Deutsch'],
   Textele care nu apar aici rămân afișate în română. */
const UI_DICT = {
  /* ----- Meniu, header, căutare ----- */
  'Produse': ['Products', 'Productos', 'Produkte'],
  'Acasă': ['Home', 'Inicio', 'Startseite'],
  'Despre noi': ['About Us', 'Sobre nosotros', 'Über uns'],
  'Contact': ['Contact', 'Contacto', 'Kontakt'],
  'Noutăți': ['News', 'Noticias', 'Neuigkeiten'],
  'Cont': ['Account', 'Cuenta', 'Konto'],
  'Favorite': ['Favorites', 'Favoritos', 'Favoriten'],
  'Coș': ['Cart', 'Carrito', 'Warenkorb'],
  'Meniu': ['Menu', 'Menú', 'Menü'],
  'Soluții smart pentru birou!': ['Smart solutions for your office!', '¡Soluciones inteligentes para la oficina!', 'Smarte Lösungen fürs Büro!'],
  'Caută monitoare, laptopuri…': ['Search monitors, laptops…', 'Buscar monitores, portátiles…', 'Monitore, Laptops suchen…'],
  'Caută produse': ['Search products', 'Buscar productos', 'Produkte suchen'],
  'Șterge căutarea': ['Clear search', 'Borrar búsqueda', 'Suche löschen'],
  'Sari la conținut': ['Skip to content', 'Saltar al contenido', 'Zum Inhalt springen'],
  'MKTech — pagina principală': ['MKTech — home page', 'MKTech — página principal', 'MKTech — Startseite'],
  'Cont, favorite și coș': ['Account, favorites and cart', 'Cuenta, favoritos y carrito', 'Konto, Favoriten und Warenkorb'],
  'Navigare principală': ['Main navigation', 'Navegación principal', 'Hauptnavigation'],
  'Vezi toate produsele': ['See all products', 'Ver todos los productos', 'Alle Produkte ansehen'],
  'Schimbă limba site-ului': ['Change site language', 'Cambiar el idioma del sitio', 'Sprache der Website ändern'],
  'Coșul de cumpărături': ['Shopping cart', 'Carrito de compra', 'Warenkorb'],
  'Breadcrumb': ['Breadcrumb', 'Ruta de navegación', 'Navigationspfad'],
  'Rezultate căutare': ['Search results', 'Resultados de búsqueda', 'Suchergebnisse'],
  'Niciun produs găsit': ['No products found', 'No se encontraron productos', 'Keine Produkte gefunden'],
  'Nu am găsit produse pentru „': ['We found no products for “', 'No encontramos productos para «', 'Keine Produkte gefunden für „'],
  '”. Verifică ortografia sau încearcă un termen mai general.': [
    '”. Check the spelling or try a more general term.',
    '». Comprueba la ortografía o prueba con un término más general.',
    '“. Prüfe die Schreibweise oder versuche einen allgemeineren Begriff.',
  ],
  'Verifică ortografia sau încearcă un termen mai general (ex. „monitor”, „laptop”, „mouse”).': [
    'Check the spelling or try a more general term (e.g. “monitor”, “laptop”, “mouse”).',
    'Comprueba la ortografía o prueba con un término más general (p. ej. «monitor», «portátil», «ratón»).',
    'Prüfe die Schreibweise oder versuche einen allgemeineren Begriff (z. B. „Monitor“, „Laptop“, „Maus“).',
  ],
  'Vezi rezultatele în catalog': ['See results in the catalog', 'Ver los resultados en el catálogo', 'Ergebnisse im Katalog ansehen'],
  'Afișează toate produsele': ['Show all products', 'Mostrar todos los productos', 'Alle Produkte anzeigen'],
  'Sari la categorie': ['Jump to category', 'Ir a la categoría', 'Zur Kategorie springen'],
  'Caută în catalog': ['Search the catalog', 'Buscar en el catálogo', 'Im Katalog suchen'],
  'Caută în catalog…': ['Search the catalog…', 'Buscar en el catálogo…', 'Im Katalog suchen…'],
  'Închide notificarea': ['Close the notification', 'Cerrar la notificación', 'Benachrichtigung schließen'],

  /* ----- Categorii ----- */
  'Monitoare': ['Monitors', 'Monitores', 'Monitore'],
  'Periferice': ['Peripherals', 'Periféricos', 'Peripheriegeräte'],
  'Unități': ['Desktop PCs', 'Ordenadores de sobremesa', 'Desktop-PCs'],
  'Laptopuri': ['Laptops', 'Portátiles', 'Laptops'],
  'Consumabile și rechizite': ['Supplies & Consumables', 'Consumibles y material de oficina', 'Verbrauchsmaterial & Bürobedarf'],
  'Consumabile': ['Supplies', 'Consumibles', 'Verbrauchsmaterial'],
  'Monitor': ['Monitor', 'Monitor', 'Monitor'],
  'Unitate PC': ['Desktop PC', 'Ordenador de sobremesa', 'Desktop-PC'],

  /* ----- Pagina principală ----- */
  'MKTech — Electronice și birotică': ['MKTech — Electronics and office supplies', 'MKTech — Electrónica y material de oficina', 'MKTech — Elektronik und Bürobedarf'],
  'Selecția MKTech': ['MKTech Selection', 'Selección MKTech', 'MKTech Auswahl'],
  'Produse recomandate': ['Recommended Products', 'Productos recomendados', 'Empfohlene Produkte'],
  'Toate produsele': ['All Products', 'Todos los productos', 'Alle Produkte'],
  'Prețuri reduse': ['Discounted Prices', 'Precios reducidos', 'Reduzierte Preise'],
  'Top reduceri': ['Top Deals', 'Mejores ofertas', 'Top-Angebote'],
  'Câte o ofertă din fiecare categorie.': ['One deal from each category.', 'Una oferta de cada categoría.', 'Ein Angebot aus jeder Kategorie.'],
  'De ce să cumperi de la MKTech': ['Why buy from MKTech', 'Por qué comprar en MKTech', 'Warum bei MKTech kaufen'],
  'Livrare rapidă': ['Fast Delivery', 'Entrega rápida', 'Schneller Versand'],
  'Comenzile pleacă repede spre tine': ['Orders ship quickly to you', 'Los pedidos salen rápido hacia ti', 'Bestellungen werden schnell versendet'],
  'Garanție inclusă': ['Warranty Included', 'Garantía incluida', 'Garantie inbegriffen'],
  'Pentru echipamentele din catalog': ['For all catalog equipment', 'Para los equipos del catálogo', 'Für alle Geräte im Katalog'],
  'Plată securizată': ['Secure Payment', 'Pago seguro', 'Sichere Zahlung'],
  'Date protejate la fiecare comandă': ['Data protected on every order', 'Datos protegidos en cada pedido', 'Daten bei jeder Bestellung geschützt'],
  'Suport dedicat': ['Dedicated Support', 'Soporte dedicado', 'Persönlicher Support'],
  'Te ajutăm să alegi produsul potrivit': ['We help you choose the right product', 'Te ayudamos a elegir el producto adecuado', 'Wir helfen dir, das richtige Produkt zu wählen'],
  'Bannere promoționale': ['Promotional banners', 'Banners promocionales', 'Werbebanner'],
  'Bannerul anterior': ['Previous banner', 'Banner anterior', 'Vorheriges Banner'],
  'Bannerul următor': ['Next banner', 'Banner siguiente', 'Nächstes Banner'],
  'Ofertele MKTech': ['MKTech deals', 'Ofertas MKTech', 'MKTech Angebote'],
  'Echipamente pentru birou': ['Office equipment', 'Equipos de oficina', 'Büroausstattung'],
  'Laptopuri și unități PC': ['Laptops and desktop PCs', 'Portátiles y ordenadores de sobremesa', 'Laptops und Desktop-PCs'],

  /* ----- Card produs & pagina de produs ----- */
  'Adaugă în coș': ['Add to Cart', 'Añadir al carrito', 'In den Warenkorb'],
  'Adăugat': ['Added', 'Añadido', 'Hinzugefügt'],
  'Adaugă la favorite': ['Add to Favorites', 'Añadir a favoritos', 'Zu Favoriten hinzufügen'],
  'Elimină de la favorite': ['Remove from Favorites', 'Quitar de favoritos', 'Aus Favoriten entfernen'],
  'Elimină': ['Remove', 'Quitar', 'Entfernen'],
  'În favorite': ['In favorites', 'En favoritos', 'In Favoriten'],
  'Preț vechi': ['Old price', 'Precio anterior', 'Alter Preis'],
  'Preț nou': ['New price', 'Precio nuevo', 'Neuer Preis'],
  'Preț vechi:': ['Old price:', 'Precio anterior:', 'Alter Preis:'],
  'Preț nou:': ['New price:', 'Precio nuevo:', 'Neuer Preis:'],
  'Cantitate': ['Quantity', 'Cantidad', 'Menge'],
  'Scade cantitatea': ['Decrease quantity', 'Reducir cantidad', 'Menge verringern'],
  'Crește cantitatea': ['Increase quantity', 'Aumentar cantidad', 'Menge erhöhen'],
  'Specificații tehnice': ['Technical specifications', 'Especificaciones técnicas', 'Technische Daten'],
  'Vezi categoria': ['See category', 'Ver categoría', 'Kategorie ansehen'],
  'Alte imagini ale produsului': ['Other product images', 'Otras imágenes del producto', 'Weitere Produktbilder'],
  'Imaginea anterioară': ['Previous image', 'Imagen anterior', 'Vorheriges Bild'],
  'Imaginea următoare': ['Next image', 'Imagen siguiente', 'Nächstes Bild'],
  'Produsul nu a fost găsit': ['Product not found', 'Producto no encontrado', 'Produkt nicht gefunden'],
  'Produs negăsit': ['Product not found', 'Producto no encontrado', 'Produkt nicht gefunden'],
  'Link-ul poate fi greșit sau produsul nu mai există. Caută-l în catalogul nostru.': [
    'The link may be wrong or the product no longer exists. Search for it in our catalog.',
    'El enlace puede ser incorrecto o el producto ya no existe. Búscalo en nuestro catálogo.',
    'Der Link ist möglicherweise falsch oder das Produkt existiert nicht mehr. Suche es in unserem Katalog.',
  ],
  'Mergi la catalog': ['Go to catalog', 'Ir al catálogo', 'Zum Katalog'],
  'Catalog produse': ['Product catalog', 'Catálogo de productos', 'Produktkatalog'],
  '30 de produse pentru birou, școală și acasă, grupate în 5 categorii.': [
    '30 products for the office, school, and home, grouped into 5 categories.',
    '30 productos para la oficina, la escuela y el hogar, agrupados en 5 categorías.',
    '30 Produkte für Büro, Schule und Zuhause, in 5 Kategorien gegliedert.',
  ],

  /* ----- Coș & finalizare comandă ----- */
  'Coșul tău': ['Your cart', 'Tu carrito', 'Dein Warenkorb'],
  'Coșul tău este gol': ['Your cart is empty', 'Tu carrito está vacío', 'Dein Warenkorb ist leer'],
  'Adaugă produse din catalog și le vei găsi aici. Coșul rămâne salvat chiar dacă închizi browserul.': [
    'Add products from the catalog and you will find them here. Your cart stays saved even if you close the browser.',
    'Añade productos del catálogo y los encontrarás aquí. El carrito se guarda aunque cierres el navegador.',
    'Füge Produkte aus dem Katalog hinzu, dann findest du sie hier. Der Warenkorb bleibt gespeichert, auch wenn du den Browser schließt.',
  ],
  'Descoperă produsele': ['Discover the products', 'Descubre los productos', 'Produkte entdecken'],
  'Golește coșul': ['Empty the cart', 'Vaciar el carrito', 'Warenkorb leeren'],
  'Sigur vrei să golești coșul?': ['Are you sure you want to empty the cart?', '¿Seguro que quieres vaciar el carrito?', 'Möchtest du den Warenkorb wirklich leeren?'],
  'Produse în coș': ['Products in cart', 'Productos en el carrito', 'Produkte im Warenkorb'],
  'Sumar comandă': ['Order summary', 'Resumen del pedido', 'Bestellübersicht'],
  'Subtotal': ['Subtotal', 'Subtotal', 'Zwischensumme'],
  'Reduceri': ['Discounts', 'Descuentos', 'Rabatte'],
  'Total': ['Total', 'Total', 'Gesamt'],
  'Finalizează comanda': ['Place order', 'Finalizar pedido', 'Bestellung abschließen'],
  'Continuă cumpărăturile': ['Continue shopping', 'Seguir comprando', 'Weiter einkaufen'],
  'Comandă simulată.': ['Simulated order.', 'Pedido simulado.', 'Simulierte Bestellung.'],
  'MKTech este o firmă de exercițiu: nu se procesează nicio plată reală și nu se livrează produse.': [
    'MKTech is a student training company: no real payment is processed and no products are shipped.',
    'MKTech es una empresa de prácticas: no se procesa ningún pago real ni se envían productos.',
    'MKTech ist eine Übungsfirma: Es wird keine echte Zahlung verarbeitet und es werden keine Produkte geliefert.',
  ],
  'Comanda a fost plasată cu succes!': ['Your order has been placed successfully!', '¡Tu pedido se ha realizado con éxito!', 'Deine Bestellung wurde erfolgreich aufgegeben!'],
  'Mulțumim! Mai jos găsești detaliile comenzii.': ['Thank you! You will find the order details below.', '¡Gracias! A continuación encontrarás los detalles del pedido.', 'Danke! Unten findest du die Bestelldetails.'],
  'Număr comandă': ['Order number', 'Número de pedido', 'Bestellnummer'],
  'Aceasta este o': ['This is a', 'Este es un', 'Dies ist eine'],
  'comandă simulată': ['simulated order', 'pedido simulado', 'simulierte Bestellung'],
  '(proiect de firmă de exercițiu). Nu s-a efectuat nicio plată și nu se livrează produse.': [
    '(student training company project). No payment was made and no products will be shipped.',
    '(proyecto de empresa de prácticas). No se ha realizado ningún pago ni se enviarán productos.',
    '(Schulprojekt, Übungsfirma). Es wurde keine Zahlung getätigt und es werden keine Produkte geliefert.',
  ],
  'Înapoi la magazin': ['Back to the shop', 'Volver a la tienda', 'Zurück zum Shop'],
  'Produs eliminat din coș': ['Product removed from cart', 'Producto eliminado del carrito', 'Produkt aus dem Warenkorb entfernt'],
  'Șterge din coș': ['Remove from cart', 'Eliminar del carrito', 'Aus dem Warenkorb entfernen'],
  'Adăugat în coș': ['Added to cart', 'Añadido al carrito', 'Zum Warenkorb hinzugefügt'],
  'Vezi coșul': ['View cart', 'Ver carrito', 'Warenkorb ansehen'],
  'Produse adăugate în coș': ['Products added to cart', 'Productos añadidos al carrito', 'Produkte zum Warenkorb hinzugefügt'],

  /* ----- Favorite ----- */
  'Produse favorite': ['Favorite products', 'Productos favoritos', 'Lieblingsprodukte'],
  'Produsele salvate rămân aici și după ce închizi browserul.': [
    'Saved products stay here even after you close the browser.',
    'Los productos guardados permanecen aquí incluso después de cerrar el navegador.',
    'Gespeicherte Produkte bleiben hier, auch nachdem du den Browser geschlossen hast.',
  ],
  'Adaugă toate în coș': ['Add all to cart', 'Añadir todo al carrito', 'Alle in den Warenkorb'],
  'Nu ai încă produse favorite': ['You have no favorite products yet', 'Aún no tienes productos favoritos', 'Du hast noch keine Lieblingsprodukte'],
  'Apasă pe inimioara de pe orice produs ca să îl salvezi aici pentru mai târziu.': [
    'Tap the heart on any product to save it here for later.',
    'Pulsa el corazón de cualquier producto para guardarlo aquí para más tarde.',
    'Tippe auf das Herz eines Produkts, um es hier für später zu speichern.',
  ],
  'Explorează catalogul': ['Explore the catalog', 'Explora el catálogo', 'Katalog erkunden'],
  'Salvat la favorite': ['Saved to favorites', 'Guardado en favoritos', 'Zu Favoriten gespeichert'],
  'Eliminat de la favorite': ['Removed from favorites', 'Quitado de favoritos', 'Aus Favoriten entfernt'],
  'Vezi favorite': ['View favorites', 'Ver favoritos', 'Favoriten ansehen'],

  /* ----- Pagini și texte adăugate ulterior ----- */
  'Forum de noutăți': ['News forum', 'Foro de noticias', 'Neuigkeiten-Forum'],
  'Reduceri': ['Discounts', 'Descuentos', 'Rabatte'],
  'Produse la reducere': ['Discounted products', 'Productos en oferta', 'Reduzierte Produkte'],
  'Toate produsele cu preț redus, dintr-un singur loc.': [
    'All discounted products, in one place.',
    'Todos los productos rebajados, en un solo lugar.',
    'Alle reduzierten Produkte an einem Ort.',
  ],
  'Momentan nu există produse la reducere.': [
    'There are no discounted products at the moment.',
    'Por el momento no hay productos en oferta.',
    'Derzeit gibt es keine reduzierten Produkte.',
  ],
  'Cost transport: 15 lei (gratuit pentru comenzi peste 300 lei).': [
    'Shipping cost: 15 lei (free for orders over 300 lei).',
    'Gastos de envío: 15 lei (gratis para pedidos de más de 300 lei).',
    'Versandkosten: 15 Lei (kostenlos ab 300 Lei Bestellwert).',
  ],
  'Termen de livrare estimat: 2–5 zile lucrătoare.': [
    'Estimated delivery time: 2–5 working days.',
    'Plazo de entrega estimado: 2–5 días laborables.',
    'Voraussichtliche Lieferzeit: 2–5 Werktage.',
  ],
  'Ghid site': ['Site guide', 'Guía del sitio', 'Website-Leitfaden'],
  'Acest ghid te ajută să găsești rapid ce cauți pe site-ul MKTech.': [
    'This guide helps you quickly find what you are looking for on the MKTech website.',
    'Esta guía te ayuda a encontrar rápidamente lo que buscas en el sitio de MKTech.',
    'Dieser Leitfaden hilft dir, schnell zu finden, was du auf der MKTech-Website suchst.',
  ],
  'Pagina principală, cu bannere, oferte și produse recomandate.': [
    'The home page, with banners, deals and recommended products.',
    'La página principal, con banners, ofertas y productos recomendados.',
    'Die Startseite mit Bannern, Angeboten und empfohlenen Produkten.',
  ],
  'Catalogul complet, grupat pe cele 5 categorii.': [
    'The full catalog, grouped into the 5 categories.',
    'El catálogo completo, agrupado en las 5 categorías.',
    'Der vollständige Katalog, in 5 Kategorien gegliedert.',
  ],
  'Produsele care au în acest moment preț redus.': [
    'The products that currently have a reduced price.',
    'Los productos que actualmente tienen precio rebajado.',
    'Die Produkte, die aktuell einen reduzierten Preis haben.',
  ],
  'Povestea firmei, misiunea, echipa și organigrama.': [
    'The company story, mission, team and organizational chart.',
    'La historia de la empresa, la misión, el equipo y el organigrama.',
    'Die Firmengeschichte, Mission, das Team und das Organigramm.',
  ],
  'Anunțuri și noutăți despre activitatea firmei.': [
    'Announcements and news about the company activity.',
    'Anuncios y novedades sobre la actividad de la empresa.',
    'Ankündigungen und Neuigkeiten zur Arbeit der Firma.',
  ],
  'Date de contact, formular de mesaje și harta cu sediul.': [
    'Contact details, message form and the map with our location.',
    'Datos de contacto, formulario de mensajes y el mapa con la sede.',
    'Kontaktdaten, Nachrichtenformular und Karte mit dem Standort.',
  ],
  'Toate produsele și prețurile într-un tabel, gata de printat.': [
    'All products and prices in a table, ready to print.',
    'Todos los productos y precios en una tabla, lista para imprimir.',
    'Alle Produkte und Preise in einer Tabelle, druckfertig.',
  ],
  'Autentificare sau creare de cont (salvat local, în browser).': [
    'Sign in or create an account (saved locally, in the browser).',
    'Inicia sesión o crea una cuenta (guardada localmente, en el navegador).',
    'Anmelden oder Konto erstellen (lokal im Browser gespeichert).',
  ],
  'Produsele salvate cu inimioara.': [
    'The products you saved with the heart icon.',
    'Los productos que has guardado con el corazón.',
    'Die Produkte, die du mit dem Herz gespeichert hast.',
  ],
  'Produsele adăugate în coș și finalizarea comenzii.': [
    'The products added to the cart and the checkout.',
    'Los productos añadidos al carrito y la finalización del pedido.',
    'Die Produkte im Warenkorb und der Bestellabschluss.',
  ],
  'Structura site-ului': ['Site structure', 'Estructura del sitio', 'Aufbau der Website'],

  /* ----- Organigramă & galerie foto ----- */
  'Adunarea Generală a Asociaților': ['General Meeting of Shareholders', 'Junta General de Socios', 'Gesellschafterversammlung'],
  'Consiliul de Administrație': ['Board of Directors', 'Consejo de Administración', 'Verwaltungsrat'],
  'Manager General': ['General Manager', 'Director General', 'Geschäftsführer'],
  'Manager comercial': ['Commercial Manager', 'Director comercial', 'Vertriebsleiter'],
  'Director economic': ['Finance Director', 'Director económico', 'Kaufmännischer Leiter'],
  'Manager resurse umane': ['HR Manager', 'Director de Recursos Humanos', 'Personalleiter'],
  'Birou comercial': ['Sales office', 'Oficina comercial', 'Vertriebsbüro'],
  'Birou marketing': ['Marketing office', 'Oficina de marketing', 'Marketingbüro'],
  'Departament aprovizionare': ['Purchasing department', 'Departamento de compras', 'Einkaufsabteilung'],
  'Departament desfacere': ['Sales department', 'Departamento de ventas', 'Verkaufsabteilung'],
  'Birou contabil': ['Accounting office', 'Oficina de contabilidad', 'Buchhaltung'],
  'Compartiment IT': ['IT department', 'Departamento de TI', 'IT-Abteilung'],
  'Birou calcul salarii': ['Payroll office', 'Oficina de nóminas', 'Lohnbuchhaltung'],
  'Birou resurse umane': ['HR office', 'Oficina de recursos humanos', 'Personalbüro'],
  'Echipa în activitate': ['The team at work', 'El equipo en acción', 'Das Team bei der Arbeit'],
  'Galerie foto': ['Photo gallery', 'Galería de fotos', 'Fotogalerie'],
  'Imagine în curând': ['Image coming soon', 'Imagen próximamente', 'Bild folgt in Kürze'],
  'Momente de la târguri, evenimente și din activitatea echipei MKTech.': [
    'Moments from trade fairs, events and the activity of the MKTech team.',
    'Momentos de ferias, eventos y de la actividad del equipo de MKTech.',
    'Momente von Messen, Veranstaltungen und aus der Arbeit des MKTech-Teams.',
  ],
  'Mai multe poze cu echipa': ['More photos of the team', 'Más fotos del equipo', 'Mehr Fotos vom Team'],
  'Momente de la târguri, evenimente și din activitatea de zi cu zi.': [
    'Moments from trade fairs, events and everyday work.',
    'Momentos de ferias, eventos y del día a día.',
    'Momente von Messen, Veranstaltungen und aus dem Arbeitsalltag.',
  ],
  'Vezi galeria foto completă': ['See the full photo gallery', 'Ver la galería de fotos completa', 'Zur vollständigen Fotogalerie'],
  'Organigrama echipei, cu membrii': ['Team chart with the members', 'Organigrama del equipo con los miembros', 'Teamorganigramm mit den Mitgliedern'],
  'Organigrama firmei MK Tech S.R.L.': ['Organizational chart of MK Tech S.R.L.', 'Organigrama de MK Tech S.R.L.', 'Organigramm der MK Tech S.R.L.'],
  'Apasă pe o organigramă ca să o vezi mărită.': [
    'Tap an organizational chart to see it enlarged.',
    'Pulsa un organigrama para verlo ampliado.',
    'Tippe auf ein Organigramm, um es vergrößert zu sehen.',
  ],
  'Poze de la târguri, evenimente și din activitatea echipei.': [
    'Photos from trade fairs, events and the team activity.',
    'Fotos de ferias, eventos y de la actividad del equipo.',
    'Fotos von Messen, Veranstaltungen und der Teamarbeit.',
  ],
  'Închide': ['Close', 'Cerrar', 'Schließen'],
  'Imagine mărită': ['Enlarged image', 'Imagen ampliada', 'Vergrößertes Bild'],

  /* ----- Formular de comandă ----- */
  'Formular de comandă': ['Order form', 'Formulario de pedido', 'Bestellformular'],
  'Nr crt': ['No.', 'N.º', 'Nr.'],
  'Denumire produs': ['Product name', 'Nombre del producto', 'Produktname'],
  'U.M.': ['Unit', 'U.M.', 'Einheit'],
  'Preț produs': ['Product price', 'Precio del producto', 'Produktpreis'],
  '— alege produsul —': ['— choose the product —', '— elige el producto —', '— Produkt wählen —'],
  '+ Adaugă produs': ['+ Add product', '+ Añadir producto', '+ Produkt hinzufügen'],
  'Șterge rândul': ['Delete the row', 'Eliminar la fila', 'Zeile löschen'],
  'Transport': ['Shipping', 'Envío', 'Versand'],
  'Gratuit': ['Free', 'Gratis', 'Kostenlos'],
  'Transport 15 lei, gratuit pentru comenzi peste 300 lei.': [
    'Shipping 15 lei, free for orders over 300 lei.',
    'Envío 15 lei, gratis para pedidos de más de 300 lei.',
    'Versand 15 Lei, kostenlos ab 300 Lei.',
  ],
  'Nume și prenume / Denumire firmă': ['Full name / Company name', 'Nombre y apellidos / Nombre de la empresa', 'Vor- und Nachname / Firmenname'],
  'Adresă de livrare': ['Delivery address', 'Dirección de entrega', 'Lieferadresse'],
  'Observații (opțional)': ['Notes (optional)', 'Observaciones (opcional)', 'Anmerkungen (optional)'],
  'Sunt de acord cu prelucrarea datelor pentru procesarea comenzii.': [
    'I agree to the processing of my data for the purpose of handling this order.',
    'Acepto el tratamiento de mis datos para gestionar el pedido.',
    'Ich stimme der Verarbeitung meiner Daten zur Bearbeitung der Bestellung zu.',
  ],
  'Termen de livrare: 2–5 zile lucrătoare. Plata: ramburs la livrare sau ordin de plată.': [
    'Delivery time: 2–5 working days. Payment: cash on delivery or bank transfer.',
    'Plazo de entrega: 2–5 días laborables. Pago: contra reembolso o transferencia.',
    'Lieferzeit: 2–5 Werktage. Zahlung: per Nachnahme oder Überweisung.',
  ],
  'Trimite comanda': ['Send the order', 'Enviar el pedido', 'Bestellung senden'],
  'Comandă nouă': ['New order', 'Pedido nuevo', 'Neue Bestellung'],
  'Ți-am trimis confirmarea pe email.': [
    'We have sent you the confirmation by email.',
    'Te hemos enviado la confirmación por correo.',
    'Wir haben dir die Bestätigung per E-Mail geschickt.',
  ],
  'Alege cel puțin un produs.': ['Choose at least one product.', 'Elige al menos un producto.', 'Wähle mindestens ein Produkt.'],
  'Completează numele sau denumirea firmei.': ['Enter your name or company name.', 'Introduce tu nombre o el de la empresa.', 'Gib deinen Namen oder Firmennamen ein.'],
  'Completează adresa de email.': ['Enter your email address.', 'Introduce tu dirección de correo.', 'Gib deine E-Mail-Adresse ein.'],
  'Completează numărul de telefon.': ['Enter your phone number.', 'Introduce tu número de teléfono.', 'Gib deine Telefonnummer ein.'],
  'Numărul de telefon nu este valid (ex. 0712 345 678).': [
    'The phone number is not valid (e.g. 0712 345 678).',
    'El número de teléfono no es válido (p. ej. 0712 345 678).',
    'Die Telefonnummer ist ungültig (z. B. 0712 345 678).',
  ],
  'Completează adresa de livrare.': ['Enter the delivery address.', 'Introduce la dirección de entrega.', 'Gib die Lieferadresse ein.'],
  'Bifează acordul pentru prelucrarea datelor.': [
    'Tick the box to agree to the processing of your data.',
    'Marca la casilla para aceptar el tratamiento de datos.',
    'Setze das Häkchen für die Datenverarbeitung.',
  ],
  'Verifică datele completate mai sus.': ['Check the details filled in above.', 'Revisa los datos introducidos arriba.', 'Prüfe die oben eingegebenen Daten.'],
  'Comanda nu a putut fi trimisă. Verifică conexiunea la internet și încearcă din nou.': [
    'The order could not be sent. Check your internet connection and try again.',
    'No se ha podido enviar el pedido. Comprueba tu conexión a internet e inténtalo de nuevo.',
    'Die Bestellung konnte nicht gesendet werden. Prüfe deine Internetverbindung und versuche es erneut.',
  ],
  'Comanda a fost înregistrată, dar emailul de confirmare nu a putut fi trimis.': [
    'The order was registered, but the confirmation email could not be sent.',
    'El pedido se ha registrado, pero no se ha podido enviar el correo de confirmación.',
    'Die Bestellung wurde erfasst, aber die Bestätigungs-E-Mail konnte nicht gesendet werden.',
  ],
  'Ai trimis deja o comandă. Mai așteaptă 30 de secunde înainte de următoarea.': [
    'You have already sent an order. Please wait 30 seconds before the next one.',
    'Ya has enviado un pedido. Espera 30 segundos antes del siguiente.',
    'Du hast bereits eine Bestellung gesendet. Warte 30 Sekunden bis zur nächsten.',
  ],
  'Organigramă': ['Organizational chart', 'Organigrama', 'Organigramm'],
  'Echipa și structura organizatorică a firmei MKTech.': [
    'The team and the organizational structure of MKTech.',
    'El equipo y la estructura organizativa de MKTech.',
    'Das Team und die Organisationsstruktur von MKTech.',
  ],
  'Vezi organigrama': ['See the organizational chart', 'Ver el organigrama', 'Organigramm ansehen'],
  'Vezi galeria foto': ['See the photo gallery', 'Ver la galería de fotos', 'Fotogalerie ansehen'],
  'Echipa și structura organizatorică a firmei.': [
    'The team and the organizational structure of the company.',
    'El equipo y la estructura organizativa de la empresa.',
    'Das Team und die Organisationsstruktur der Firma.',
  ],
  'Poze de la târguri, evenimente și din activitate.': [
    'Photos from trade fairs, events and our activity.',
    'Fotos de ferias, eventos y de nuestra actividad.',
    'Fotos von Messen, Veranstaltungen und unserer Arbeit.',
  ],
  'Povestea și valorile firmei': ['The company story and values', 'La historia y los valores de la empresa', 'Geschichte und Werte der Firma'],
  'Echipa și structura firmei': ['The team and company structure', 'El equipo y la estructura de la empresa', 'Team und Firmenstruktur'],
  'Poze de la evenimente': ['Photos from events', 'Fotos de eventos', 'Fotos von Veranstaltungen'],
  /* ----- Joacă și câștigă (joc.html) + cupoane ----- */
  'Câștigă cupoane': ['Win coupons', 'Gana cupones', 'Gutscheine gewinnen'],
  'Joacă și câștigă': ['Play and win', 'Juega y gana', 'Spielen und gewinnen'],
  'Joacă și câștigă până la −100 lei reducere!': [
    'Play and win up to −100 lei off!',
    '¡Juega y gana hasta −100 lei de descuento!',
    'Spiele und gewinne bis zu −100 Lei Rabatt!',
  ],
  '3 mini-jocuri, 2 încercări și una nouă în fiecare zi.': [
    '3 mini-games, 2 tries and a new one every day.',
    '3 minijuegos, 2 intentos y uno nuevo cada día.',
    '3 Minispiele, 2 Versuche und jeden Tag ein neuer.',
  ],
  'Joacă acum': ['Play now', 'Jugar ahora', 'Jetzt spielen'],
  'Reduceri pentru tine': ['Discounts for you', 'Descuentos para ti', 'Rabatte für dich'],
  'Joacă și câștigă reduceri!': ['Play and win discounts!', '¡Juega y gana descuentos!', 'Spiele und gewinne Rabatte!'],
  'Ai 2 încercări, plus una nouă în fiecare zi. Alege un joc și vezi ce cupon câștigi.': [
    'You have 2 tries, plus a new one every day. Pick a game and see which coupon you win.',
    'Tienes 2 intentos, más uno nuevo cada día. Elige un juego y descubre qué cupón ganas.',
    'Du hast 2 Versuche und jeden Tag einen neuen. Wähle ein Spiel und sieh, welchen Gutschein du gewinnst.',
  ],
  'Încercări rămase:': ['Tries left:', 'Intentos restantes:', 'Verbleibende Versuche:'],
  'Următoarea încercare peste': ['Next try in', 'Próximo intento en', 'Nächster Versuch in'],
  'Ai folosit încercările de azi. Revino mâine pentru o încercare nouă! Cupoanele câștigate le găsești mai jos.': [
    'You have used today’s tries. Come back tomorrow for a new one! Your coupons are listed below.',
    'Has usado los intentos de hoy. ¡Vuelve mañana para uno nuevo! Tus cupones están más abajo.',
    'Du hast die heutigen Versuche aufgebraucht. Komm morgen für einen neuen wieder! Deine Gutscheine findest du unten.',
  ],
  'Alege un joc': ['Pick a game', 'Elige un juego', 'Wähle ein Spiel'],
  'Roata norocului': ['Wheel of fortune', 'Ruleta de la suerte', 'Glücksrad'],
  'Învârte roata și vezi unde se oprește.': ['Spin the wheel and see where it stops.', 'Gira la ruleta y mira dónde se detiene.', 'Dreh das Rad und sieh, wo es stehen bleibt.'],
  'Răzuiește și câștigă': ['Scratch and win', 'Rasca y gana', 'Rubbeln und gewinnen'],
  'Răzuiește cardul argintiu și descoperă premiul.': ['Scratch the silver card and reveal the prize.', 'Rasca la tarjeta plateada y descubre el premio.', 'Rubble die silberne Karte frei und entdecke den Preis.'],
  'Mingea norocoasă': ['Lucky ball', 'La pelota de la suerte', 'Glücksball'],
  'Alege coșul în care aterizează mingea.': ['Choose the basket the ball lands in.', 'Elige la cesta en la que cae la pelota.', 'Wähle den Korb, in dem der Ball landet.'],
  'Joacă': ['Play', 'Jugar', 'Spielen'],
  '← Înapoi la jocuri': ['← Back to the games', '← Volver a los juegos', '← Zurück zu den Spielen'],
  'Cupoanele mele': ['My coupons', 'Mis cupones', 'Meine Gutscheine'],
  'Încă nu ai câștigat niciun cupon. Alege un joc de mai sus!': [
    'You have not won any coupon yet. Pick a game above!',
    'Todavía no has ganado ningún cupón. ¡Elige un juego de arriba!',
    'Du hast noch keinen Gutschein gewonnen. Wähle oben ein Spiel!',
  ],
  'Copiază': ['Copy', 'Copiar', 'Kopieren'],
  'Copiază codul': ['Copy the code', 'Copiar el código', 'Code kopieren'],
  'Copiat!': ['Copied!', '¡Copiado!', 'Kopiert!'],
  'Folosește în coș': ['Use in cart', 'Usar en el carrito', 'Im Warenkorb einlösen'],
  'Felicitări, ai câștigat!': ['Congratulations, you won!', '¡Enhorabuena, has ganado!', 'Glückwunsch, du hast gewonnen!'],
  'Mai încearcă': ['Try again', 'Inténtalo de nuevo', 'Noch einmal versuchen'],
  'Mai încearcă!': ['Try again!', '¡Inténtalo de nuevo!', 'Versuch es noch einmal!'],
  'Data viitoare ai mai mult noroc!': ['Better luck next time!', '¡Más suerte la próxima vez!', 'Beim nächsten Mal mehr Glück!'],
  'Revino mâine pentru o încercare nouă.': ['Come back tomorrow for a new try.', 'Vuelve mañana para un nuevo intento.', 'Komm morgen für einen neuen Versuch wieder.'],
  'Învârte': ['Spin', 'Girar', 'Drehen'],
  'CUPON': ['COUPON', 'CUPÓN', 'GUTSCHEIN'],
  'Mai': ['Try', 'Otra', 'Noch'],
  'încearcă': ['again', 'vez', 'einmal'],
  'Răzuiește cardul cu degetul sau cu mouse-ul.': ['Scratch the card with your finger or the mouse.', 'Rasca la tarjeta con el dedo o con el ratón.', 'Rubble die Karte mit dem Finger oder der Maus frei.'],
  'Dezvăluie premiul': ['Reveal the prize', 'Mostrar el premio', 'Preis aufdecken'],
  'RĂZUIEȘTE AICI': ['SCRATCH HERE', 'RASCA AQUÍ', 'HIER RUBBELN'],
  'Ai câștigat': ['You won', 'Has ganado', 'Du hast gewonnen'],
  'Alege un coș!': ['Choose a basket!', '¡Elige una cesta!', 'Wähle einen Korb!'],
  'Ai nimerit coșul cu premiu!': ['You picked the basket with the prize!', '¡Has acertado la cesta con premio!', 'Du hast den Korb mit dem Preis getroffen!'],
  'Premiul era în alt coș!': ['The prize was in another basket!', '¡El premio estaba en otra cesta!', 'Der Preis war in einem anderen Korb!'],
  'Gol': ['Empty', 'Vacía', 'Leer'],
  'Transport gratuit': ['Free shipping', 'Envío gratis', 'Kostenloser Versand'],
  'fără valoare minimă a comenzii': ['no minimum order value', 'sin importe mínimo de pedido', 'ohne Mindestbestellwert'],
  'Ai un cupon?': ['Have a coupon?', '¿Tienes un cupón?', 'Hast du einen Gutschein?'],
  'Aplică': ['Apply', 'Aplicar', 'Einlösen'],
  'Cupon': ['Coupon', 'Cupón', 'Gutschein'],
  'Cod invalid.': ['Invalid code.', 'Código no válido.', 'Ungültiger Code.'],
  'neaplicabil': ['not applicable', 'no aplicable', 'nicht anwendbar'],
  'Gratuit (cupon)': ['Free (coupon)', 'Gratis (cupón)', 'Kostenlos (Gutschein)'],
  'ex. MK10-H78S': ['e.g. MK10-H78S', 'p. ej. MK10-H78S', 'z. B. MK10-H78S'],
  'Trei mini-jocuri în care poți câștiga cupoane de reducere.': [
    'Three mini-games where you can win discount coupons.',
    'Tres minijuegos en los que puedes ganar cupones de descuento.',
    'Drei Minispiele, bei denen du Rabattgutscheine gewinnen kannst.',
  ],

  /* ----- Despre noi: textele firmei ----- */
  'F.E. MK Tech S.R.L. este o firmă de exercițiu care oferă echipamente IT și de birotică: monitoare, periferice, unități PC, laptopuri și consumabile și rechizite, la prețuri corecte și cu o selecție atentă a produselor.': [
    'F.E. MK Tech S.R.L. is a training company offering IT and office equipment: monitors, peripherals, desktop PCs, laptops, supplies and consumables, at fair prices and with a careful selection of products.',
    'F.E. MK Tech S.R.L. es una empresa de prácticas que ofrece equipos informáticos y de oficina: monitores, periféricos, ordenadores de sobremesa, portátiles y consumibles y material de oficina, a precios justos y con una cuidada selección de productos.',
    'Die F.E. MK Tech S.R.L. ist eine Übungsfirma, die IT- und Büroausstattung anbietet: Monitore, Peripheriegeräte, Desktop-PCs, Laptops sowie Verbrauchsmaterial und Bürobedarf, zu fairen Preisen und mit einer sorgfältigen Produktauswahl.',
  ],
  'F.E. MK Tech S.R.L. a fost înființată în anul 2012, ca firmă de exercițiu în cadrul Colegiului Economic „Mihail Kogălniceanu” din Focșani. În acest an școlar, firma este continuată de o nouă echipă formată din elevii clasei a XI-a A.': [
    'F.E. MK Tech S.R.L. was founded in 2012 as a training company at the “Mihail Kogălniceanu” Economic College in Focșani. This school year, the company is continued by a new team made up of the students of class 11 A.',
    'F.E. MK Tech S.R.L. se fundó en 2012 como empresa de prácticas en el Colegio Económico «Mihail Kogălniceanu» de Focșani. Este curso escolar, la empresa continúa con un nuevo equipo formado por los alumnos de 11.º A.',
    'Die F.E. MK Tech S.R.L. wurde 2012 als Übungsfirma am Wirtschaftskolleg „Mihail Kogălniceanu“ in Focșani gegründet. In diesem Schuljahr wird die Firma von einem neuen Team aus den Schülerinnen und Schülern der Klasse 11 A weitergeführt.',
  ],
  'Am ales domeniul electronicelor și al biroticii pentru că este un sector aflat mereu în mișcare, cu nevoi reale și constante în orice birou modern. Am construit oferta de produse pornind exact de la aceste nevoi: monitoare, periferice, unități PC, laptopuri și consumabile și rechizite, alese cu atenție pentru un raport bun calitate-preț.': [
    'We chose electronics and office equipment because it is a sector that is always moving, with real and constant needs in any modern office. We built our product range starting exactly from these needs: monitors, peripherals, desktop PCs, laptops, supplies and consumables, carefully chosen for good value for money.',
    'Elegimos el sector de la electrónica y el material de oficina porque está en constante movimiento, con necesidades reales y constantes en cualquier oficina moderna. Construimos nuestra oferta partiendo precisamente de esas necesidades: monitores, periféricos, ordenadores de sobremesa, portátiles y consumibles y material de oficina, elegidos con cuidado por su buena relación calidad-precio.',
    'Wir haben uns für Elektronik und Bürobedarf entschieden, weil diese Branche ständig in Bewegung ist und jedes moderne Büro hier einen echten, dauerhaften Bedarf hat. Unser Sortiment haben wir genau an diesem Bedarf ausgerichtet: Monitore, Peripheriegeräte, Desktop-PCs, Laptops sowie Verbrauchsmaterial und Bürobedarf, sorgfältig ausgewählt für ein gutes Preis-Leistungs-Verhältnis.',
  ],
  'Suntem la început de drum cu această echipă, iar obiectivul nostru pentru acest an școlar este să participăm la târgurile firmelor de exercițiu, să dezvoltăm parteneriate și să creștem constant, prin seriozitate și muncă în echipă.': [
    'We are at the start of the road with this team, and our goal for this school year is to take part in the training company fairs, to develop partnerships and to grow steadily, through reliability and teamwork.',
    'Estamos al principio del camino con este equipo, y nuestro objetivo para este curso escolar es participar en las ferias de empresas de prácticas, desarrollar colaboraciones y crecer de forma constante, con seriedad y trabajo en equipo.',
    'Mit diesem Team stehen wir am Anfang des Weges. Unser Ziel für dieses Schuljahr ist es, an den Übungsfirmenmessen teilzunehmen, Partnerschaften aufzubauen und stetig zu wachsen – mit Zuverlässigkeit und Teamarbeit.',
  ],
  'Misiunea noastră este să oferim echipamente electronice și de birotică de calitate, la prețuri corecte, construind în același timp o echipă solidă, cu obiective clare și o dezvoltare continuă.': [
    'Our mission is to offer quality electronic and office equipment at fair prices, while building a solid team with clear goals and continuous development.',
    'Nuestra misión es ofrecer equipos electrónicos y de oficina de calidad a precios justos, construyendo al mismo tiempo un equipo sólido, con objetivos claros y un desarrollo continuo.',
    'Unsere Mission ist es, hochwertige Elektronik und Büroausstattung zu fairen Preisen anzubieten und zugleich ein starkes Team mit klaren Zielen und stetiger Weiterentwicklung aufzubauen.',
  ],
  'Calitate': ['Quality', 'Calidad', 'Qualität'],
  'Seriozitate': ['Reliability', 'Seriedad', 'Zuverlässigkeit'],
  'Spirit de echipă': ['Team spirit', 'Espíritu de equipo', 'Teamgeist'],
  'Alegem cu atenție fiecare produs din ofertă, astfel încât clienții noștri să primească echipamente de încredere.': [
    'We carefully choose every product in our range, so that our customers receive equipment they can rely on.',
    'Elegimos con cuidado cada producto de la oferta, para que nuestros clientes reciban equipos de confianza.',
    'Wir wählen jedes Produkt unseres Sortiments sorgfältig aus, damit unsere Kunden verlässliche Geräte erhalten.',
  ],
  'Ne respectăm clienții și partenerii prin informații corecte, prețuri clare și livrare la termenul promis.': [
    'We respect our customers and partners through accurate information, clear prices and delivery on the promised date.',
    'Respetamos a nuestros clientes y socios con información correcta, precios claros y entrega en el plazo prometido.',
    'Wir respektieren unsere Kunden und Partner durch korrekte Informationen, klare Preise und Lieferung zum zugesagten Termin.',
  ],
  'Lucrăm împreună, ca o echipă formată din elevii clasei a XI-a A, pentru a duce MKTech mai departe.': [
    'We work together, as a team made up of the students of class 11 A, to take MKTech forward.',
    'Trabajamos juntos, como un equipo formado por los alumnos de 11.º A, para llevar MKTech más lejos.',
    'Wir arbeiten zusammen, als Team aus den Schülerinnen und Schülern der Klasse 11 A, um MKTech voranzubringen.',
  ],
  'MKTech este condusă de o echipă de 28 de elevi ai clasei a XI-a A.': [
    'MKTech is run by a team of 28 students of class 11 A.',
    'MKTech está dirigida por un equipo de 28 alumnos de 11.º A.',
    'MKTech wird von einem Team aus 28 Schülerinnen und Schülern der Klasse 11 A geführt.',
  ],
  'Șterge': ['Delete', 'Eliminar', 'Löschen'],
  'Locația MKTech pe hartă': ['MKTech location on the map', 'Ubicación de MKTech en el mapa', 'Standort von MKTech auf der Karte'],

  /* ----- Datele de identificare ale firmei ----- */
  'firmă de exercițiu înregistrată în rețeaua ROCT': [
    'training company registered in the ROCT network',
    'empresa de prácticas registrada en la red ROCT',
    'Übungsfirma, registriert im ROCT-Netzwerk',
  ],
  'Nr. Reg. Com.:': ['Trade Register No.:', 'N.º Reg. Mercantil:', 'Handelsregister-Nr.:'],
  'Cod CAEN:': ['CAEN code:', 'Código CAEN:', 'CAEN-Code:'],
  'Comerț cu ridicata al echipamentului informatic și de telecomunicații': [
    'Wholesale of information and communication equipment',
    'Comercio al por mayor de equipos informáticos y de telecomunicaciones',
    'Großhandel mit Geräten der Informations- und Kommunikationstechnik',
  ],
  'CUI:': ['Tax ID (CUI):', 'CIF (CUI):', 'Steuernummer (CUI):'],
  'Persoană de contact:': ['Contact person:', 'Persona de contacto:', 'Ansprechperson:'],
  'Date de identificare': ['Company details', 'Datos de la empresa', 'Firmendaten'],

  'Date de livrare': ['Delivery details', 'Datos de entrega', 'Lieferdaten'],
  'Plasează comanda': ['Place the order', 'Realizar el pedido', 'Bestellung aufgeben'],
  'Înapoi la produse': ['Back to products', 'Volver a los productos', 'Zurück zu den Produkten'],
  'Termen de livrare: 2–5 zile lucrătoare.': [
    'Delivery time: 2–5 working days.',
    'Plazo de entrega: 2–5 días laborables.',
    'Lieferzeit: 2–5 Werktage.',
  ],
  'Plata: ramburs la livrare sau ordin de plată.': [
    'Payment: cash on delivery or bank transfer.',
    'Pago: contra reembolso o transferencia bancaria.',
    'Zahlung: per Nachnahme oder Überweisung.',
  ],
  'Termen de livrare: 2–5 zile lucrătoare. Plata: ramburs la livrare sau ordin de plată.': [
    'Delivery time: 2–5 working days. Payment: cash on delivery or bank transfer.',
    'Plazo de entrega: 2–5 días laborables. Pago: contra reembolso o transferencia bancaria.',
    'Lieferzeit: 2–5 Werktage. Zahlung: per Nachnahme oder Überweisung.',
  ],
  'Verifică datele de livrare.': ['Check the delivery details.', 'Revisa los datos de entrega.', 'Prüfe die Lieferdaten.'],
  'Comenzile nu pot fi trimise momentan. Încearcă din nou mai târziu.': [
    'Orders cannot be sent at the moment. Please try again later.',
    'Los pedidos no se pueden enviar por el momento. Inténtalo de nuevo más tarde.',
    'Bestellungen können derzeit nicht gesendet werden. Versuche es später erneut.',
  ],
  'Emailul de confirmare nu a putut fi trimis.': [
    'The confirmation email could not be sent.',
    'No se ha podido enviar el correo de confirmación.',
    'Die Bestätigungs-E-Mail konnte nicht gesendet werden.',
  ],
  'Comanda a ajuns la noi.': ['Your order has reached us.', 'Tu pedido nos ha llegado.', 'Deine Bestellung ist bei uns angekommen.'],
  'Emailul de confirmare nu este încă activ, dar comanda a fost salvată.': [
    'The confirmation email is not active yet, but the order has been saved.',
    'El correo de confirmación aún no está activo, pero el pedido se ha guardado.',
    'Die Bestätigungs-E-Mail ist noch nicht aktiv, aber die Bestellung wurde gespeichert.',
  ],
  'Formularul de comandă nu este încă configurat.': [
    'The order form is not configured yet.',
    'El formulario de pedido aún no está configurado.',
    'Das Bestellformular ist noch nicht konfiguriert.',
  ],
  'Momente din activitatea firmei de exercițiu MKTech.': [
    'Moments from the activity of the MKTech training company.',
    'Momentos de la actividad de la empresa de prácticas MKTech.',
    'Momente aus der Arbeit der Übungsfirma MKTech.',
  ],
  'produse în coș': ['products in cart', 'productos en el carrito', 'Produkte im Warenkorb'],
  'produs în coș': ['product in cart', 'producto en el carrito', 'Produkt im Warenkorb'],
  'produse favorite': ['favorite products', 'productos favoritos', 'Lieblingsprodukte'],
  'produs favorit': ['favorite product', 'producto favorito', 'Lieblingsprodukt'],
  'Vezi favoritele': ['View favorites', 'Ver favoritos', 'Favoriten ansehen'],
};

/* Continuarea dicționarului: cont, contact, despre noi, noutăți, listă de prețuri, footer */
Object.assign(UI_DICT, {
  /* ----- Cont ----- */
  'Contul meu': ['My Account', 'Mi cuenta', 'Mein Konto'],
  'Contul meu MKTech': ['My MKTech account', 'Mi cuenta MKTech', 'Mein MKTech-Konto'],
  'Bine ai venit!': ['Welcome!', '¡Bienvenido!', 'Willkommen!'],
  'Autentifică-te sau creează un cont nou ca să vezi rapid coșul, favoritele și detaliile tale.': [
    'Sign in or create a new account to quickly see your cart, favorites and details.',
    'Inicia sesión o crea una cuenta nueva para ver rápidamente tu carrito, tus favoritos y tus datos.',
    'Melde dich an oder erstelle ein neues Konto, um Warenkorb, Favoriten und deine Daten schnell zu sehen.',
  ],
  'Produsele favorite, mereu la îndemână': ['Your favorite products, always at hand', 'Tus productos favoritos, siempre a mano', 'Deine Lieblingsprodukte, immer griffbereit'],
  'Coșul rămâne salvat între vizite': ['Your cart stays saved between visits', 'El carrito se guarda entre visitas', 'Der Warenkorb bleibt zwischen Besuchen gespeichert'],
  'Mesaj personalizat la finalizarea comenzii': ['A personalized message at checkout', 'Un mensaje personalizado al finalizar el pedido', 'Eine persönliche Nachricht beim Bestellabschluss'],
  'Autentificare': ['Sign in', 'Iniciar sesión', 'Anmelden'],
  'Autentifică-te': ['Sign in', 'Inicia sesión', 'Anmelden'],
  'Cont nou': ['New account', 'Cuenta nueva', 'Neues Konto'],
  'Autentificare sau cont nou': ['Sign in or new account', 'Iniciar sesión o cuenta nueva', 'Anmelden oder neues Konto'],
  'Email': ['Email', 'Correo electrónico', 'E-Mail'],
  'Parolă': ['Password', 'Contraseña', 'Passwort'],
  'Parolă (minimum 6 caractere)': ['Password (minimum 6 characters)', 'Contraseña (mínimo 6 caracteres)', 'Passwort (mindestens 6 Zeichen)'],
  'Arată parola': ['Show password', 'Mostrar contraseña', 'Passwort anzeigen'],
  'Ascunde parola': ['Hide password', 'Ocultar contraseña', 'Passwort verbergen'],
  'Intră în cont': ['Sign in', 'Entrar en la cuenta', 'Anmelden'],
  'Nu ai cont?': ['No account yet?', '¿No tienes cuenta?', 'Noch kein Konto?'],
  'Creează unul acum': ['Create one now', 'Crea una ahora', 'Jetzt eines erstellen'],
  'Ai deja cont?': ['Already have an account?', '¿Ya tienes cuenta?', 'Schon ein Konto?'],
  'Nume': ['Name', 'Nombre', 'Name'],
  'Prenume Nume': ['First name Last name', 'Nombre y apellidos', 'Vorname Nachname'],
  'Creează contul': ['Create account', 'Crear la cuenta', 'Konto erstellen'],
  'Cont demonstrativ.': ['Demo account.', 'Cuenta de demostración.', 'Demo-Konto.'],
  'Datele se salvează doar în acest browser (localStorage), necriptat — nu sunt sincronizate pe alte dispozitive. Nu folosi o parolă pe care o ai la alte conturi.': [
    'Data is saved only in this browser (localStorage), unencrypted — it is not synced to other devices. Do not use a password you use for other accounts.',
    'Los datos se guardan solo en este navegador (localStorage), sin cifrar: no se sincronizan con otros dispositivos. No uses una contraseña que tengas en otras cuentas.',
    'Die Daten werden nur in diesem Browser (localStorage) gespeichert, unverschlüsselt — sie werden nicht mit anderen Geräten synchronisiert. Verwende kein Passwort, das du für andere Konten nutzt.',
  ],
  'Detaliile contului': ['Account details', 'Datos de la cuenta', 'Kontodaten'],
  'Cont creat': ['Account created', 'Cuenta creada', 'Konto erstellt'],
  'Deconectare': ['Sign out', 'Cerrar sesión', 'Abmelden'],
  'Ești autentificat în contul tău MKTech.': ['You are signed in to your MKTech account.', 'Has iniciado sesión en tu cuenta MKTech.', 'Du bist in deinem MKTech-Konto angemeldet.'],
  'Te-ai deconectat': ['You have signed out', 'Has cerrado sesión', 'Du hast dich abgemeldet'],
  'Te așteptăm înapoi!': ['We hope to see you back!', '¡Te esperamos de vuelta!', 'Wir freuen uns auf deinen nächsten Besuch!'],
  'Te-ai autentificat cu succes.': ['You have signed in successfully.', 'Has iniciado sesión correctamente.', 'Du hast dich erfolgreich angemeldet.'],
  'Introdu adresa de email.': ['Enter your email address.', 'Introduce tu dirección de correo.', 'Gib deine E-Mail-Adresse ein.'],
  'Adresa de email nu este validă.': ['The email address is not valid.', 'La dirección de correo no es válida.', 'Die E-Mail-Adresse ist ungültig.'],
  'Introdu parola.': ['Enter your password.', 'Introduce tu contraseña.', 'Gib dein Passwort ein.'],
  'Introdu numele tău.': ['Enter your name.', 'Introduce tu nombre.', 'Gib deinen Namen ein.'],
  'Introdu numele tău (minimum 2 caractere).': ['Enter your name (minimum 2 characters).', 'Introduce tu nombre (mínimo 2 caracteres).', 'Gib deinen Namen ein (mindestens 2 Zeichen).'],
  'Parola trebuie să aibă cel puțin 6 caractere.': ['The password must be at least 6 characters long.', 'La contraseña debe tener al menos 6 caracteres.', 'Das Passwort muss mindestens 6 Zeichen lang sein.'],
  'Nu există niciun cont cu acest email.': ['There is no account with this email.', 'No existe ninguna cuenta con este correo.', 'Es gibt kein Konto mit dieser E-Mail.'],
  'Parola este incorectă.': ['The password is incorrect.', 'La contraseña es incorrecta.', 'Das Passwort ist falsch.'],
  'Există deja un cont cu acest email.': ['An account with this email already exists.', 'Ya existe una cuenta con este correo.', 'Es existiert bereits ein Konto mit dieser E-Mail.'],

  /* ----- Contact ----- */
  'Hai să vorbim': ['Let us talk', 'Hablemos', 'Sprechen wir'],
  'Contact MKTech': ['Contact MKTech', 'Contacto MKTech', 'Kontakt MKTech'],
  'Ai o întrebare despre un produs sau despre firma noastră? Scrie-ne prin formularul de mai jos sau folosește datele de contact.': [
    'Do you have a question about a product or about our company? Write to us using the form below or use the contact details.',
    '¿Tienes una pregunta sobre un producto o sobre nuestra empresa? Escríbenos con el formulario de abajo o usa los datos de contacto.',
    'Hast du eine Frage zu einem Produkt oder zu unserer Firma? Schreib uns über das Formular unten oder nutze die Kontaktdaten.',
  ],
  'Adresă': ['Address', 'Dirección', 'Adresse'],
  'Telefon': ['Phone', 'Teléfono', 'Telefon'],
  'Program': ['Opening hours', 'Horario', 'Öffnungszeiten'],
  'Trimite-ne un mesaj': ['Send us a message', 'Envíanos un mensaje', 'Schreib uns eine Nachricht'],
  'Completează câmpurile de mai jos și îți răspundem cât mai curând.': [
    'Fill in the fields below and we will reply as soon as possible.',
    'Rellena los campos siguientes y te responderemos lo antes posible.',
    'Fülle die Felder unten aus und wir antworten so schnell wie möglich.',
  ],
  'Mesaj': ['Message', 'Mensaje', 'Nachricht'],
  'Scrie mesajul tău aici…': ['Write your message here…', 'Escribe tu mensaje aquí…', 'Schreibe deine Nachricht hier…'],
  'Mesajul trebuie să aibă cel puțin 10 caractere.': ['The message must be at least 10 characters long.', 'El mensaje debe tener al menos 10 caracteres.', 'Die Nachricht muss mindestens 10 Zeichen lang sein.'],
  'Trimite mesajul': ['Send message', 'Enviar mensaje', 'Nachricht senden'],
  'Mesajul tău a fost trimis. Îți vom răspunde cât mai curând.': [
    'Your message has been sent. We will reply as soon as possible.',
    'Tu mensaje ha sido enviado. Te responderemos lo antes posible.',
    'Deine Nachricht wurde gesendet. Wir antworten so schnell wie möglich.',
  ],
  'Trimite alt mesaj': ['Send another message', 'Enviar otro mensaje', 'Weitere Nachricht senden'],
  'Mesajul nu a putut fi trimis': ['The message could not be sent', 'No se ha podido enviar el mensaje', 'Die Nachricht konnte nicht gesendet werden'],
  'Verifică conexiunea la internet și încearcă din nou.': ['Check your internet connection and try again.', 'Comprueba tu conexión a internet e inténtalo de nuevo.', 'Prüfe deine Internetverbindung und versuche es erneut.'],
  'Unde ne găsești': ['Where to find us', 'Dónde encontrarnos', 'Wo du uns findest'],
  'Situare geografică': ['Location', 'Ubicación', 'Standort'],
  'Adresa completă': ['Full address', 'Dirección completa', 'Vollständige Adresse'],

  /* ----- Despre noi & organigramă ----- */
  'Cunoaște MKTech': ['Get to know MKTech', 'Conoce MKTech', 'Lerne MKTech kennen'],
  'Povestea noastră': ['Our story', 'Nuestra historia', 'Unsere Geschichte'],
  'Cum a început MKTech': ['How MKTech started', 'Cómo empezó MKTech', 'Wie MKTech begann'],
  'Anul înființării': ['Year founded', 'Año de fundación', 'Gründungsjahr'],
  'Produse în catalog': ['Products in the catalog', 'Productos en el catálogo', 'Produkte im Katalog'],
  'Categorii de produse': ['Product categories', 'Categorías de productos', 'Produktkategorien'],
  'Misiune și valori': ['Mission and values', 'Misión y valores', 'Mission und Werte'],
  'Ce ne ghidează': ['What guides us', 'Lo que nos guía', 'Was uns leitet'],
  'Misiunea noastră': ['Our mission', 'Nuestra misión', 'Unsere Mission'],
  'Echipa': ['The team', 'El equipo', 'Das Team'],
  'Oamenii din spatele MKTech': ['The people behind MKTech', 'Las personas detrás de MKTech', 'Die Menschen hinter MKTech'],
  'Structura firmei': ['Company structure', 'Estructura de la empresa', 'Unternehmensstruktur'],
  'Organigramă': ['Organizational chart', 'Organigrama', 'Organigramm'],
  'Cum este organizată echipa MKTech, pe departamente.': [
    'How the MKTech team is organized, by department.',
    'Cómo está organizado el equipo de MKTech, por departamentos.',
    'Wie das MKTech-Team nach Abteilungen organisiert ist.',
  ],

  /* ----- Noutăți ----- */
  'Noutăți MKTech': ['MKTech News', 'Noticias MKTech', 'MKTech Neuigkeiten'],
  'Ce mai e nou la MKTech': ['What is new at MKTech', 'Novedades en MKTech', 'Was gibt es Neues bei MKTech'],
  'Anunțuri despre produse, participări la târguri și activitatea firmei noastre de exercițiu.': [
    'Announcements about products, trade fair participations and the activity of our training company.',
    'Anuncios sobre productos, participación en ferias y la actividad de nuestra empresa de prácticas.',
    'Ankündigungen zu Produkten, Messeteilnahmen und der Arbeit unserer Übungsfirma.',
  ],
  'Nicio noutate deocamdată': ['No news yet', 'Todavía no hay noticias', 'Noch keine Neuigkeiten'],
  'Revino curând: aici vom publica noutățile firmei MKTech.': [
    'Come back soon: we will publish MKTech news here.',
    'Vuelve pronto: aquí publicaremos las novedades de MKTech.',
    'Schau bald wieder vorbei: Hier veröffentlichen wir die Neuigkeiten von MKTech.',
  ],
  'Vezi produsele': ['See the products', 'Ver los productos', 'Produkte ansehen'],

  /* ----- Listă de prețuri ----- */
  'Listă de prețuri': ['Price list', 'Lista de precios', 'Preisliste'],
  'Toate cele 30 de produse MKTech, grupate pe categorii. Prețurile sunt exprimate în lei, cu TVA inclus.': [
    'All 30 MKTech products, grouped by category. Prices are in lei (RON), VAT included.',
    'Los 30 productos de MKTech, agrupados por categorías. Los precios están en lei (RON), IVA incluido.',
    'Alle 30 MKTech-Produkte, nach Kategorien gruppiert. Preise in Lei (RON), inkl. MwSt.',
  ],
  'Printează lista': ['Print the list', 'Imprimir la lista', 'Liste drucken'],
  'Produs': ['Product', 'Producto', 'Produkt'],
  'Cod produs': ['Product code', 'Código de producto', 'Produktnummer'],
  'Cod produs:': ['Product code:', 'Código de producto:', 'Produktnummer:'],
  'Preț': ['Price', 'Precio', 'Preis'],

  /* ----- Footer ----- */
  'Companie': ['Company', 'Empresa', 'Unternehmen'],
  'Categorii': ['Categories', 'Categorías', 'Kategorien'],
  'Echipamente IT și de birou: monitoare, periferice, unități PC, laptopuri, consumabile și rechizite.': [
    'IT and office equipment: monitors, peripherals, desktop PCs, laptops, supplies and consumables.',
    'Equipos informáticos y de oficina: monitores, periféricos, ordenadores de sobremesa, portátiles, consumibles y material de oficina.',
    'IT- und Büroausstattung: Monitore, Peripheriegeräte, Desktop-PCs, Laptops, Verbrauchsmaterial und Bürobedarf.',
  ],
  'Autentificare / cont': ['Sign in / account', 'Iniciar sesión / cuenta', 'Anmelden / Konto'],
  'Proiect educațional — firmă de exercițiu înregistrată în rețeaua ROCT. Comenzile sunt înregistrate și confirmate pe email.': [
    'Educational project — a training company registered in the ROCT network. Orders are recorded and confirmed by email.',
    'Proyecto educativo: empresa de prácticas registrada en la red ROCT. Los pedidos se registran y se confirman por correo electrónico.',
    'Bildungsprojekt — Übungsfirma, registriert im ROCT-Netzwerk. Bestellungen werden erfasst und per E-Mail bestätigt.',
  ],
});

/* Etichetele și valorile din tabelul „Specificații tehnice”.
   Denumirile tehnice (Intel Core i5, Full HD, RTX 5080, Windows 11 Pro etc.)
   rămân la fel în toate limbile, deci nu apar aici. */
Object.assign(UI_DICT, {
  /* etichete */
  'Accesorii incluse': ['Included accessories', 'Accesorios incluidos', 'Mitgeliefertes Zubehör'],
  'Alimentare prin USB-C': ['USB-C power delivery', 'Alimentación por USB-C', 'Stromversorgung über USB-C'],
  'Amplificatoare compatibile': ['Compatible amplifiers', 'Amplificadores compatibles', 'Kompatible Verstärker'],
  'An': ['Year', 'Año', 'Jahr'],
  'Audio': ['Audio', 'Audio', 'Audio'],
  'Brand': ['Brand', 'Marca', 'Marke'],
  'Butoane': ['Buttons', 'Botones', 'Tasten'],
  'Cameră': ['Camera', 'Cámara', 'Kamera'],
  'Cantitate': ['Quantity', 'Cantidad', 'Menge'],
  'Clasă': ['Class', 'Clase', 'Klasse'],
  'Compatibilitate': ['Compatibility', 'Compatibilidad', 'Kompatibilität'],
  'Conectare': ['Connection', 'Conexión', 'Anschluss'],
  'Conectivitate': ['Connectivity', 'Conectividad', 'Konnektivität'],
  'Confidențialitate': ['Privacy', 'Privacidad', 'Privatsphäre'],
  'Configurație': ['Configuration', 'Configuración', 'Konfiguration'],
  'Coperți': ['Covers', 'Tapas', 'Einbände'],
  'Culoare': ['Color', 'Color', 'Farbe'],
  'Design': ['Design', 'Diseño', 'Design'],
  'Diagonală': ['Screen size', 'Tamaño de pantalla', 'Bildschirmdiagonale'],
  'Diametru': ['Diameter', 'Diámetro', 'Durchmesser'],
  'Durabilitate': ['Durability', 'Durabilidad', 'Robustheit'],
  'Duritate': ['Hardness', 'Dureza', 'Härte'],
  'Ecran': ['Display', 'Pantalla', 'Display'],
  'Export': ['Export', 'Exportación', 'Export'],
  'Față-verso': ['Double-sided printing', 'Impresión a doble cara', 'Duplexdruck'],
  'Format': ['Format', 'Formato', 'Format'],
  'Format carcasă': ['Case format', 'Formato de la caja', 'Gehäuseformat'],
  'Format documente': ['Document format', 'Formato de documentos', 'Dokumentformat'],
  'Funcție OCR': ['OCR function', 'Función OCR', 'OCR-Funktion'],
  'Funcții AI': ['AI features', 'Funciones de IA', 'KI-Funktionen'],
  'Garanție': ['Warranty', 'Garantía', 'Garantie'],
  'Gramaj': ['Paper weight', 'Gramaje', 'Grammatur'],
  'Grosime': ['Thickness', 'Grosor', 'Stärke'],
  'Grosime vârf': ['Tip width', 'Grosor de la punta', 'Strichstärke'],
  'HDR': ['HDR', 'HDR', 'HDR'],
  'Iluminare': ['Lighting', 'Iluminación', 'Beleuchtung'],
  'Lumină': ['Light', 'Luz', 'Licht'],
  'Material': ['Material', 'Material', 'Material'],
  'Memorie RAM': ['RAM', 'Memoria RAM', 'Arbeitsspeicher'],
  'Microfoane': ['Microphones', 'Micrófonos', 'Mikrofone'],
  'Model': ['Model', 'Modelo', 'Modell'],
  'Montare': ['Mounting', 'Montaje', 'Montage'],
  'Pachet': ['Package', 'Paquete', 'Paket'],
  'Placă video': ['Graphics card', 'Tarjeta gráfica', 'Grafikkarte'],
  'Porturi': ['Ports', 'Puertos', 'Anschlüsse'],
  'Procesor': ['Processor', 'Procesador', 'Prozessor'],
  'Protecția ochilor': ['Eye protection', 'Protección ocular', 'Augenschutz'],
  'Rată de reîmprospătare': ['Refresh rate', 'Tasa de refresco', 'Bildwiederholrate'],
  'Rezoluție': ['Resolution', 'Resolución', 'Auflösung'],
  'Rezoluție video': ['Video resolution', 'Resolución de vídeo', 'Videoauflösung'],
  'Securitate': ['Security', 'Seguridad', 'Sicherheit'],
  'Senzor': ['Sensor', 'Sensor', 'Sensor'],
  'Sincronizare': ['Synchronization', 'Sincronización', 'Synchronisation'],
  'Sistem de operare': ['Operating system', 'Sistema operativo', 'Betriebssystem'],
  'Socket': ['Socket', 'Socket', 'Sockel'],
  'Stocare': ['Storage', 'Almacenamiento', 'Speicher'],
  'Suport': ['Stand', 'Soporte', 'Standfuß'],
  'Switch-uri': ['Switches', 'Switches', 'Switches'],
  'Tastatură': ['Keyboard', 'Teclado', 'Tastatur'],
  'Tavă hârtie': ['Paper tray', 'Bandeja de papel', 'Papierfach'],
  'Timp de răspuns': ['Response time', 'Tiempo de respuesta', 'Reaktionszeit'],
  'Timp de scanare': ['Scanning time', 'Tiempo de escaneo', 'Scandauer'],
  'Tip': ['Type', 'Tipo', 'Typ'],
  'Tip ecran': ['Screen type', 'Tipo de pantalla', 'Bildschirmtyp'],
  'Tip panou': ['Panel type', 'Tipo de panel', 'Panel-Typ'],
  'Tweeter': ['Tweeter', 'Tweeter', 'Hochtöner'],
  'Unghiuri de vizualizare': ['Viewing angles', 'Ángulos de visión', 'Betrachtungswinkel'],
  'Utilizare': ['Use', 'Uso', 'Verwendung'],
  'Viteză de imprimare': ['Print speed', 'Velocidad de impresión', 'Druckgeschwindigkeit'],
  'Vârstă recomandată': ['Recommended age', 'Edad recomendada', 'Empfohlenes Alter'],
  'Wireless': ['Wireless', 'Inalámbrico', 'Kabellos'],
  'Woofer': ['Woofer', 'Woofer', 'Tieftöner'],
  'Închidere': ['Closure', 'Cierre', 'Verschluss'],

  /* valori */
  'Da': ['Yes', 'Sí', 'Ja'],
  'Ergonomic, reglabil': ['Ergonomic, adjustable', 'Ergonómico, ajustable', 'Ergonomisch, verstellbar'],
  'Ergonomic': ['Ergonomic', 'Ergonómico', 'Ergonomisch'],
  '36 luni': ['36 months', '36 meses', '36 Monate'],
  '24 luni': ['24 months', '24 meses', '24 Monate'],
  'Largi': ['Wide', 'Amplios', 'Weit'],
  'Compatibil VESA': ['VESA compatible', 'Compatible con VESA', 'VESA-kompatibel'],
  'Curbat': ['Curved', 'Curvo', 'Gebogen'],
  'Difuzoare integrate': ['Built-in speakers', 'Altavoces integrados', 'Integrierte Lautsprecher'],
  'Până la 70W': ['Up to 70W', 'Hasta 70 W', 'Bis zu 70 W'],
  'Tastatură mecanică gaming': ['Mechanical gaming keyboard', 'Teclado mecánico gaming', 'Mechanische Gaming-Tastatur'],
  'RGB personalizabilă': ['Customizable RGB', 'RGB personalizable', 'Anpassbares RGB'],
  'Mouse gaming wireless': ['Wireless gaming mouse', 'Ratón gaming inalámbrico', 'Kabellose Gaming-Maus'],
  'Optic, până la 30.000 DPI': ['Optical, up to 30,000 DPI', 'Óptico, hasta 30.000 DPI', 'Optisch, bis zu 30.000 DPI'],
  '11 programabile': ['11 programmable', '11 programables', '11 programmierbare'],
  'Imprimantă laser monocromă': ['Monochrome laser printer', 'Impresora láser monocromo', 'Monochrom-Laserdrucker'],
  'Până la 28 pagini/minut': ['Up to 28 pages/minute', 'Hasta 28 páginas/minuto', 'Bis zu 28 Seiten/Minute'],
  'Automată': ['Automatic', 'Automática', 'Automatisch'],
  '250 de coli': ['250 sheets', '250 hojas', '250 Blatt'],
  'Scanner portabil': ['Portable scanner', 'Escáner portátil', 'Tragbarer Scanner'],
  'Sub o secundă': ['Under one second', 'Menos de un segundo', 'Unter einer Sekunde'],
  'LED integrată': ['Built-in LED', 'LED integrada', 'Integrierte LED'],
  'Corecție automată': ['Automatic correction', 'Corrección automática', 'Automatische Korrektur'],
  'Cu reducerea zgomotului': ['With noise reduction', 'Con reducción de ruido', 'Mit Geräuschunterdrückung'],
  'Capac integrat': ['Built-in shutter', 'Tapa integrada', 'Integrierte Abdeckung'],
  'Grafit': ['Graphite', 'Grafito', 'Graphit'],
  'Boxe de raft': ['Bookshelf speakers', 'Altavoces de estantería', 'Regallautsprecher'],
  '2 boxe (x2)': ['2 speakers (x2)', '2 altavoces (x2)', '2 Lautsprecher (x2)'],
  'Tastatură și mouse': ['Keyboard and mouse', 'Teclado y ratón', 'Tastatur und Maus'],
  'Apple M1 (8 nuclee)': ['Apple M1 (8 cores)', 'Apple M1 (8 núcleos)', 'Apple M1 (8 Kerne)'],
  'GPU cu 7 nuclee': ['7-core GPU', 'GPU de 7 núcleos', 'GPU mit 7 Kernen'],
  'Integrate': ['Built-in', 'Integradas', 'Integriert'],
  'Certificare MIL-STD-810H': ['MIL-STD-810H certified', 'Certificación MIL-STD-810H', 'MIL-STD-810H-Zertifizierung'],
  '15,6" Full HD mat': ['15.6" matte Full HD', '15,6" Full HD mate', '15,6" Full HD matt'],
  'AMD Radeon (integrată)': ['AMD Radeon (integrated)', 'AMD Radeon (integrada)', 'AMD Radeon (integriert)'],
  'Până la 16 GB': ['Up to 16 GB', 'Hasta 16 GB', 'Bis zu 16 GB'],
  'SSD de până la 1 TB': ['SSD up to 1 TB', 'SSD de hasta 1 TB', 'SSD bis zu 1 TB'],
  'Argintiu': ['Silver', 'Plateado', 'Silber'],
  '15,3" IPS, înaltă rezoluție': ['15.3" IPS, high resolution', '15,3" IPS, alta resolución', '15,3" IPS, hohe Auflösung'],
  'Iluminată': ['Backlit', 'Retroiluminado', 'Beleuchtet'],
  '15,6" Full HD IPS': ['15.6" Full HD IPS', '15,6" Full HD IPS', '15,6" Full HD IPS'],
  'Intel Celeron N5095 (4 nuclee)': ['Intel Celeron N5095 (4 cores)', 'Intel Celeron N5095 (4 núcleos)', 'Intel Celeron N5095 (4 Kerne)'],
  'Cititor de amprentă': ['Fingerprint reader', 'Lector de huellas', 'Fingerabdrucksensor'],
  '500 coli/top': ['500 sheets/ream', '500 hojas/paquete', '500 Blatt/Paket'],
  'Imprimante inkjet și laser, copiatoare, faxuri': [
    'Inkjet and laser printers, copiers, fax machines',
    'Impresoras de inyección de tinta y láser, copiadoras, faxes',
    'Tintenstrahl- und Laserdrucker, Kopierer, Faxgeräte',
  ],
  'Albastru': ['Blue', 'Azul', 'Blau'],
  'Plastic': ['Plastic', 'Plástico', 'Kunststoff'],
  'Peste 6 ani': ['Over 6 years', 'Más de 6 años', 'Ab 6 Jahren'],
  '50 buc': ['50 pcs', '50 uds.', '50 Stück'],
  '6 buc': ['6 pcs', '6 uds.', '6 Stück'],
  '2B (mină moale)': ['2B (soft lead)', '2B (mina blanda)', '2B (weiche Mine)'],
  'Scriere, desen, schițe': ['Writing, drawing, sketching', 'Escritura, dibujo, bocetos', 'Schreiben, Zeichnen, Skizzieren'],
  'Set caiete': ['Notebook set', 'Set de cuadernos', 'Heft-Set'],
  'Culori variate': ['Assorted colors', 'Colores variados', 'Verschiedene Farben'],
  'Școală, facultate, birou': ['School, university, office', 'Escuela, universidad, oficina', 'Schule, Studium, Büro'],
  'Capsă': ['Snap fastener', 'Broche', 'Druckknopf'],
  '5 mape': ['5 folders', '5 carpetas', '5 Mappen'],
  '5-pack (multipack)': ['5-pack (multipack)', 'Pack de 5 (multipack)', '5er-Pack (Multipack)'],
  'Imprimante Canon': ['Canon printers', 'Impresoras Canon', 'Canon-Drucker'],
  'Cartușe cu cerneală': ['Ink cartridges', 'Cartuchos de tinta', 'Tintenpatronen'],
  'Multi-monitor': ['Multi-monitor', 'Multimonitor', 'Multi-Monitor'],
  'Alb': ['White', 'Blanco', 'Weiß'],
});

/* ----- Varianta finală: politici, FAQ, stoc, TVA, filtre, recenzii, newsletter, asistent ----- */
Object.assign(UI_DICT, {
  'Informații': ['Information', 'Información', 'Informationen'],
  'Termeni și condiții': ['Terms and Conditions', 'Términos y condiciones', 'AGB'],
  'Livrare și retur': ['Delivery and Returns', 'Envío y devoluciones', 'Lieferung und Rückgabe'],
  'Confidențialitate (GDPR)': ['Privacy (GDPR)', 'Privacidad (RGPD)', 'Datenschutz (DSGVO)'],
  'Confidențialitate': ['Privacy', 'Privacidad', 'Datenschutz'],
  'Întrebări frecvente': ['FAQ', 'Preguntas frecuentes', 'Häufige Fragen'],
  'Întrebările frecvente': ['Frequently Asked Questions', 'Preguntas frecuentes', 'Häufigen Fragen'],
  'Politica de confidențialitate': ['Privacy Policy', 'Política de privacidad', 'Datenschutzerklärung'],
  'Termenii și condițiile': ['Terms and Conditions', 'Términos y condiciones', 'Allgemeinen Geschäftsbedingungen'],
  'Sunt de acord cu': ['I agree to the', 'Acepto los', 'Ich akzeptiere die'],
  'și cu': ['and the', 'y la', 'und die'],
  'Bifează acordul cu Termenii și condițiile și cu Politica de confidențialitate.': ['Please accept the Terms and Conditions and the Privacy Policy.', 'Acepta los Términos y condiciones y la Política de privacidad.', 'Bitte akzeptiere die AGB und die Datenschutzerklärung.'],
  'Ultima actualizare: 12 decembrie 2026': ['Last updated: 12 December 2026', 'Última actualización: 12 de diciembre de 2026', 'Letzte Aktualisierung: 12. Dezember 2026'],
  'Luni – Vineri, 14:00 – 20:00': ['Monday – Friday, 14:00 – 20:00', 'Lunes – Viernes, 14:00 – 20:00', 'Montag – Freitag, 14:00 – 20:00'],
  'Politici comerciale': ['Store policies', 'Políticas comerciales', 'Geschäftsrichtlinien'],
  'Alte politici': ['Other policies', 'Otras políticas', 'Weitere Richtlinien'],
  'F.E. MKTech S.R.L. este o firmă de exercițiu (proiect educațional, rețeaua ROCT).': ['F.E. MKTech S.R.L. is a training company (an educational project in the ROCT network).', 'F.E. MKTech S.R.L. es una empresa de prácticas (proyecto educativo de la red ROCT).', 'F.E. MKTech S.R.L. ist eine Übungsfirma (ein Bildungsprojekt im ROCT-Netzwerk).'],
  'În stoc': ['In stock', 'En stock', 'Auf Lager'],
  'Stoc limitat': ['Limited stock', 'Stock limitado', 'Nur noch wenige'],
  'Stoc epuizat': ['Out of stock', 'Agotado', 'Ausverkauft'],
  'TVA inclus': ['VAT incl.', 'IVA incl.', 'inkl. MwSt.'],
  'Prețul include TVA': ['Price includes VAT', 'El precio incluye IVA', 'Preis inkl. MwSt.'],
  'Acești termeni se aplică tuturor comenzilor plasate pe site-ul MKTech. Prin plasarea unei comenzi, confirmi că i-ai citit și ești de acord cu ei.': ['These terms apply to all orders placed on the MKTech website. By placing an order, you confirm that you have read and agree to them.', 'Estos términos se aplican a todos los pedidos realizados en la web de MKTech. Al hacer un pedido, confirmas que los has leído y que estás de acuerdo con ellos.', 'Diese Bedingungen gelten für alle Bestellungen auf der MKTech-Website. Mit deiner Bestellung bestätigst du, dass du sie gelesen hast und ihnen zustimmst.'],
  '1. Cine suntem': ['1. Who we are', '1. Quiénes somos', '1. Wer wir sind'],
  'Site-ul este administrat de F.E. MKTech S.R.L., firmă de exercițiu înregistrată în rețeaua ROCT. Firma funcționează ca proiect educațional, realizat de elevii clasei a XI-a A a Colegiului Economic „Mihail Kogălniceanu” din Focșani.': ['The website is run by F.E. MKTech S.R.L., a training company registered in the ROCT network. The company is an educational project run by the students of class 11 A at the “Mihail Kogălniceanu” Economic College in Focșani.', 'La web está gestionada por F.E. MKTech S.R.L., empresa de prácticas registrada en la red ROCT. La empresa es un proyecto educativo realizado por los alumnos de 11.º A del Colegio Económico «Mihail Kogălniceanu» de Focșani.', 'Die Website wird von der F.E. MKTech S.R.L. betrieben, einer im ROCT-Netzwerk registrierten Übungsfirma. Die Firma ist ein Bildungsprojekt der Schülerinnen und Schüler der Klasse 11 A des Wirtschaftskollegs „Mihail Kogălniceanu“ in Focșani.'],
  'Programul nostru este de luni până vineri, între 14:00 și 20:00.': ['Our opening hours are Monday to Friday, from 14:00 to 20:00.', 'Nuestro horario es de lunes a viernes, de 14:00 a 20:00.', 'Unsere Öffnungszeiten sind Montag bis Freitag, von 14:00 bis 20:00 Uhr.'],
  '2. Cum se plasează o comandă': ['2. How to place an order', '2. Cómo hacer un pedido', '2. So bestellst du'],
  'Poți comanda în două feluri:': ['You can order in two ways:', 'Puedes hacer el pedido de dos maneras:', 'Du kannst auf zwei Arten bestellen:'],
  'din coș: adaugi produsele în coș, completezi datele de livrare și apeși „Plasează comanda”;': ['from the cart: add the products to the cart, fill in the delivery details and press “Place order”;', 'desde el carrito: añades los productos al carrito, rellenas los datos de entrega y pulsas «Realizar pedido»;', 'über den Warenkorb: Produkte in den Warenkorb legen, Lieferdaten ausfüllen und auf „Bestellung aufgeben“ klicken;'],
  'din formularul de comandă de pe pagina Contact: alegi produsele și cantitățile, apoi completezi datele tale.': ['from the order form on the Contact page: choose the products and quantities, then fill in your details.', 'desde el formulario de pedido de la página Contacto: eliges los productos y las cantidades y después rellenas tus datos.', 'über das Bestellformular auf der Kontaktseite: Produkte und Mengen auswählen und dann deine Daten eingeben.'],
  'La comandă îți cerem numele, adresa de email, telefonul și adresa de livrare. Comanda se trimite doar după ce bifezi acordul cu acești termeni și cu Politica de confidențialitate.': ['When you order, we ask for your name, email address, phone number and delivery address. The order is only sent after you accept these terms and the Privacy Policy.', 'Al hacer el pedido te pedimos el nombre, el correo electrónico, el teléfono y la dirección de entrega. El pedido solo se envía después de aceptar estos términos y la Política de privacidad.', 'Bei der Bestellung fragen wir nach Name, E-Mail-Adresse, Telefonnummer und Lieferadresse. Die Bestellung wird erst gesendet, wenn du diese Bedingungen und die Datenschutzerklärung akzeptierst.'],
  '3. Confirmarea comenzii': ['3. Order confirmation', '3. Confirmación del pedido', '3. Bestellbestätigung'],
  'După trimitere, comanda primește un număr de forma MK-AAAALLZZ-XXXX, afișat pe ecran. Îți trimitem și un email de confirmare cu produsele comandate, totalul și datele de livrare. Dacă nu găsești emailul, verifică folderul Spam sau scrie-ne.': ['Once sent, the order gets a number in the format MK-YYYYMMDD-XXXX, shown on screen. We also send you a confirmation email with the ordered products, the total and the delivery details. If you cannot find the email, check your Spam folder or write to us.', 'Una vez enviado, el pedido recibe un número con el formato MK-AAAAMMDD-XXXX, que se muestra en pantalla. También te enviamos un correo de confirmación con los productos, el total y los datos de entrega. Si no encuentras el correo, revisa la carpeta de spam o escríbenos.', 'Nach dem Absenden erhält die Bestellung eine Nummer im Format MK-JJJJMMTT-XXXX, die auf dem Bildschirm angezeigt wird. Außerdem senden wir dir eine Bestätigungs-E-Mail mit den Produkten, der Gesamtsumme und den Lieferdaten. Wenn du die E-Mail nicht findest, sieh im Spam-Ordner nach oder schreib uns.'],
  '4. Prețuri': ['4. Prices', '4. Precios', '4. Preise'],
  'Toate prețurile de pe site sunt exprimate în lei (RON) și includ TVA. Prețul plătit este cel afișat în momentul plasării comenzii.': ['All prices on the website are in lei (RON) and include VAT. The price you pay is the one shown when you place the order.', 'Todos los precios de la web están en lei (RON) e incluyen el IVA. El precio que pagas es el que se muestra al hacer el pedido.', 'Alle Preise auf der Website sind in Lei (RON) angegeben und enthalten die MwSt. Es gilt der Preis, der bei der Bestellung angezeigt wird.'],
  'Prețurile produselor la reducere sunt afișate alături de prețul vechi, tăiat. Ofertele sunt valabile în limita stocului disponibil.': ['Discounted products show the old price crossed out next to the new one. Offers are valid while stocks last.', 'Los productos rebajados muestran el precio anterior tachado junto al nuevo. Las ofertas son válidas hasta agotar existencias.', 'Bei reduzierten Produkten wird der alte Preis durchgestrichen neben dem neuen angezeigt. Die Angebote gelten, solange der Vorrat reicht.'],
  '5. Transport și livrare': ['5. Shipping and delivery', '5. Transporte y entrega', '5. Versand und Lieferung'],
  'Costul transportului este de 15 lei.': ['Shipping costs 15 lei.', 'El transporte cuesta 15 lei.', 'Der Versand kostet 15 Lei.'],
  'Transportul este gratuit pentru comenzile peste 300 lei (valoarea produselor, înainte de aplicarea cuponului).': ['Shipping is free for orders over 300 lei (the value of the products, before the coupon is applied).', 'El transporte es gratuito para pedidos superiores a 300 lei (valor de los productos, antes de aplicar el cupón).', 'Der Versand ist kostenlos für Bestellungen über 300 Lei (Warenwert vor Abzug des Gutscheins).'],
  'Termenul de livrare este de 2–5 zile lucrătoare de la confirmarea comenzii.': ['Delivery takes 2–5 working days from order confirmation.', 'El plazo de entrega es de 2–5 días laborables desde la confirmación del pedido.', 'Die Lieferzeit beträgt 2–5 Werktage ab der Bestellbestätigung.'],
  'Mai multe detalii:': ['More details:', 'Más detalles:', 'Mehr Details:'],
  '6. Plata': ['6. Payment', '6. Pago', '6. Zahlung'],
  'Plata se face ramburs, la livrare, sau prin ordin de plată. Nu cerem și nu salvăm date de card pe site.': ['Payment is cash on delivery or by bank transfer. We do not ask for or store card details on the website.', 'El pago se realiza contra reembolso, en la entrega, o por transferencia bancaria. No pedimos ni guardamos datos de tarjetas en la web.', 'Die Zahlung erfolgt per Nachnahme bei Lieferung oder per Überweisung. Wir fragen keine Kartendaten ab und speichern keine auf der Website.'],
  '7. Cupoane de reducere': ['7. Discount coupons', '7. Cupones de descuento', '7. Rabattgutscheine'],
  'Cupoanele se câștigă jucând mini-jocurile de pe pagina Joacă și câștigă.': ['Coupons are won by playing the mini-games on the Play and win page.', 'Los cupones se ganan jugando a los minijuegos de la página Juega y gana.', 'Gutscheine gewinnst du mit den Minispielen auf der Seite Spielen und gewinnen.'],
  'Se poate folosi un singur cupon pe comandă.': ['Only one coupon can be used per order.', 'Solo se puede usar un cupón por pedido.', 'Pro Bestellung kann nur ein Gutschein eingelöst werden.'],
  'Unele cupoane se aplică doar peste o valoare minimă a comenzii (de exemplu, minimum 200 lei). Condiția este afișată împreună cu cuponul.': ['Some coupons only apply above a minimum order value (for example, at least 200 lei). The condition is shown together with the coupon.', 'Algunos cupones solo se aplican a partir de un importe mínimo de pedido (por ejemplo, 200 lei como mínimo). La condición se muestra junto con el cupón.', 'Manche Gutscheine gelten erst ab einem Mindestbestellwert (zum Beispiel ab 200 Lei). Die Bedingung wird zusammen mit dem Gutschein angezeigt.'],
  'Reducerea se aplică valorii produselor, iar cuponul „Transport gratuit” anulează costul transportului.': ['The discount applies to the value of the products, and the “Free shipping” coupon removes the shipping cost.', 'El descuento se aplica al valor de los productos, y el cupón «Envío gratis» elimina el coste del transporte.', 'Der Rabatt gilt für den Warenwert, der Gutschein „Kostenloser Versand“ erlässt die Versandkosten.'],
  'Cupoanele nu se transformă în bani, nu se schimbă pe alte produse și nu se cumulează.': ['Coupons cannot be exchanged for cash or other products and cannot be combined.', 'Los cupones no se canjean por dinero ni por otros productos y no son acumulables.', 'Gutscheine können nicht in Geld oder andere Produkte umgetauscht und nicht kombiniert werden.'],
  '8. Garanția produselor': ['8. Product warranty', '8. Garantía de los productos', '8. Produktgarantie'],
  'Toate produsele beneficiază de garanție conform legii. Durata garanției comerciale este trecută în descrierea fiecărui produs, acolo unde producătorul o oferă (de exemplu, 24 sau 36 de luni).': ['All products come with a warranty as required by law. The length of the commercial warranty is given in each product description where the manufacturer offers one (for example, 24 or 36 months).', 'Todos los productos tienen garantía conforme a la ley. La duración de la garantía comercial figura en la descripción de cada producto cuando el fabricante la ofrece (por ejemplo, 24 o 36 meses).', 'Alle Produkte haben eine gesetzliche Garantie. Die Dauer der Herstellergarantie steht in der Beschreibung des jeweiligen Produkts, sofern der Hersteller eine anbietet (zum Beispiel 24 oder 36 Monate).'],
  'Pe lângă garanția comercială, beneficiezi și de garanția legală de conformitate, prevăzută de legislația privind protecția consumatorilor.': ['In addition to the commercial warranty, you also have the legal guarantee of conformity provided by consumer protection law.', 'Además de la garantía comercial, cuentas con la garantía legal de conformidad prevista por la legislación de protección del consumidor.', 'Zusätzlich zur Herstellergarantie hast du die gesetzliche Gewährleistung nach dem Verbraucherschutzrecht.'],
  '9. Dreptul de retur': ['9. Right of return', '9. Derecho de devolución', '9. Rückgaberecht'],
  'Ai dreptul să returnezi produsele în 14 zile de la primire, fără să spui motivul.': ['You have the right to return products within 14 days of receiving them, without giving a reason.', 'Tienes derecho a devolver los productos en un plazo de 14 días desde la recepción, sin indicar el motivo.', 'Du kannst Produkte innerhalb von 14 Tagen nach Erhalt ohne Angabe von Gründen zurückgeben.'],
  'Pașii sunt descriși pe pagina': ['The steps are described on the page', 'Los pasos se describen en la página', 'Die Schritte stehen auf der Seite'],
  '10. Reclamații și contact': ['10. Complaints and contact', '10. Reclamaciones y contacto', '10. Reklamationen und Kontakt'],
  'Pentru orice reclamație sau întrebare despre o comandă, scrie-ne la mktech2026@yahoo.com sau sună-ne la 0237 212 544, de luni până vineri, între 14:00 și 20:00. Menționează numărul comenzii, ca să te putem ajuta mai repede.': ['For any complaint or question about an order, write to us at mktech2026@yahoo.com or call us on 0237 212 544, Monday to Friday, from 14:00 to 20:00. Please include your order number so we can help you faster.', 'Para cualquier reclamación o pregunta sobre un pedido, escríbenos a mktech2026@yahoo.com o llámanos al 0237 212 544, de lunes a viernes, de 14:00 a 20:00. Indica el número de pedido para que podamos ayudarte más rápido.', 'Bei Reklamationen oder Fragen zu einer Bestellung schreib uns an mktech2026@yahoo.com oder ruf uns unter 0237 212 544 an, Montag bis Freitag, von 14:00 bis 20:00 Uhr. Gib bitte die Bestellnummer an, damit wir dir schneller helfen können.'],
  '11. Protecția datelor': ['11. Data protection', '11. Protección de datos', '11. Datenschutz'],
  'Modul în care folosim datele tale este explicat în': ['How we use your data is explained in the', 'El uso que hacemos de tus datos se explica en la', 'Wie wir deine Daten verwenden, erklärt die'],
  '12. Modificarea termenilor': ['12. Changes to these terms', '12. Cambios en los términos', '12. Änderungen der Bedingungen'],
  'Putem actualiza acești termeni. Versiunea în vigoare este cea publicată pe această pagină, cu data ultimei actualizări afișată sus.': ['We may update these terms. The version in force is the one published on this page, with the date of the last update shown at the top.', 'Podemos actualizar estos términos. La versión vigente es la publicada en esta página, con la fecha de la última actualización indicada arriba.', 'Wir können diese Bedingungen aktualisieren. Es gilt die auf dieser Seite veröffentlichte Fassung; das Datum der letzten Aktualisierung steht oben.'],
  'Aici găsești tot ce trebuie să știi despre livrarea comenzilor și despre returnarea produselor.': ['Here you will find everything you need to know about order delivery and product returns.', 'Aquí encontrarás todo lo que necesitas saber sobre la entrega de pedidos y la devolución de productos.', 'Hier findest du alles Wichtige zur Lieferung von Bestellungen und zur Rückgabe von Produkten.'],
  '1. Livrarea': ['1. Delivery', '1. Entrega', '1. Lieferung'],
  'Pragul de 300 lei se calculează la valoarea produselor, înainte de aplicarea cuponului. Coletul este livrat la adresa completată în comandă. Te rugăm să verifici coletul la primire.': ['The 300 lei threshold is based on the value of the products, before the coupon is applied. The parcel is delivered to the address given in the order. Please check the parcel when you receive it.', 'El umbral de 300 lei se calcula sobre el valor de los productos, antes de aplicar el cupón. El paquete se entrega en la dirección indicada en el pedido. Revisa el paquete al recibirlo.', 'Die Grenze von 300 Lei bezieht sich auf den Warenwert vor Abzug des Gutscheins. Das Paket wird an die in der Bestellung angegebene Adresse geliefert. Bitte prüfe das Paket bei Erhalt.'],
  '2. Dreptul de retragere în 14 zile': ['2. 14-day right of withdrawal', '2. Derecho de desistimiento en 14 días', '2. 14-tägiges Widerrufsrecht'],
  'Conform OUG nr. 34/2014, ai dreptul să te retragi din contract în 14 zile de la data la care ai primit produsul, fără să spui motivul și fără penalități.': ['Under Romanian Government Emergency Ordinance no. 34/2014, you have the right to withdraw from the contract within 14 days of receiving the product, without giving a reason and without penalties.', 'Según la Ordenanza de Urgencia del Gobierno rumano n.º 34/2014, tienes derecho a desistir del contrato en un plazo de 14 días desde que recibiste el producto, sin indicar el motivo y sin penalizaciones.', 'Nach der rumänischen Dringlichkeitsverordnung Nr. 34/2014 kannst du innerhalb von 14 Tagen nach Erhalt des Produkts ohne Angabe von Gründen und ohne Strafgebühren vom Vertrag zurücktreten.'],
  '3. Condiții pentru retur': ['3. Return conditions', '3. Condiciones de devolución', '3. Rückgabebedingungen'],
  'Produsul se returnează în starea în care l-ai primit, cu toate accesoriile, manualele și ambalajul original.': ['The product must be returned in the condition you received it, with all accessories, manuals and the original packaging.', 'El producto se devuelve en el estado en que lo recibiste, con todos los accesorios, manuales y el embalaje original.', 'Das Produkt wird in dem Zustand zurückgegeben, in dem du es erhalten hast, mit allem Zubehör, den Anleitungen und der Originalverpackung.'],
  'Produsul nu trebuie să fie deteriorat sau folosit altfel decât pentru a-i verifica funcționarea.': ['The product must not be damaged or used for anything other than checking that it works.', 'El producto no debe estar dañado ni haberse usado más que para comprobar su funcionamiento.', 'Das Produkt darf nicht beschädigt oder über das Prüfen der Funktion hinaus benutzt worden sein.'],
  'Costul transportului pentru returnare este suportat de client, cu excepția produselor defecte sau greșite.': ['The customer pays the return shipping cost, except for faulty or wrong products.', 'El coste del envío de la devolución corre a cargo del cliente, salvo en el caso de productos defectuosos o equivocados.', 'Die Kosten für die Rücksendung trägt der Kunde, außer bei defekten oder falsch gelieferten Produkten.'],
  '4. Cum ceri un retur': ['4. How to request a return', '4. Cómo solicitar una devolución', '4. So beantragst du eine Rückgabe'],
  'Trimite un email la mktech2026@yahoo.com, cu numărul comenzii (de forma MK-AAAALLZZ-XXXX) și produsele pe care vrei să le returnezi.': ['Send an email to mktech2026@yahoo.com with your order number (in the format MK-YYYYMMDD-XXXX) and the products you want to return.', 'Envía un correo a mktech2026@yahoo.com con el número de pedido (con el formato MK-AAAAMMDD-XXXX) y los productos que quieres devolver.', 'Schick eine E-Mail an mktech2026@yahoo.com mit der Bestellnummer (im Format MK-JJJJMMTT-XXXX) und den Produkten, die du zurückgeben möchtest.'],
  'Îți răspundem cu pașii pentru trimiterea coletului.': ['We reply with the steps for sending the parcel.', 'Te respondemos con los pasos para enviar el paquete.', 'Wir antworten dir mit den Schritten für den Versand des Pakets.'],
  'După ce primim și verificăm produsul, îți restituim banii.': ['Once we receive and check the product, we refund your money.', 'Cuando recibimos y revisamos el producto, te devolvemos el dinero.', 'Sobald wir das Produkt erhalten und geprüft haben, erstatten wir dir das Geld.'],
  '5. Restituirea banilor': ['5. Refunds', '5. Reembolso', '5. Rückerstattung'],
  'Banii se restituie în cel mult 14 zile de la data la care ne-ai anunțat că returnezi produsul, prin transfer bancar. Putem amâna restituirea până primim produsul înapoi.': ['The money is refunded by bank transfer within 14 days of the day you told us you are returning the product. We may delay the refund until we receive the product back.', 'El dinero se devuelve por transferencia bancaria en un plazo máximo de 14 días desde que nos comunicaste la devolución. Podemos retrasar el reembolso hasta recibir el producto.', 'Das Geld wird innerhalb von 14 Tagen ab deiner Rückgabemitteilung per Überweisung erstattet. Wir können die Erstattung zurückhalten, bis wir das Produkt zurückerhalten haben.'],
  '6. Produse defecte sau greșite': ['6. Faulty or wrong products', '6. Productos defectuosos o equivocados', '6. Defekte oder falsche Produkte'],
  'Dacă ai primit un produs defect, deteriorat sau diferit de cel comandat, scrie-ne la mktech2026@yahoo.com cu numărul comenzii și, dacă poți, o fotografie. Îți înlocuim produsul sau îți restituim banii, după cum preferi. În acest caz, costul transportului este suportat de noi.': ['If you received a faulty, damaged or different product from the one you ordered, write to us at mktech2026@yahoo.com with your order number and, if possible, a photo. We will replace the product or refund your money, whichever you prefer. In this case, we pay the shipping cost.', 'Si has recibido un producto defectuoso, dañado o distinto del que pediste, escríbenos a mktech2026@yahoo.com con el número de pedido y, si puedes, una foto. Te cambiamos el producto o te devolvemos el dinero, como prefieras. En este caso, el transporte corre de nuestra cuenta.', 'Wenn du ein defektes, beschädigtes oder anderes als das bestellte Produkt erhalten hast, schreib uns an mktech2026@yahoo.com mit der Bestellnummer und, wenn möglich, einem Foto. Wir tauschen das Produkt um oder erstatten dir das Geld, ganz wie du möchtest. In diesem Fall übernehmen wir die Versandkosten.'],
  '7. Întrebări': ['7. Questions', '7. Preguntas', '7. Fragen'],
  'Ai o întrebare despre livrare sau retur? Scrie-ne la mktech2026@yahoo.com sau sună-ne la 0237 212 544, de luni până vineri, între 14:00 și 20:00.': ['Do you have a question about delivery or returns? Write to us at mktech2026@yahoo.com or call us on 0237 212 544, Monday to Friday, from 14:00 to 20:00.', '¿Tienes alguna pregunta sobre la entrega o la devolución? Escríbenos a mktech2026@yahoo.com o llámanos al 0237 212 544, de lunes a viernes, de 14:00 a 20:00.', 'Hast du eine Frage zu Lieferung oder Rückgabe? Schreib uns an mktech2026@yahoo.com oder ruf uns unter 0237 212 544 an, Montag bis Freitag, von 14:00 bis 20:00 Uhr.'],
  'Respectăm datele tale personale. Mai jos explicăm, pe scurt, ce date colectăm, de ce, unde le păstrăm și ce drepturi ai, conform Regulamentului (UE) 2016/679 (GDPR).': ['We respect your personal data. Below we briefly explain what data we collect, why, where we keep it and what rights you have under Regulation (EU) 2016/679 (GDPR).', 'Respetamos tus datos personales. A continuación explicamos brevemente qué datos recogemos, por qué, dónde los guardamos y qué derechos tienes según el Reglamento (UE) 2016/679 (RGPD).', 'Wir respektieren deine personenbezogenen Daten. Hier erklären wir kurz, welche Daten wir erheben, warum, wo wir sie speichern und welche Rechte du nach der Verordnung (EU) 2016/679 (DSGVO) hast.'],
  '1. Cine răspunde de date': ['1. Who is responsible for the data', '1. Responsable de los datos', '1. Verantwortlicher'],
  'Operatorul datelor este F.E. MKTech S.R.L. Pentru orice întrebare despre datele tale, scrie-ne la mktech2026@yahoo.com.': ['The data controller is F.E. MKTech S.R.L. For any question about your data, write to us at mktech2026@yahoo.com.', 'El responsable del tratamiento es F.E. MKTech S.R.L. Para cualquier pregunta sobre tus datos, escríbenos a mktech2026@yahoo.com.', 'Verantwortlich für die Daten ist die F.E. MKTech S.R.L. Bei Fragen zu deinen Daten schreib uns an mktech2026@yahoo.com.'],
  '2. Ce date colectăm': ['2. What data we collect', '2. Qué datos recogemos', '2. Welche Daten wir erheben'],
  'La comenzi: numele (sau denumirea firmei), emailul, telefonul, adresa de livrare, observațiile tale și produsele comandate.': ['For orders: your name (or company name), email, phone number, delivery address, your notes and the products ordered.', 'En los pedidos: el nombre (o razón social), el correo, el teléfono, la dirección de entrega, tus observaciones y los productos pedidos.', 'Bei Bestellungen: Name (oder Firmenname), E-Mail, Telefonnummer, Lieferadresse, deine Anmerkungen und die bestellten Produkte.'],
  'La formularul de contact: numele, emailul și mesajul tău.': ['For the contact form: your name, email and message.', 'En el formulario de contacto: el nombre, el correo y tu mensaje.', 'Beim Kontaktformular: Name, E-Mail und deine Nachricht.'],
  'La newsletter: adresa de email.': ['For the newsletter: your email address.', 'En el boletín: la dirección de correo.', 'Beim Newsletter: deine E-Mail-Adresse.'],
  'La recenzii: numele afișat, nota (1–5 stele) și textul recenziei. Recenziile sunt publice, pe pagina produsului.': ['For reviews: the displayed name, the rating (1–5 stars) and the review text. Reviews are public, on the product page.', 'En las reseñas: el nombre mostrado, la valoración (1–5 estrellas) y el texto. Las reseñas son públicas, en la página del producto.', 'Bei Bewertungen: der angezeigte Name, die Note (1–5 Sterne) und der Text. Bewertungen sind öffentlich auf der Produktseite sichtbar.'],
  '3. De ce folosim datele': ['3. Why we use the data', '3. Para qué usamos los datos', '3. Wofür wir die Daten verwenden'],
  'Comenzile: ca să procesăm și să livrăm comanda și să îți trimitem confirmarea pe email.': ['Orders: to process and deliver the order and send you the confirmation email.', 'Pedidos: para procesar y entregar el pedido y enviarte la confirmación por correo.', 'Bestellungen: um die Bestellung zu bearbeiten, zu liefern und dir die Bestätigung per E-Mail zu senden.'],
  'Mesajele: ca să îți răspundem.': ['Messages: to reply to you.', 'Mensajes: para responderte.', 'Nachrichten: um dir zu antworten.'],
  'Newsletterul: ca să îți trimitem noutăți și oferte, doar dacă ți-ai dat acordul. Acordul poate fi retras oricând.': ['Newsletter: to send you news and offers, only if you have given your consent. You can withdraw your consent at any time.', 'Boletín: para enviarte novedades y ofertas, solo si has dado tu consentimiento. Puedes retirarlo en cualquier momento.', 'Newsletter: um dir Neuigkeiten und Angebote zu senden, nur mit deiner Einwilligung. Du kannst sie jederzeit widerrufen.'],
  'Recenziile: ca să le afișăm pe pagina produsului, pentru ceilalți vizitatori.': ['Reviews: to show them on the product page for other visitors.', 'Reseñas: para mostrarlas en la página del producto a otros visitantes.', 'Bewertungen: um sie anderen Besuchern auf der Produktseite zu zeigen.'],
  'Nu vindem și nu închiriem datele tale și nu le folosim pentru publicitate.': ['We do not sell or rent your data and we do not use it for advertising.', 'No vendemos ni alquilamos tus datos y no los usamos para publicidad.', 'Wir verkaufen oder vermieten deine Daten nicht und nutzen sie nicht für Werbung.'],
  '4. Unde se stochează datele': ['4. Where the data is stored', '4. Dónde se guardan los datos', '4. Wo die Daten gespeichert werden'],
  'Comenzile, mesajele, abonările la newsletter și recenziile se salvează în baza de date Supabase.': ['Orders, messages, newsletter sign-ups and reviews are saved in the Supabase database.', 'Los pedidos, los mensajes, las suscripciones al boletín y las reseñas se guardan en la base de datos Supabase.', 'Bestellungen, Nachrichten, Newsletter-Anmeldungen und Bewertungen werden in der Datenbank Supabase gespeichert.'],
  'Emailurile de confirmare a comenzilor sunt trimise prin serviciul EmailJS.': ['Order confirmation emails are sent through the EmailJS service.', 'Los correos de confirmación de pedidos se envían a través del servicio EmailJS.', 'Bestellbestätigungen werden über den Dienst EmailJS versendet.'],
  'Dacă trimiterea pe email a mesajelor de contact este activată, mesajele trec și prin serviciul Formspree.': ['If forwarding of contact messages by email is enabled, the messages also pass through the Formspree service.', 'Si el envío por correo de los mensajes de contacto está activado, los mensajes pasan también por el servicio Formspree.', 'Wenn die Weiterleitung von Kontaktnachrichten per E-Mail aktiviert ist, laufen die Nachrichten auch über den Dienst Formspree.'],
  'Harta de pe pagina Contact este încărcată de la Google Maps, iar un eventual video de pe pagina principală este încorporat de pe YouTube, în modul cu confidențialitate sporită.': ['The map on the Contact page is loaded from Google Maps, and any video on the home page is embedded from YouTube in privacy-enhanced mode.', 'El mapa de la página Contacto se carga desde Google Maps, y el posible vídeo de la página principal se inserta desde YouTube en el modo de privacidad mejorada.', 'Die Karte auf der Kontaktseite wird von Google Maps geladen, und ein eventuelles Video auf der Startseite wird im erweiterten Datenschutzmodus von YouTube eingebettet.'],
  'Vizitatorii site-ului pot doar să trimită date: nu pot citi comenzile, mesajele sau lista de abonați. La aceste date au acces doar membrii echipei care se ocupă de comenzi și de mesaje.': ['Website visitors can only send data: they cannot read orders, messages or the subscriber list. Only the team members who handle orders and messages have access to this data.', 'Los visitantes de la web solo pueden enviar datos: no pueden leer los pedidos, los mensajes ni la lista de suscriptores. Solo los miembros del equipo que gestionan pedidos y mensajes tienen acceso a estos datos.', 'Besucher der Website können Daten nur senden: Sie können keine Bestellungen, Nachrichten oder die Abonnentenliste lesen. Zugriff haben nur die Teammitglieder, die Bestellungen und Nachrichten bearbeiten.'],
  '5. Ce păstrăm în browserul tău': ['5. What we keep in your browser', '5. Qué guardamos en tu navegador', '5. Was wir in deinem Browser speichern'],
  'Site-ul nu folosește cookie-uri de urmărire sau de publicitate. Ca site-ul să funcționeze, păstrăm câteva informații doar în browserul tău (localStorage), pe dispozitivul tău:': ['The website does not use tracking or advertising cookies. To make the website work, we keep a few pieces of information only in your browser (localStorage), on your device:', 'La web no usa cookies de seguimiento ni de publicidad. Para que la web funcione, guardamos algunos datos solo en tu navegador (localStorage), en tu dispositivo:', 'Die Website verwendet keine Tracking- oder Werbe-Cookies. Damit die Website funktioniert, speichern wir einige Informationen nur in deinem Browser (localStorage) auf deinem Gerät:'],
  'coșul de cumpărături;': ['the shopping cart;', 'el carrito de compra;', 'den Warenkorb;'],
  'produsele favorite;': ['your favorite products;', 'los productos favoritos;', 'deine Lieblingsprodukte;'],
  'limba aleasă;': ['the chosen language;', 'el idioma elegido;', 'die gewählte Sprache;'],
  'încercările rămase la joc și cupoanele câștigate;': ['your remaining game attempts and the coupons you won;', 'los intentos que te quedan en el juego y los cupones ganados;', 'deine verbleibenden Spielversuche und gewonnenen Gutscheine;'],
  'recenziile trimise, ca să nu trimiți de două ori pentru același produs;': ['the reviews you sent, so you do not review the same product twice;', 'las reseñas enviadas, para que no envíes dos veces para el mismo producto;', 'deine gesendeten Bewertungen, damit du dasselbe Produkt nicht zweimal bewertest;'],
  'contul creat pe site, dacă îți faci unul (salvat doar în acest browser).': ['the account created on the website, if you make one (saved only in this browser).', 'la cuenta creada en la web, si te haces una (guardada solo en este navegador).', 'das auf der Website erstellte Konto, falls du eines anlegst (nur in diesem Browser gespeichert).'],
  'Conversația cu asistentul automat rămâne doar în fila deschisă și se șterge când o închizi. Nu este trimisă nicăieri.': ['The conversation with the automated assistant stays only in the open tab and is deleted when you close it. It is not sent anywhere.', 'La conversación con el asistente automático se queda solo en la pestaña abierta y se borra al cerrarla. No se envía a ningún sitio.', 'Die Unterhaltung mit dem automatischen Assistenten bleibt nur im geöffneten Tab und wird beim Schließen gelöscht. Sie wird nirgendwohin gesendet.'],
  'Aceste informații nu ne sunt trimise și le poți șterge oricând din setările browserului.': ['This information is not sent to us and you can delete it at any time in your browser settings.', 'Esta información no se nos envía y puedes borrarla en cualquier momento desde los ajustes del navegador.', 'Diese Informationen werden nicht an uns gesendet, und du kannst sie jederzeit in den Browser-Einstellungen löschen.'],
  '6. Cât timp păstrăm datele': ['6. How long we keep the data', '6. Cuánto tiempo guardamos los datos', '6. Wie lange wir die Daten aufbewahren'],
  'Comenzile: cât este necesar pentru livrare, retur și garanție, apoi cel mult 3 ani.': ['Orders: as long as needed for delivery, returns and warranty, then for no more than 3 years.', 'Pedidos: el tiempo necesario para la entrega, la devolución y la garantía, y después como máximo 3 años.', 'Bestellungen: so lange, wie es für Lieferung, Rückgabe und Garantie nötig ist, danach höchstens 3 Jahre.'],
  'Mesajele de contact: cel mult 1 an de la ultimul răspuns.': ['Contact messages: no more than 1 year after the last reply.', 'Mensajes de contacto: como máximo 1 año desde la última respuesta.', 'Kontaktnachrichten: höchstens 1 Jahr nach der letzten Antwort.'],
  'Abonarea la newsletter: până te dezabonezi.': ['Newsletter subscription: until you unsubscribe.', 'Suscripción al boletín: hasta que te des de baja.', 'Newsletter-Abonnement: bis du dich abmeldest.'],
  'Recenziile: cât timp produsul este pe site sau până ceri ștergerea.': ['Reviews: as long as the product is on the website or until you ask for deletion.', 'Reseñas: mientras el producto esté en la web o hasta que pidas que se borren.', 'Bewertungen: solange das Produkt auf der Website ist oder bis du die Löschung verlangst.'],
  '7. Drepturile tale': ['7. Your rights', '7. Tus derechos', '7. Deine Rechte'],
  'dreptul de acces: poți afla ce date avem despre tine;': ['right of access: you can find out what data we hold about you;', 'derecho de acceso: puedes saber qué datos tenemos sobre ti;', 'Auskunftsrecht: du kannst erfahren, welche Daten wir über dich haben;'],
  'dreptul la rectificare: poți cere corectarea datelor greșite;': ['right to rectification: you can ask us to correct wrong data;', 'derecho de rectificación: puedes pedir que se corrijan los datos erróneos;', 'Recht auf Berichtigung: du kannst falsche Daten korrigieren lassen;'],
  'dreptul la ștergere: poți cere ștergerea datelor tale;': ['right to erasure: you can ask us to delete your data;', 'derecho de supresión: puedes pedir que se borren tus datos;', 'Recht auf Löschung: du kannst die Löschung deiner Daten verlangen;'],
  'dreptul la opoziție: te poți opune folosirii datelor, inclusiv pentru newsletter;': ['right to object: you can object to the use of your data, including for the newsletter;', 'derecho de oposición: puedes oponerte al uso de tus datos, también para el boletín;', 'Widerspruchsrecht: du kannst der Nutzung deiner Daten widersprechen, auch für den Newsletter;'],
  'dreptul de a-ți retrage acordul oricând;': ['the right to withdraw your consent at any time;', 'el derecho a retirar tu consentimiento en cualquier momento;', 'das Recht, deine Einwilligung jederzeit zu widerrufen;'],
  'dreptul de a depune o plângere la Autoritatea Națională de Supraveghere a Prelucrării Datelor cu Caracter Personal (ANSPDCP).': ['the right to lodge a complaint with the Romanian National Supervisory Authority for Personal Data Processing (ANSPDCP).', 'el derecho a presentar una reclamación ante la Autoridad Nacional de Supervisión del Tratamiento de Datos Personales de Rumanía (ANSPDCP).', 'das Recht, Beschwerde bei der rumänischen Datenschutzbehörde (ANSPDCP) einzulegen.'],
  'Cererile se trimit la mktech2026@yahoo.com. Îți răspundem în cel mult o lună, cum prevede GDPR.': ['Requests are sent to mktech2026@yahoo.com. We reply within one month, as required by the GDPR.', 'Las solicitudes se envían a mktech2026@yahoo.com. Te respondemos en un plazo máximo de un mes, como establece el RGPD.', 'Anfragen sendest du an mktech2026@yahoo.com. Wir antworten innerhalb eines Monats, wie es die DSGVO vorsieht.'],
  '8. Dezabonarea de la newsletter': ['8. Unsubscribing from the newsletter', '8. Darse de baja del boletín', '8. Abmeldung vom Newsletter'],
  'Te poți dezabona oricând, scriindu-ne la mktech2026@yahoo.com. Îți ștergem adresa din lista de abonați.': ['You can unsubscribe at any time by writing to mktech2026@yahoo.com. We will remove your address from the subscriber list.', 'Puedes darte de baja en cualquier momento escribiéndonos a mktech2026@yahoo.com. Borraremos tu dirección de la lista de suscriptores.', 'Du kannst dich jederzeit abmelden, indem du an mktech2026@yahoo.com schreibst. Wir löschen deine Adresse aus der Abonnentenliste.'],
  '9. Modificări': ['9. Changes', '9. Cambios', '9. Änderungen'],
  'Putem actualiza această politică. Versiunea în vigoare este cea publicată pe această pagină, cu data ultimei actualizări afișată sus.': ['We may update this policy. The version in force is the one published on this page, with the date of the last update shown at the top.', 'Podemos actualizar esta política. La versión vigente es la publicada en esta página, con la fecha de la última actualización indicada arriba.', 'Wir können diese Erklärung aktualisieren. Es gilt die auf dieser Seite veröffentlichte Fassung; das Datum der letzten Aktualisierung steht oben.'],
  'Ajutor': ['Help', 'Ayuda', 'Hilfe'],
  'Răspunsuri scurte la cele mai des întâlnite întrebări. Apasă pe o întrebare ca să vezi răspunsul.': ['Short answers to the most common questions. Click a question to see the answer.', 'Respuestas breves a las preguntas más habituales. Pulsa en una pregunta para ver la respuesta.', 'Kurze Antworten auf die häufigsten Fragen. Klicke auf eine Frage, um die Antwort zu sehen.'],
  'Cum comand?': ['How do I order?', '¿Cómo hago un pedido?', 'Wie bestelle ich?'],
  'Adaugi produsele dorite în coș, completezi datele de livrare și apeși „Plasează comanda”. Poți folosi și formularul de comandă de pe pagina Contact, unde alegi produsele direct dintr-o listă.': ['Add the products you want to the cart, fill in the delivery details and press “Place order”. You can also use the order form on the Contact page, where you choose the products straight from a list.', 'Añade los productos al carrito, rellena los datos de entrega y pulsa «Realizar pedido». También puedes usar el formulario de pedido de la página Contacto, donde eliges los productos directamente de una lista.', 'Lege die gewünschten Produkte in den Warenkorb, fülle die Lieferdaten aus und klicke auf „Bestellung aufgeben“. Du kannst auch das Bestellformular auf der Kontaktseite nutzen und die Produkte direkt aus einer Liste wählen.'],
  'Cât costă transportul?': ['How much is shipping?', '¿Cuánto cuesta el envío?', 'Was kostet der Versand?'],
  'Transportul costă 15 lei. Pentru comenzile peste 300 lei, transportul este gratuit.': ['Shipping costs 15 lei. For orders over 300 lei, shipping is free.', 'El envío cuesta 15 lei. Para pedidos superiores a 300 lei, el envío es gratis.', 'Der Versand kostet 15 Lei. Bei Bestellungen über 300 Lei ist der Versand kostenlos.'],
  'În cât timp ajunge comanda?': ['How long does delivery take?', '¿Cuánto tarda en llegar el pedido?', 'Wie lange dauert die Lieferung?'],
  'Cum plătesc?': ['How do I pay?', '¿Cómo pago?', 'Wie bezahle ich?'],
  'Poți plăti ramburs, la livrare, sau prin ordin de plată. Nu cerem date de card pe site.': ['You can pay cash on delivery or by bank transfer. We do not ask for card details on the website.', 'Puedes pagar contra reembolso, en la entrega, o por transferencia bancaria. No pedimos datos de tarjeta en la web.', 'Du kannst per Nachnahme bei Lieferung oder per Überweisung bezahlen. Wir fragen auf der Website keine Kartendaten ab.'],
  'Primesc confirmare pe email?': ['Do I get an email confirmation?', '¿Recibo una confirmación por correo?', 'Bekomme ich eine Bestätigung per E-Mail?'],
  'Da. După ce trimiți comanda, vezi pe ecran numărul comenzii și primești un email de confirmare cu produsele, totalul și datele de livrare. Dacă nu îl găsești, verifică și folderul Spam.': ['Yes. After you send the order, you see the order number on screen and receive a confirmation email with the products, the total and the delivery details. If you cannot find it, check your Spam folder too.', 'Sí. Después de enviar el pedido, ves en pantalla el número de pedido y recibes un correo de confirmación con los productos, el total y los datos de entrega. Si no lo encuentras, revisa también la carpeta de spam.', 'Ja. Nach dem Absenden siehst du die Bestellnummer auf dem Bildschirm und erhältst eine Bestätigungs-E-Mail mit den Produkten, der Gesamtsumme und den Lieferdaten. Wenn du sie nicht findest, sieh auch im Spam-Ordner nach.'],
  'Cum folosesc un cupon?': ['How do I use a coupon?', '¿Cómo uso un cupón?', 'Wie löse ich einen Gutschein ein?'],
  'Scrie codul în câmpul „Ai un cupon?” din coș sau din formularul de comandă și apasă „Aplică”. Reducerea apare imediat în total. Se poate folosi un singur cupon pe comandă.': ['Type the code in the “Have a coupon?” field in the cart or in the order form and press “Apply”. The discount shows up in the total straight away. Only one coupon can be used per order.', 'Escribe el código en el campo «¿Tienes un cupón?» del carrito o del formulario de pedido y pulsa «Aplicar». El descuento aparece al momento en el total. Solo se puede usar un cupón por pedido.', 'Gib den Code im Feld „Hast du einen Gutschein?“ im Warenkorb oder im Bestellformular ein und klicke auf „Einlösen“. Der Rabatt erscheint sofort in der Gesamtsumme. Pro Bestellung kann nur ein Gutschein eingelöst werden.'],
  'Cum câștig cupoane?': ['How do I win coupons?', '¿Cómo gano cupones?', 'Wie gewinne ich Gutscheine?'],
  'Joacă mini-jocurile de pe pagina Joacă și câștigă. Ai 2 încercări, plus una nouă în fiecare zi, și poți câștiga reduceri de până la −100 lei.': ['Play the mini-games on the Play and win page. You get 2 attempts, plus a new one every day, and you can win discounts of up to −100 lei.', 'Juega a los minijuegos de la página Juega y gana. Tienes 2 intentos, más uno nuevo cada día, y puedes ganar descuentos de hasta −100 lei.', 'Spiele die Minispiele auf der Seite Spielen und gewinnen. Du hast 2 Versuche plus einen neuen pro Tag und kannst Rabatte bis zu −100 Lei gewinnen.'],
  'Pot returna un produs?': ['Can I return a product?', '¿Puedo devolver un producto?', 'Kann ich ein Produkt zurückgeben?'],
  'Da. Ai 14 zile de la primire să returnezi produsul, fără să spui motivul. Scrie-ne la mktech2026@yahoo.com cu numărul comenzii.': ['Yes. You have 14 days from receipt to return the product, without giving a reason. Write to us at mktech2026@yahoo.com with your order number.', 'Sí. Tienes 14 días desde la recepción para devolver el producto, sin indicar el motivo. Escríbenos a mktech2026@yahoo.com con el número de pedido.', 'Ja. Du hast 14 Tage ab Erhalt, um das Produkt ohne Angabe von Gründen zurückzugeben. Schreib uns an mktech2026@yahoo.com mit der Bestellnummer.'],
  'Produsele au garanție?': ['Do the products have a warranty?', '¿Los productos tienen garantía?', 'Haben die Produkte Garantie?'],
  'Da, toate produsele au garanție conform legii. Durata garanției comerciale este trecută în descrierea fiecărui produs.': ['Yes, all products have a warranty as required by law. The length of the commercial warranty is given in each product description.', 'Sí, todos los productos tienen garantía conforme a la ley. La duración de la garantía comercial figura en la descripción de cada producto.', 'Ja, alle Produkte haben die gesetzliche Garantie. Die Dauer der Herstellergarantie steht in der Beschreibung des jeweiligen Produkts.'],
  'Prețurile includ TVA?': ['Do the prices include VAT?', '¿Los precios incluyen IVA?', 'Sind die Preise inklusive MwSt.?'],
  'Da. Toate prețurile de pe site sunt în lei și includ TVA.': ['Yes. All prices on the website are in lei and include VAT.', 'Sí. Todos los precios de la web están en lei e incluyen el IVA.', 'Ja. Alle Preise auf der Website sind in Lei und enthalten die MwSt.'],
  'Cum vă contactez?': ['How do I contact you?', '¿Cómo os contacto?', 'Wie erreiche ich euch?'],
  'Ne poți suna la 0237 212 544 (luni – vineri, 14:00 – 20:00), ne poți scrie la mktech2026@yahoo.com sau poți folosi formularul de mesaje de pe pagina Contact.': ['You can call us on 0237 212 544 (Monday – Friday, 14:00 – 20:00), write to us at mktech2026@yahoo.com or use the message form on the Contact page.', 'Puedes llamarnos al 0237 212 544 (lunes – viernes, 14:00 – 20:00), escribirnos a mktech2026@yahoo.com o usar el formulario de mensajes de la página Contacto.', 'Du kannst uns unter 0237 212 544 anrufen (Montag – Freitag, 14:00 – 20:00 Uhr), an mktech2026@yahoo.com schreiben oder das Nachrichtenformular auf der Kontaktseite nutzen.'],
  'Ce este o firmă de exercițiu?': ['What is a training company?', '¿Qué es una empresa de prácticas?', 'Was ist eine Übungsfirma?'],
  'O firmă de exercițiu este o firmă-școală, în care elevii învață cum funcționează o afacere reală: vânzări, marketing, contabilitate și resurse umane. F.E. MKTech S.R.L. este înregistrată în rețeaua ROCT și este condusă de elevii clasei a XI-a A.': ['A training company is a school company where students learn how a real business works: sales, marketing, accounting and human resources. F.E. MKTech S.R.L. is registered in the ROCT network and is run by the students of class 11 A.', 'Una empresa de prácticas es una empresa escuela en la que los alumnos aprenden cómo funciona un negocio real: ventas, marketing, contabilidad y recursos humanos. F.E. MKTech S.R.L. está registrada en la red ROCT y la dirigen los alumnos de 11.º A.', 'Eine Übungsfirma ist eine Schulfirma, in der Schülerinnen und Schüler lernen, wie ein echtes Unternehmen funktioniert: Verkauf, Marketing, Buchhaltung und Personalwesen. Die F.E. MKTech S.R.L. ist im ROCT-Netzwerk registriert und wird von der Klasse 11 A geführt.'],
  'Nu ai găsit răspunsul?': ['Didn\'t find the answer?', '¿No has encontrado la respuesta?', 'Keine Antwort gefunden?'],
  'Scrie-ne un mesaj': ['Send us a message', 'Escríbenos un mensaje', 'Schreib uns eine Nachricht'],
  'Ai o întrebare? Vezi': ['Have a question? See the', '¿Tienes una pregunta? Consulta las', 'Hast du eine Frage? Sieh dir die'],
  'Mulțumim!': ['Thank you!', '¡Gracias!', 'Danke!'],
  'Mesajul tău a fost trimis. Îți răspundem cât mai curând.': ['Your message has been sent. We will reply as soon as possible.', 'Tu mensaje se ha enviado. Te responderemos lo antes posible.', 'Deine Nachricht wurde gesendet. Wir antworten dir so bald wie möglich.'],
  'Bifează acordul cu Politica de confidențialitate.': ['Please accept the Privacy Policy.', 'Acepta la Política de privacidad.', 'Bitte akzeptiere die Datenschutzerklärung.'],
  'Ai trimis deja un mesaj. Mai așteaptă 30 de secunde înainte de următorul.': ['You have just sent a message. Please wait 30 seconds before sending another one.', 'Ya has enviado un mensaje. Espera 30 segundos antes de enviar el siguiente.', 'Du hast gerade eine Nachricht gesendet. Bitte warte 30 Sekunden bis zur nächsten.'],
  'Mesajul nu a putut fi trimis. Încearcă din nou sau scrie-ne la mktech2026@yahoo.com.': ['The message could not be sent. Please try again or write to us at mktech2026@yahoo.com.', 'No se ha podido enviar el mensaje. Inténtalo de nuevo o escríbenos a mktech2026@yahoo.com.', 'Die Nachricht konnte nicht gesendet werden. Versuche es erneut oder schreib uns an mktech2026@yahoo.com.'],
  'Filtre și sortare': ['Filters and sorting', 'Filtros y orden', 'Filter und Sortierung'],
  'Filtre': ['Filters', 'Filtros', 'Filter'],
  'Categorie': ['Category', 'Categoría', 'Kategorie'],
  'Toate': ['All', 'Todas', 'Alle'],
  'Preț (lei)': ['Price (lei)', 'Precio (lei)', 'Preis (Lei)'],
  'Minim': ['Min', 'Mínimo', 'Min.'],
  'Maxim': ['Max', 'Máximo', 'Max.'],
  'Preț minim (lei)': ['Minimum price (lei)', 'Precio mínimo (lei)', 'Mindestpreis (Lei)'],
  'Preț maxim (lei)': ['Maximum price (lei)', 'Precio máximo (lei)', 'Höchstpreis (Lei)'],
  'Doar la reducere': ['On sale only', 'Solo rebajados', 'Nur reduziert'],
  'Doar în stoc': ['In stock only', 'Solo en stock', 'Nur auf Lager'],
  'Sortare': ['Sort by', 'Ordenar', 'Sortieren'],
  'Recomandate': ['Recommended', 'Recomendados', 'Empfohlen'],
  'Preț crescător': ['Price: low to high', 'Precio: de menor a mayor', 'Preis aufsteigend'],
  'Preț descrescător': ['Price: high to low', 'Precio: de mayor a menor', 'Preis absteigend'],
  'Nume A–Z': ['Name A–Z', 'Nombre A–Z', 'Name A–Z'],
  'Resetează filtrele': ['Reset filters', 'Restablecer filtros', 'Filter zurücksetzen'],
  'Niciun produs nu corespunde filtrelor.': ['No products match the filters.', 'Ningún producto coincide con los filtros.', 'Keine Produkte entsprechen den Filtern.'],
  'Răspunsuri rapide despre comenzi, transport, plată, cupoane, retur și garanție.': ['Quick answers about orders, shipping, payment, coupons, returns and warranty.', 'Respuestas rápidas sobre pedidos, envío, pago, cupones, devoluciones y garantía.', 'Schnelle Antworten zu Bestellung, Versand, Zahlung, Gutscheinen, Rückgabe und Garantie.'],
  'Regulile de comandă: prețuri cu TVA, transport, plată, cupoane și garanție.': ['Ordering rules: prices with VAT, shipping, payment, coupons and warranty.', 'Normas de compra: precios con IVA, envío, pago, cupones y garantía.', 'Bestellregeln: Preise inkl. MwSt., Versand, Zahlung, Gutscheine und Garantie.'],
  'Termenul și costul livrării, dreptul de retur în 14 zile și produsele defecte.': ['Delivery time and cost, the 14-day right of return and faulty products.', 'Plazo y coste de entrega, derecho de devolución en 14 días y productos defectuosos.', 'Lieferzeit und -kosten, 14-tägiges Rückgaberecht und defekte Produkte.'],
  'Ce date colectăm, unde le păstrăm și ce drepturi ai.': ['What data we collect, where we keep it and what rights you have.', 'Qué datos recogemos, dónde los guardamos y qué derechos tienes.', 'Welche Daten wir erheben, wo wir sie speichern und welche Rechte du hast.'],
  'Recenzii': ['Reviews', 'Reseñas', 'Bewertungen'],
  'Se încarcă recenziile…': ['Loading reviews…', 'Cargando reseñas…', 'Bewertungen werden geladen…'],
  'Scrie o recenzie': ['Write a review', 'Escribe una reseña', 'Bewertung schreiben'],
  'Nota ta': ['Your rating', 'Tu valoración', 'Deine Note'],
  '1 stea': ['1 star', '1 estrella', '1 Stern'],
  'Recenzia ta': ['Your review', 'Tu reseña', 'Deine Bewertung'],
  'Ce părere ai despre produs?': ['What do you think of the product?', '¿Qué opinas del producto?', 'Was hältst du von dem Produkt?'],
  'Trimite recenzia': ['Submit review', 'Enviar reseña', 'Bewertung senden'],
  'Ai trimis deja o recenzie pentru acest produs. Mulțumim!': ['You have already reviewed this product. Thank you!', 'Ya has enviado una reseña de este producto. ¡Gracias!', 'Du hast dieses Produkt bereits bewertet. Danke!'],
  'Introdu numele tău (2–60 de caractere).': ['Enter your name (2–60 characters).', 'Introduce tu nombre (2–60 caracteres).', 'Gib deinen Namen ein (2–60 Zeichen).'],
  'Alege o notă de la 1 la 5 stele.': ['Choose a rating from 1 to 5 stars.', 'Elige una valoración de 1 a 5 estrellas.', 'Wähle eine Note von 1 bis 5 Sternen.'],
  'Recenzia trebuie să aibă între 10 și 500 de caractere.': ['The review must be between 10 and 500 characters long.', 'La reseña debe tener entre 10 y 500 caracteres.', 'Die Bewertung muss zwischen 10 und 500 Zeichen lang sein.'],
  'Recenzia nu a putut fi trimisă. Încearcă din nou mai târziu.': ['The review could not be sent. Please try again later.', 'No se ha podido enviar la reseña. Inténtalo de nuevo más tarde.', 'Die Bewertung konnte nicht gesendet werden. Versuche es später erneut.'],
  'Mulțumim! Recenzia ta a fost publicată.': ['Thank you! Your review has been published.', '¡Gracias! Tu reseña se ha publicado.', 'Danke! Deine Bewertung wurde veröffentlicht.'],
  'Încă nu există recenzii. Fii primul care spune părerea!': ['No reviews yet. Be the first to share your opinion!', 'Todavía no hay reseñas. ¡Sé el primero en opinar!', 'Noch keine Bewertungen. Sei der Erste, der seine Meinung sagt!'],
  'Recenziile nu pot fi încărcate momentan.': ['Reviews cannot be loaded right now.', 'Las reseñas no se pueden cargar en este momento.', 'Die Bewertungen können gerade nicht geladen werden.'],
  'Abonează-te la noutăți și oferte MKTech': ['Subscribe to MKTech news and offers', 'Suscríbete a las novedades y ofertas de MKTech', 'Abonniere Neuigkeiten und Angebote von MKTech'],
  'Adresa ta de email': ['Your email address', 'Tu dirección de correo', 'Deine E-Mail-Adresse'],
  'Abonează-mă': ['Subscribe', 'Suscribirme', 'Abonnieren'],
  'Sunt de acord să primesc emailuri. Mă pot dezabona oricând.': ['I agree to receive emails. I can unsubscribe at any time.', 'Acepto recibir correos. Puedo darme de baja en cualquier momento.', 'Ich bin einverstanden, E-Mails zu erhalten. Ich kann mich jederzeit abmelden.'],
  'Introdu o adresă de email validă.': ['Enter a valid email address.', 'Introduce una dirección de correo válida.', 'Gib eine gültige E-Mail-Adresse ein.'],
  'Bifează acordul ca să te abonezi.': ['Tick the consent box to subscribe.', 'Marca la casilla de consentimiento para suscribirte.', 'Setze das Häkchen, um zu abonnieren.'],
  'Te-ai abonat cu succes. Mulțumim!': ['You have subscribed successfully. Thank you!', 'Te has suscrito correctamente. ¡Gracias!', 'Du hast dich erfolgreich angemeldet. Danke!'],
  'Ești deja abonat. Mulțumim!': ['You are already subscribed. Thank you!', 'Ya estás suscrito. ¡Gracias!', 'Du bist bereits angemeldet. Danke!'],
  'Abonarea nu a reușit. Încearcă din nou mai târziu.': ['The subscription failed. Please try again later.', 'No se ha podido completar la suscripción. Inténtalo de nuevo más tarde.', 'Die Anmeldung hat nicht geklappt. Versuche es später erneut.'],
  'Spot video': ['Video', 'Vídeo', 'Video'],
  'Descoperă MKTech': ['Discover MKTech', 'Descubre MKTech', 'Entdecke MKTech'],
  'Descoperă MKTech — spot video': ['Discover MKTech — video', 'Descubre MKTech — vídeo', 'Entdecke MKTech — Video'],
  'Asistent MKTech': ['MKTech Assistant', 'Asistente MKTech', 'MKTech-Assistent'],
  'asistent automat': ['automated assistant', 'asistente automático', 'automatischer Assistent'],
  'Deschide asistentul MKTech': ['Open the MKTech assistant', 'Abrir el asistente de MKTech', 'MKTech-Assistent öffnen'],
  'Închide asistentul': ['Close the assistant', 'Cerrar el asistente', 'Assistent schließen'],
  'Scrie întrebarea ta': ['Type your question', 'Escribe tu pregunta', 'Schreib deine Frage'],
  'Scrie întrebarea ta…': ['Type your question…', 'Escribe tu pregunta…', 'Schreib deine Frage…'],
  'Trimite întrebarea': ['Send question', 'Enviar pregunta', 'Frage senden'],
  'Recomandă-mi un laptop': ['Recommend me a laptop', 'Recomiéndame un portátil', 'Empfiehl mir einen Laptop'],
  'Cum returnez un produs?': ['How do I return a product?', '¿Cómo devuelvo un producto?', 'Wie gebe ich ein Produkt zurück?'],
  'Bună! Sunt asistentul automat MKTech. Alege o întrebare de mai jos sau scrie-mi ce cauți.': ['Hi! I am the MKTech automated assistant. Pick a question below or tell me what you are looking for.', '¡Hola! Soy el asistente automático de MKTech. Elige una pregunta de abajo o escríbeme qué buscas.', 'Hallo! Ich bin der automatische Assistent von MKTech. Wähle unten eine Frage aus oder schreib mir, was du suchst.'],
  'Bună! Te pot ajuta cu informații despre produse, transport, plată, retur sau cupoane.': ['Hi! I can help you with information about products, shipping, payment, returns or coupons.', '¡Hola! Te puedo ayudar con información sobre productos, envío, pago, devoluciones o cupones.', 'Hallo! Ich helfe dir gern mit Infos zu Produkten, Versand, Zahlung, Rückgabe oder Gutscheinen.'],
  'Nu sunt sigur că am înțeles. Poți să întrebi despre produse, transport, plată, retur sau cupoane, ori să ne scrii pe pagina Contact.': ['I am not sure I understood. You can ask about products, shipping, payment, returns or coupons, or write to us on the Contact page.', 'No estoy seguro de haberte entendido. Puedes preguntar por productos, envío, pago, devoluciones o cupones, o escribirnos en la página Contacto.', 'Ich bin nicht sicher, ob ich dich verstanden habe. Du kannst nach Produkten, Versand, Zahlung, Rückgabe oder Gutscheinen fragen oder uns über die Kontaktseite schreiben.'],
  'Nu am găsit produse în stoc care să corespundă cererii. Uită-te în catalog după alte variante.': ['I could not find any products in stock that match your request. Have a look at the catalog for other options.', 'No he encontrado productos en stock que coincidan con tu búsqueda. Echa un vistazo al catálogo para ver otras opciones.', 'Ich habe keine passenden Produkte auf Lager gefunden. Schau im Katalog nach anderen Möglichkeiten.'],
  'Poți returna un produs în 14 zile de la primire, fără să spui motivul. Scrie-ne la mktech2026@yahoo.com cu numărul comenzii, iar banii îți revin în cel mult 14 zile.': ['You can return a product within 14 days of receiving it, without giving a reason. Write to us at mktech2026@yahoo.com with your order number, and you will get your money back within 14 days.', 'Puedes devolver un producto en un plazo de 14 días desde que lo recibes, sin indicar el motivo. Escríbenos a mktech2026@yahoo.com con el número de pedido y te devolveremos el dinero en un máximo de 14 días.', 'Du kannst ein Produkt innerhalb von 14 Tagen nach Erhalt ohne Angabe von Gründen zurückgeben. Schreib uns an mktech2026@yahoo.com mit der Bestellnummer, und du bekommst dein Geld innerhalb von 14 Tagen zurück.'],
  'Transportul costă 15 lei și este gratuit pentru comenzile peste 300 lei. Comanda ajunge în 2–5 zile lucrătoare.': ['Shipping costs 15 lei and is free for orders over 300 lei. Your order arrives in 2–5 working days.', 'El envío cuesta 15 lei y es gratis para pedidos superiores a 300 lei. El pedido llega en 2–5 días laborables.', 'Der Versand kostet 15 Lei und ist ab 300 Lei Bestellwert kostenlos. Die Bestellung kommt in 2–5 Werktagen an.'],
  'Toate produsele au garanție conform legii. Durata garanției este trecută în descrierea fiecărui produs.': ['All products have a warranty as required by law. The warranty length is given in each product description.', 'Todos los productos tienen garantía conforme a la ley. La duración de la garantía figura en la descripción de cada producto.', 'Alle Produkte haben die gesetzliche Garantie. Die Garantiedauer steht in der Beschreibung des jeweiligen Produkts.'],
  'Da, toate prețurile de pe site sunt în lei și includ TVA.': ['Yes, all prices on the website are in lei and include VAT.', 'Sí, todos los precios de la web están en lei e incluyen el IVA.', 'Ja, alle Preise auf der Website sind in Lei und enthalten die MwSt.'],
  'Sediul nostru este pe Bulevardul Gării 25, Focșani, județul Vrancea. Harta e pe pagina Contact.': ['Our office is at Bulevardul Gării 25, Focșani, Vrancea County. The map is on the Contact page.', 'Nuestra sede está en Bulevardul Gării 25, Focșani, distrito de Vrancea. El mapa está en la página Contacto.', 'Unser Sitz ist am Bulevardul Gării 25, Focșani, Kreis Vrancea. Die Karte findest du auf der Kontaktseite.'],
  'Ne poți suna la 0237 212 544, ne poți scrie la mktech2026@yahoo.com sau poți folosi formularul de pe pagina Contact.': ['You can call us on 0237 212 544, write to us at mktech2026@yahoo.com or use the form on the Contact page.', 'Puedes llamarnos al 0237 212 544, escribirnos a mktech2026@yahoo.com o usar el formulario de la página Contacto.', 'Du kannst uns unter 0237 212 544 anrufen, an mktech2026@yahoo.com schreiben oder das Formular auf der Kontaktseite nutzen.'],
  'Pe pagina Joacă și câștigă ai 3 mini-jocuri cu care poți câștiga cupoane de până la −100 lei. Ai 2 încercări, plus una nouă în fiecare zi. Cuponul se introduce în coș sau în formularul de comandă; se aplică un singur cupon pe comandă.': ['On the Play and win page there are 3 mini-games where you can win coupons worth up to −100 lei. You get 2 attempts, plus a new one every day. Enter the coupon in the cart or in the order form; only one coupon applies per order.', 'En la página Juega y gana tienes 3 minijuegos con los que puedes ganar cupones de hasta −100 lei. Tienes 2 intentos, más uno nuevo cada día. El cupón se introduce en el carrito o en el formulario de pedido; se aplica un solo cupón por pedido.', 'Auf der Seite Spielen und gewinnen gibt es 3 Minispiele, mit denen du Gutscheine bis zu −100 Lei gewinnen kannst. Du hast 2 Versuche plus einen neuen pro Tag. Den Gutschein gibst du im Warenkorb oder im Bestellformular ein; pro Bestellung gilt nur ein Gutschein.'],
  'Adaugi produsele în coș și completezi datele de livrare. Poți folosi și formularul de comandă de pe pagina Contact. Primești confirmarea pe email.': ['Add the products to the cart and fill in the delivery details. You can also use the order form on the Contact page. You get the confirmation by email.', 'Añade los productos al carrito y rellena los datos de entrega. También puedes usar el formulario de pedido de la página Contacto. Recibes la confirmación por correo.', 'Lege die Produkte in den Warenkorb und fülle die Lieferdaten aus. Du kannst auch das Bestellformular auf der Kontaktseite nutzen. Die Bestätigung bekommst du per E-Mail.'],
  'Îți recomand aceste produse, toate în stoc:': ['I recommend these products, all in stock:', 'Te recomiendo estos productos, todos en stock:', 'Ich empfehle dir diese Produkte, alle auf Lager:'],
  'Vezi toată categoria': ['See the whole category', 'Ver toda la categoría', 'Ganze Kategorie ansehen'],
});

/* Texte care conțin numere sau cuvinte variabile (nu pot sta ca atare în dicționar) */
const UI_PATTERNS = [
  { re: /^(\d+) produse$/, en: '$1 products', es: '$1 productos', de: '$1 Produkte' },
  { re: /^(\d+) stele$/, en: '$1 stars', es: '$1 estrellas', de: '$1 Sterne' },
  { re: /^(\d+) produs$/, en: '$1 product', es: '$1 producto', de: '$1 Produkt' },
  { re: /^(\d+) produse găsite$/, en: '$1 products found', es: '$1 productos encontrados', de: '$1 Produkte gefunden' },
  { re: /^(\d+) produs găsit$/, en: '$1 product found', es: '$1 producto encontrado', de: '$1 Produkt gefunden' },
  { re: /^(\d+) buc\.$/, en: '$1 pcs.', es: '$1 uds.', de: '$1 Stk.' },
  { re: /^(\d+) produse în coș$/, en: '$1 products in cart', es: '$1 productos en el carrito', de: '$1 Produkte im Warenkorb' },
  { re: /^(\d+) produs în coș$/, en: '$1 product in cart', es: '$1 producto en el carrito', de: '$1 Produkt im Warenkorb' },
  { re: /^(\d+) produse favorite$/, en: '$1 favorite products', es: '$1 productos favoritos', de: '$1 Lieblingsprodukte' },
  { re: /^(\d+) produs favorit$/, en: '$1 favorite product', es: '$1 producto favorito', de: '$1 Lieblingsprodukt' },
  { re: /^Adaugă la favorite: (.+)$/, en: 'Add to favorites: $1', es: 'Añadir a favoritos: $1', de: 'Zu Favoriten hinzufügen: $1' },
  { re: /^Elimină de la favorite: (.+)$/, en: 'Remove from favorites: $1', es: 'Quitar de favoritos: $1', de: 'Aus Favoriten entfernen: $1' },
  { re: /^Șterge din coș: (.+)$/, en: 'Remove from cart: $1', es: 'Eliminar del carrito: $1', de: 'Aus dem Warenkorb entfernen: $1' },
  { re: /^Cantitate pentru (.+)$/, en: 'Quantity for $1', es: 'Cantidad para $1', de: 'Menge für $1' },
  { re: /^(.+) — imaginea (\d+)$/, en: '$1 — image $2', es: '$1 — imagen $2', de: '$1 — Bild $2' },
  { re: /^Arată imaginea (\d+)$/, en: 'Show image $1', es: 'Mostrar imagen $1', de: 'Bild $1 anzeigen' },
  { re: /^Arată bannerul (\d+)$/, en: 'Show banner $1', es: 'Mostrar banner $1', de: 'Banner $1 anzeigen' },
  { re: /^(\d+) din (\d+)$/, en: '$1 of $2', es: '$1 de $2', de: '$1 von $2' },
  { re: /^Alte produse din (.+)$/, en: 'More products in $1', es: 'Más productos de $1', de: 'Weitere Produkte in $1' },
  { re: /^Economisești (.+) \(-(\d+)%\)$/, en: 'You save $1 (-$2%)', es: 'Ahorras $1 (-$2%)', de: 'Du sparst $1 (-$2%)' },
  { re: /^Salut, (.+)!$/, en: 'Hello, $1!', es: '¡Hola, $1!', de: 'Hallo, $1!' },
  { re: /^la comenzi de minim (\d+) lei$/, en: 'on orders of at least $1 lei', es: 'en pedidos de al menos $1 lei', de: 'ab einem Bestellwert von $1 Lei' },
  {
    re: /^Cuponul se aplică la comenzi de minim (\d+) lei\. Mai adaugă (.+) lei\.$/,
    en: 'The coupon applies to orders of at least $1 lei. Add $2 lei more.',
    es: 'El cupón se aplica a pedidos de al menos $1 lei. Añade $2 lei más.',
    de: 'Der Gutschein gilt ab einem Bestellwert von $1 Lei. Füge noch $2 Lei hinzu.',
  },
  { re: /^Coșul (\d+)$/, en: 'Basket $1', es: 'Cesta $1', de: 'Korb $1' },
  {
    re: /^Comanda (.+) a fost înregistrată\.$/,
    en: 'Order $1 has been registered.',
    es: 'El pedido $1 ha sido registrado.',
    de: 'Bestellung $1 wurde erfasst.',
  },
  { re: /^Mulțumim, (.+)!$/, en: 'Thank you, $1!', es: '¡Gracias, $1!', de: 'Danke, $1!' },
  {
    re: /^Mulțumim, (.+)! Mai jos găsești detaliile comenzii\.$/,
    en: 'Thank you, $1! You will find the order details below.',
    es: '¡Gracias, $1! A continuación encontrarás los detalles del pedido.',
    de: 'Danke, $1! Unten findest du die Bestelldetails.',
  },
  { re: /^Autentificat ca (.+)$/, en: 'Signed in as $1', es: 'Sesión iniciada como $1', de: 'Angemeldet als $1' },
  { re: /^Bine ai venit, (.+)!$/, en: 'Welcome, $1!', es: '¡Bienvenido, $1!', de: 'Willkommen, $1!' },
  { re: /^MKTech pe (.+)$/, en: 'MKTech on $1', es: 'MKTech en $1', de: 'MKTech auf $1' },
  { re: /^produse găsite pentru „(.+)”$/, en: 'products found for “$1”', es: 'productos encontrados para «$1»', de: 'Produkte gefunden für „$1“' },
  { re: /^produs găsit pentru „(.+)”$/, en: 'product found for “$1”', es: 'producto encontrado para «$1»', de: 'Produkt gefunden für „$1“' },
  { re: /^pentru „(.+)”\.$/, en: 'for “$1”.', es: 'para «$1».', de: 'für „$1“.' },
  { re: /^Ultima actualizare: (.+)$/, en: 'Last updated: $1', es: 'Última actualización: $1', de: 'Letzte Aktualisierung: $1' },
  {
    re: /^Proiect firmă de exercițiu — MKTech © (\d+)$/,
    en: 'Student training company project — MKTech © $1',
    es: 'Proyecto de empresa de prácticas — MKTech © $1',
    de: 'Schulprojekt (Übungsfirma) — MKTech © $1',
  },
  {
    re: /^MKTech — Listă de prețuri · (.+)$/,
    en: 'MKTech — Price list · $1',
    es: 'MKTech — Lista de precios · $1',
    de: 'MKTech — Preisliste · $1',
  },
];

/* Atributele traduse automat (pe lângă textul propriu-zis al paginii) */
const TRANSLATED_ATTRS = ['placeholder', 'title', 'aria-label', 'alt'];
const NO_TRANSLATE_TAGS = new Set(['SCRIPT', 'STYLE', 'TEXTAREA', 'CODE']);

/* Aceleași texte, dar cu spațiile normalizate — ca să se potrivească și textele
   scrise pe mai multe rânduri în HTML */
const UI_DICT_LOOKUP = {};
Object.keys(UI_DICT).forEach((key) => {
  UI_DICT_LOOKUP[key.replace(/\s+/g, ' ').trim()] = UI_DICT[key];
});

/* Traduce un text; întoarce null dacă nu există traducere (rămâne în română) */
function translateString(text) {
  if (CURRENT_LANG === 'ro' || !text) return null;
  const key = text.replace(/\s+/g, ' ').trim();
  if (!key || key.length > 600) return null;
  if (key.endsWith(' *')) {
    const fara = translateString(key.slice(0, -2));
    return fara === null ? null : `${fara} *`;
  }
  const entry = UI_DICT_LOOKUP[key];
  if (entry) return entry[LANG_INDEX[CURRENT_LANG]] || null;
  for (const rule of UI_PATTERNS) {
    const match = key.match(rule.re);
    if (match) return rule[CURRENT_LANG].replace(/\$(\d)/g, (_, i) => match[Number(i)]);
  }
  return null;
}

function translateTextNode(node) {
  /* conținutul scris de vizitatori (recenzii, mesajele din chat) nu se traduce */
  const parent = node.parentElement;
  if (parent && parent.closest('[translate="no"]')) return;
  const raw = node.nodeValue;
  const translated = translateString(raw);
  if (translated === null) return;
  const next = raw.replace(raw.trim(), translated);
  if (next !== raw) node.nodeValue = next;
}

function translateElementAttrs(el) {
  TRANSLATED_ATTRS.forEach((attr) => {
    if (!el.hasAttribute(attr)) return;
    const value = el.getAttribute(attr);
    const translated = translateString(value);
    if (translated !== null && translated !== value) el.setAttribute(attr, translated);
  });
}

/* Traduce tot ce se află într-o zonă a paginii (implicit: toată pagina) */
function translateDOM(root = document.body) {
  if (CURRENT_LANG === 'ro' || !root) return;
  if (root.nodeType === 3) {
    translateTextNode(root);
    return;
  }
  if (root.nodeType !== 1) return;

  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
    acceptNode: (node) =>
      node.parentNode && NO_TRANSLATE_TAGS.has(node.parentNode.nodeName) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT,
  });
  const textNodes = [];
  while (walker.nextNode()) textNodes.push(walker.currentNode);
  textNodes.forEach(translateTextNode);

  translateElementAttrs(root);
  $$('*', root).forEach(translateElementAttrs);
}

/* Titlul din tab-ul browserului (ex. „Catalog produse | MKTech”) */
function translateDocumentTitle() {
  if (CURRENT_LANG === 'ro') return;
  document.title = document.title
    .split('|')
    .map((part) => translateString(part) || part.trim())
    .join(' | ');
}

/* Conținutul adăugat ulterior de JS (coș, notificări, rezultate căutare...)
   este tradus automat, pe măsură ce apare în pagină. */
function watchNewContent() {
  if (CURRENT_LANG === 'ro' || !('MutationObserver' in window)) return;
  const config = { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: TRANSLATED_ATTRS };
  const observer = new MutationObserver((records) => {
    observer.disconnect(); // evităm ca propriile modificări să declanșeze o buclă
    records.forEach((record) => {
      if (record.type === 'childList') record.addedNodes.forEach((node) => translateDOM(node));
      else if (record.type === 'characterData') translateTextNode(record.target);
      else if (record.type === 'attributes') translateElementAttrs(record.target);
    });
    observer.observe(document.body, config);
  });
  observer.observe(document.body, config);
}

function applyLanguage() {
  document.documentElement.lang = CURRENT_LANG;
  translateDocumentTitle();
  translateDOM(document.body);
  watchNewContent();
}

/* Schimbarea limbii reîncarcă pagina, ca absolut tot conținutul
   (inclusiv coșul sau pagina de produs) să fie randat în limba nouă. */
function setLanguage(code) {
  if (!LANGS.some((l) => l.code === code) || code === CURRENT_LANG) return;
  storage.set(STORAGE_KEYS.lang, code);
  window.location.reload();
}

/* Numele produsului și descrierea, în limba curentă (cu revenire la română) */
function productName(p) {
  return p[`name_${CURRENT_LANG}`] || p.name;
}

function productDescription(p) {
  return p[`description_${CURRENT_LANG}`] || p.description;
}

/* Numele categoriei, tradus prin același dicționar */
function categoryName(cat, short = false) {
  const value = short && cat.shortName ? cat.shortName : cat.name;
  return translateString(value) || value;
}

/* Textele scrise între paranteze drepte, ex. [Nume Prenume], sunt afișate
   evidențiat (fundal galben), ca să se vadă că mai trebuie completate */
function fillText(text) {
  const safe = escapeHTML(text);
  return /^\[.*\]$/.test(String(text).trim()) ? `<span class="placeholder">${safe}</span>` : safe;
}

/* Text din datele completate de Robert (organigramă, noutăți):
   ia varianta pe limbă, dacă există (ex. rol_en), altfel pe cea română */
function localizedField(obj, field) {
  return obj[`${field}_${CURRENT_LANG}`] || obj[field];
}

/* =====================================================================
   2. CATEGORII & CATALOG PRODUSE
   ===================================================================== */
const CATEGORIES = [
  { id: 'monitoare', name: 'Monitoare', singular: 'Monitor', icon: 'monitor' },
  { id: 'periferice', name: 'Periferice', singular: 'Periferic', icon: 'mouse' },
  { id: 'unitati', name: 'Unități', singular: 'Unitate PC', icon: 'cpu' },
  { id: 'laptopuri', name: 'Laptopuri', singular: 'Laptop', icon: 'laptop' },
  { id: 'consumabile', name: 'Consumabile și rechizite', shortName: 'Consumabile', singular: 'Consumabil', icon: 'pen' },
];

/* Fiecare produs:
   id          → folosit în URL (produs.html?id=monitor-1)
   img         → prefixul pozelor: 'monitor1' → monitor1(1).png ... monitor1(4).png
   price       → prețul real din catalog (lei)
   oldPrice    → DOAR la cele 5 produse cu reducere (preț vechi tăiat)
   specs       → specificații extrase din descriere/nume */
const PRODUCTS = [
  /* ---------- MONITOARE ---------- */
  {
    id: 'monitor-1', cod: 'MK-MON-01', category: 'monitoare', img: 'monitor1', price: 699, stoc: 10,
    name: `LED Philips 275S1AE de 27 inchi`,
    description: `Monitor IPS de 27" cu rezoluție QHD (2560×1440), ideal pentru muncă și divertisment. Oferă imagini clare, tehnologie Adaptive-Sync pentru fluiditate, protecție pentru ochi prin TUV Eye Comfort și suport ergonomic reglabil. Garanție 36 luni.`,
    name_en: `Philips 275S1AE 27-inch LED Monitor`,
    description_en: `27-inch IPS monitor with QHD resolution (2560×1440), ideal for work and entertainment. Delivers sharp images, Adaptive-Sync technology for smooth motion, TUV Eye Comfort eye protection, and an adjustable ergonomic stand. 36-month warranty.`,
    name_es: `Monitor LED Philips 275S1AE de 27 pulgadas`,
    description_es: `Monitor IPS de 27" con resolución QHD (2560×1440), ideal para el trabajo y el entretenimiento. Ofrece imágenes nítidas, tecnología Adaptive-Sync para mayor fluidez, protección ocular TUV Eye Comfort y soporte ergonómico ajustable. Garantía de 36 meses.`,
    name_de: `Philips 275S1AE LED-Monitor, 27 Zoll`,
    description_de: `27-Zoll-IPS-Monitor mit QHD-Auflösung (2560×1440), ideal für Arbeit und Unterhaltung. Bietet klare Bilder, Adaptive-Sync-Technologie für flüssige Darstellung, TUV Eye Comfort Augenschutz und einen ergonomisch verstellbaren Standfuß. 36 Monate Garantie.`,
    specs: [['Diagonală', '27"'], ['Tip panou', 'IPS'], ['Rezoluție', 'QHD (2560×1440)'], ['Sincronizare', 'Adaptive-Sync'], ['Protecția ochilor', 'TUV Eye Comfort'], ['Suport', 'Ergonomic, reglabil'], ['Garanție', '36 luni']],
  },
  {
    id: 'monitor-2', cod: 'MK-MON-02', category: 'monitoare', img: 'monitor2', price: 750, oldPrice: 899, stoc: 10,
    name: `LED Philips 24" 24B2N2200 24B2N2200/00`,
    description: `Monitor PHILIPS de 23,8” Full HD cu rată de reîmprospătare de 120 Hz, ideal pentru birou și utilizare zilnică. Oferă imagini clare, unghiuri largi de vizualizare, consum redus de energie și compatibilitate VESA pentru montare ușoară. Garanție 24 luni.`,
    name_en: `Philips 24" 24B2N2200 LED Monitor`,
    description_en: `23.8-inch Full HD PHILIPS monitor with a 120 Hz refresh rate, ideal for office and everyday use. Delivers clear images, wide viewing angles, low power consumption, and VESA compatibility for easy mounting. 24-month warranty.`,
    name_es: `Monitor LED Philips de 24" 24B2N2200`,
    description_es: `Monitor PHILIPS Full HD de 23,8" con una tasa de refresco de 120 Hz, ideal para la oficina y el uso diario. Ofrece imágenes nítidas, amplios ángulos de visión, bajo consumo de energía y compatibilidad VESA para un montaje sencillo. Garantía de 24 meses.`,
    name_de: `Philips 24" 24B2N2200 LED-Monitor`,
    description_de: `23,8-Zoll-Full-HD-Monitor von PHILIPS mit 120-Hz-Bildwiederholrate, ideal für Büro und Alltag. Bietet klare Bilder, breite Betrachtungswinkel, geringen Energieverbrauch und VESA-Kompatibilität für einfache Montage. 24 Monate Garantie.`,
    specs: [['Diagonală', '23,8"'], ['Rezoluție', 'Full HD'], ['Rată de reîmprospătare', '120 Hz'], ['Unghiuri de vizualizare', 'Largi'], ['Montare', 'Compatibil VESA'], ['Garanție', '24 luni']],
  },
  {
    id: 'monitor-3', cod: 'MK-MON-03', category: 'monitoare', img: 'monitor3', price: 889, stoc: 10,
    name: `Acer/SA243YGOwi/23.8"/IPS/FHD/120Hz/1ms/Alb`,
    description: `Monitor ACER de 23,8” Full HD cu rată de reîmprospătare de 120 Hz și timp de răspuns de 1 ms, oferind imagini fluide și clare. Ideal pentru acasă sau birou, cu unghiuri largi de vizualizare și design modern, compatibil cu montare VESA. Garanție 24 luni.`,
    name_en: `Acer SA243YGOwi 23.8" IPS FHD 120Hz 1ms White Monitor`,
    description_en: `23.8-inch Full HD ACER monitor with a 120 Hz refresh rate and 1 ms response time, delivering smooth, clear images. Ideal for home or office, with wide viewing angles, a modern design, and VESA mount compatibility. 24-month warranty.`,
    name_es: `Monitor Acer SA243YGOwi de 23,8" IPS FHD 120Hz 1ms Blanco`,
    description_es: `Monitor ACER Full HD de 23,8" con una tasa de refresco de 120 Hz y un tiempo de respuesta de 1 ms, que ofrece imágenes fluidas y nítidas. Ideal para el hogar o la oficina, con amplios ángulos de visión y un diseño moderno, compatible con montaje VESA. Garantía de 24 meses.`,
    name_de: `Acer SA243YGOwi 23,8" IPS FHD 120Hz 1ms Weiß Monitor`,
    description_de: `23,8-Zoll-Full-HD-Monitor von ACER mit 120-Hz-Bildwiederholrate und 1 ms Reaktionszeit für flüssige, klare Bilder. Ideal für Zuhause oder Büro, mit breiten Betrachtungswinkeln, modernem Design und VESA-Montagekompatibilität. 24 Monate Garantie.`,
    specs: [['Diagonală', '23,8"'], ['Tip panou', 'IPS'], ['Rezoluție', 'Full HD'], ['Rată de reîmprospătare', '120 Hz'], ['Timp de răspuns', '1 ms'], ['Culoare', 'Alb'], ['Montare', 'Compatibil VESA'], ['Garanție', '24 luni']],
  },
  {
    id: 'monitor-4', cod: 'MK-MON-04', category: 'monitoare', img: 'monitor4', price: 1069, stoc: 10,
    name: `Samsung Odyssey G5 C34G55TWWP Monitor`,
    description: `Monitor curbat Samsung Odyssey G5 de 34” cu rezoluție Ultra WQHD, rată de reîmprospătare de 165 Hz și timp de răspuns de 1 ms. Oferă o experiență de gaming captivantă, imagini fluide prin AMD FreeSync Premium și culori vibrante datorită tehnologiei HDR10.`,
    name_en: `Samsung Odyssey G5 C34G55TWWP Monitor`,
    description_en: `34-inch curved Samsung Odyssey G5 monitor with Ultra WQHD resolution, a 165 Hz refresh rate, and 1 ms response time. Delivers an immersive gaming experience, smooth motion via AMD FreeSync Premium, and vivid colors thanks to HDR10 technology.`,
    name_es: `Monitor Samsung Odyssey G5 C34G55TWWP`,
    description_es: `Monitor curvo Samsung Odyssey G5 de 34" con resolución Ultra WQHD, tasa de refresco de 165 Hz y tiempo de respuesta de 1 ms. Ofrece una experiencia de juego inmersiva, imágenes fluidas gracias a AMD FreeSync Premium y colores vibrantes gracias a la tecnología HDR10.`,
    name_de: `Samsung Odyssey G5 C34G55TWWP Monitor`,
    description_de: `34-Zoll-Curved-Monitor Samsung Odyssey G5 mit Ultra-WQHD-Auflösung, 165-Hz-Bildwiederholrate und 1 ms Reaktionszeit. Bietet ein packendes Gaming-Erlebnis, flüssige Bewegungen dank AMD FreeSync Premium und lebendige Farben dank HDR10-Technologie.`,
    specs: [['Diagonală', '34"'], ['Tip ecran', 'Curbat'], ['Rezoluție', 'Ultra WQHD'], ['Rată de reîmprospătare', '165 Hz'], ['Timp de răspuns', '1 ms'], ['Sincronizare', 'AMD FreeSync Premium'], ['HDR', 'HDR10']],
  },
  {
    id: 'monitor-5', cod: 'MK-MON-05', category: 'monitoare', img: 'monitor5', price: 1299, stoc: 10,
    name: `Samsung ViewFinity S7 S37D700EAU Monitor`,
    description: `Monitor LED de 37” cu rezoluție 4K Ultra HD (3840×2160), ideal pentru productivitate și multimedia. Panoul VA oferă culori intense și contrast ridicat, iar difuzoarele integrate și conectivitatea HDMI/DisplayPort asigură o experiență completă de utilizare.`,
    name_en: `Samsung ViewFinity S7 S37D700EAU Monitor`,
    description_en: `37-inch LED monitor with 4K Ultra HD resolution (3840×2160), ideal for productivity and multimedia. The VA panel delivers rich colors and high contrast, while built-in speakers and HDMI/DisplayPort connectivity provide a complete user experience.`,
    name_es: `Monitor Samsung ViewFinity S7 S37D700EAU`,
    description_es: `Monitor LED de 37" con resolución 4K Ultra HD (3840×2160), ideal para la productividad y el multimedia. El panel VA ofrece colores intensos y un alto contraste, mientras que los altavoces integrados y la conectividad HDMI/DisplayPort garantizan una experiencia de uso completa.`,
    name_de: `Samsung ViewFinity S7 S37D700EAU Monitor`,
    description_de: `37-Zoll-LED-Monitor mit 4K-Ultra-HD-Auflösung (3840×2160), ideal für Produktivität und Multimedia. Das VA-Panel bietet kräftige Farben und hohen Kontrast, während integrierte Lautsprecher und HDMI/DisplayPort-Anschlüsse ein vollständiges Nutzererlebnis bieten.`,
    specs: [['Diagonală', '37"'], ['Tip panou', 'VA'], ['Rezoluție', '4K Ultra HD (3840×2160)'], ['Audio', 'Difuzoare integrate'], ['Conectivitate', 'HDMI, DisplayPort']],
  },
  {
    id: 'monitor-6', cod: 'MK-MON-06', category: 'monitoare', img: 'monitor6', price: 1690, stoc: 10,
    name: `EIZO FlexScan EV2490-WT Full HD LED Alb`,
    description: `Monitor IPS Full HD cu conectivitate USB-C și alimentare de până la 70W, ideal pentru birou și productivitate. Oferă imagini clare, multi-monitor, tehnologii avansate de protecție a ochilor pentru confort pe termen lung.`,
    name_en: `EIZO FlexScan EV2490-WT Full HD LED White Monitor`,
    description_en: `Full HD IPS monitor with USB-C connectivity and up to 70W power delivery, ideal for office and productivity use. Offers clear images, multi-monitor support, and advanced eye-care technologies for long-term comfort.`,
    name_es: `Monitor LED Full HD EIZO FlexScan EV2490-WT Blanco`,
    description_es: `Monitor IPS Full HD con conectividad USB-C y suministro de energía de hasta 70 W, ideal para la oficina y la productividad. Ofrece imágenes nítidas, compatibilidad multi-monitor y tecnologías avanzadas de cuidado ocular para un confort duradero.`,
    name_de: `EIZO FlexScan EV2490-WT Full-HD-LED-Monitor Weiß`,
    description_de: `Full-HD-IPS-Monitor mit USB-C-Anschluss und einer Stromversorgung von bis zu 70 W, ideal für Büro und Produktivität. Bietet klare Bilder, Multi-Monitor-Unterstützung und fortschrittliche Augenschutztechnologien für langfristigen Komfort.`,
    specs: [['Tip panou', 'IPS'], ['Rezoluție', 'Full HD'], ['Conectivitate', 'USB-C'], ['Alimentare prin USB-C', 'Până la 70W'], ['Configurație', 'Multi-monitor'], ['Culoare', 'Alb']],
  },

  /* ---------- PERIFERICE ---------- */
  {
    id: 'periferic-1', cod: 'MK-PER-01', category: 'periferice', img: 'periferic1', price: 759, stoc: 10,
    name: `Tastatură mecanică gaming BlackWidow V4`,
    description: `Tastatură mecanică Razer BlackWidow V4 Pro, echipată cu switch-uri Razer Green pentru răspuns rapid și precis. Dispune de iluminare RGB personalizabilă, design ergonomic și construcție durabilă, fiind ideală pentru gaming și utilizare intensivă.`,
    name_en: `BlackWidow V4 Mechanical Gaming Keyboard`,
    description_en: `Razer BlackWidow V4 Pro mechanical keyboard, equipped with Razer Green switches for fast, precise feedback. Features customizable RGB lighting, an ergonomic design, and durable construction, making it ideal for gaming and heavy use.`,
    name_es: `Teclado mecánico gaming BlackWidow V4`,
    description_es: `Teclado mecánico Razer BlackWidow V4 Pro, equipado con switches Razer Green para una respuesta rápida y precisa. Cuenta con iluminación RGB personalizable, diseño ergonómico y construcción duradera, siendo ideal para juegos y uso intensivo.`,
    name_de: `BlackWidow V4 Mechanische Gaming-Tastatur`,
    description_de: `Mechanische Tastatur Razer BlackWidow V4 Pro, ausgestattet mit Razer-Green-Switches für schnelles, präzises Feedback. Bietet anpassbare RGB-Beleuchtung, ergonomisches Design und robuste Verarbeitung — ideal für Gaming und intensive Nutzung.`,
    specs: [['Tip', 'Tastatură mecanică gaming'], ['Model', 'Razer BlackWidow V4 Pro'], ['Switch-uri', 'Razer Green'], ['Iluminare', 'RGB personalizabilă'], ['Design', 'Ergonomic']],
  },
  {
    id: 'periferic-2', cod: 'MK-PER-02', category: 'periferice', img: 'periferic2', price: 250, stoc: 10,
    name: `Razer Basilisk V3 Pro (RZ01-04620100-R3G1) Mouse`,
    description: `Mouse gaming wireless Razer Basilisk V3 Pro, dotat cu senzor optic de până la 30.000 DPI pentru precizie excepțională. Dispune de 11 butoane programabile, iluminare Razer Chroma RGB și conectivitate wireless ultra-rapidă, oferind confort și performanță de top în orice sesiune de gaming.`,
    name_en: `Razer Basilisk V3 Pro (RZ01-04620100-R3G1) Mouse`,
    description_en: `Razer Basilisk V3 Pro wireless gaming mouse, equipped with an optical sensor of up to 30,000 DPI for exceptional precision. Features 11 programmable buttons, Razer Chroma RGB lighting, and ultra-fast wireless connectivity, delivering comfort and top-tier performance in any gaming session.`,
    name_es: `Ratón Razer Basilisk V3 Pro (RZ01-04620100-R3G1)`,
    description_es: `Ratón gaming inalámbrico Razer Basilisk V3 Pro, equipado con un sensor óptico de hasta 30.000 DPI para una precisión excepcional. Cuenta con 11 botones programables, iluminación Razer Chroma RGB y conectividad inalámbrica ultrarrápida, ofreciendo comodidad y un rendimiento de primer nivel en cualquier sesión de juego.`,
    name_de: `Razer Basilisk V3 Pro (RZ01-04620100-R3G1) Maus`,
    description_de: `Kabellose Gaming-Maus Razer Basilisk V3 Pro mit optischem Sensor mit bis zu 30.000 DPI für außergewöhnliche Präzision. Verfügt über 11 programmierbare Tasten, Razer-Chroma-RGB-Beleuchtung und ultraschnelle kabellose Verbindung für Komfort und Spitzenleistung in jeder Gaming-Session.`,
    specs: [['Tip', 'Mouse gaming wireless'], ['Senzor', 'Optic, până la 30.000 DPI'], ['Butoane', '11 programabile'], ['Iluminare', 'Razer Chroma RGB'], ['Conectivitate', 'Wireless']],
  },
  {
    id: 'periferic-3', cod: 'MK-PER-03', category: 'periferice', img: 'periferic3', price: 602, stoc: 10,
    name: `Brother/HL-L2402DYJ1/Print/Laser/A4/USB HLL2402DYJ1`,
    description: `Imprimantă laser Brother monocromă, ideală pentru birou, cu viteză de imprimare de până la 28 pagini pe minut și rezoluție de 1200×1200 dpi. Dispune de imprimare față-verso automată, tavă de 250 de coli și consum redus de toner pentru eficiență sporită.`,
    name_en: `Brother HL-L2402DYJ1 Print/Laser/A4/USB Printer`,
    description_en: `Brother monochrome laser printer, ideal for the office, with a print speed of up to 28 pages per minute and 1200×1200 dpi resolution. Features automatic double-sided printing, a 250-sheet tray, and low toner consumption for improved efficiency.`,
    name_es: `Impresora Brother HL-L2402DYJ1 Print/Laser/A4/USB`,
    description_es: `Impresora láser monocromo Brother, ideal para la oficina, con una velocidad de impresión de hasta 28 páginas por minuto y una resolución de 1200×1200 ppp. Cuenta con impresión automática a doble cara, bandeja de 250 hojas y bajo consumo de tóner para una mayor eficiencia.`,
    name_de: `Brother HL-L2402DYJ1 Print/Laser/A4/USB Drucker`,
    description_de: `Brother Monochrom-Laserdrucker, ideal für das Büro, mit einer Druckgeschwindigkeit von bis zu 28 Seiten pro Minute und einer Auflösung von 1200×1200 dpi. Verfügt über automatischen Duplexdruck, ein Fach für 250 Blatt und geringen Tonerverbrauch für höhere Effizienz.`,
    specs: [['Tip', 'Imprimantă laser monocromă'], ['Format', 'A4'], ['Viteză de imprimare', 'Până la 28 pagini/minut'], ['Rezoluție', '1200×1200 dpi'], ['Față-verso', 'Automată'], ['Tavă hârtie', '250 de coli'], ['Conectivitate', 'USB']],
  },
  {
    id: 'periferic-4', cod: 'MK-PER-04', category: 'periferice', img: 'periferic4', price: 1377, stoc: 10,
    name: `Scanner documente IRIScan Desk 6`,
    description: `Scanner portabil IRIScan Desk 6 cu cameră de 8 MP și funcție OCR, ideal pentru digitalizarea rapidă a documentelor A4. Scanează în mai puțin de o secundă, oferă conversie în PDF, Word și Excel și include iluminare LED integrată pentru imagini clare și precise.`,
    name_en: `IRIScan Desk 6 Document Scanner`,
    description_en: `IRIScan Desk 6 portable scanner with an 8 MP camera and OCR function, ideal for quickly digitizing A4 documents. Scans in under a second, converts to PDF, Word, and Excel, and includes built-in LED lighting for clear, accurate images.`,
    name_es: `Escáner de documentos IRIScan Desk 6`,
    description_es: `Escáner portátil IRIScan Desk 6 con cámara de 8 MP y función OCR, ideal para digitalizar documentos A4 rápidamente. Escanea en menos de un segundo, permite convertir a PDF, Word y Excel, e incluye iluminación LED integrada para imágenes claras y precisas.`,
    name_de: `IRIScan Desk 6 Dokumentenscanner`,
    description_de: `Tragbarer Scanner IRIScan Desk 6 mit 8-MP-Kamera und OCR-Funktion, ideal für die schnelle Digitalisierung von A4-Dokumenten. Scannt in weniger als einer Sekunde, ermöglicht die Umwandlung in PDF, Word und Excel und verfügt über eine integrierte LED-Beleuchtung für klare, präzise Bilder.`,
    specs: [['Tip', 'Scanner portabil'], ['Cameră', '8 MP'], ['Format documente', 'A4'], ['Funcție OCR', 'Da'], ['Timp de scanare', 'Sub o secundă'], ['Export', 'PDF, Word, Excel'], ['Iluminare', 'LED integrată']],
  },
  {
    id: 'periferic-5', cod: 'MK-PER-05', category: 'periferice', img: 'periferic5', price: 359, oldPrice: 429, stoc: 10,
    name: `Logitech Brio 500 cameră web 4 MP 1920x1080 Pixel USB-C Grafit`,
    description: `Cameră web Logitech Brio 500 cu rezoluție Full HD 1080p, ideală pentru videoconferințe, streaming și cursuri online. Dispune de corecție automată a luminii, microfoane cu reducerea zgomotului și capac de confidențialitate integrat, oferind imagine și sunet de înaltă calitate.`,
    name_en: `Logitech Brio 500 Webcam, 4 MP, 1920x1080, USB-C, Graphite`,
    description_en: `Logitech Brio 500 webcam with Full HD 1080p resolution, ideal for video calls, streaming, and online classes. Features automatic light correction, noise-reducing microphones, and a built-in privacy shutter, delivering high-quality image and sound.`,
    name_es: `Cámara web Logitech Brio 500, 4 MP, 1920x1080, USB-C, Grafito`,
    description_es: `Cámara web Logitech Brio 500 con resolución Full HD 1080p, ideal para videoconferencias, streaming y clases en línea. Cuenta con corrección automática de luz, micrófonos con reducción de ruido y una tapa de privacidad integrada, ofreciendo imagen y sonido de alta calidad.`,
    name_de: `Logitech Brio 500 Webcam, 4 MP, 1920x1080, USB-C, Graphit`,
    description_de: `Webcam Logitech Brio 500 mit Full-HD-1080p-Auflösung, ideal für Videokonferenzen, Streaming und Online-Kurse. Verfügt über automatische Lichtkorrektur, geräuschreduzierende Mikrofone und eine integrierte Objektivabdeckung für hochwertige Bild- und Tonqualität.`,
    specs: [['Rezoluție video', 'Full HD 1080p (1920×1080)'], ['Senzor', '4 MP'], ['Conectare', 'USB-C'], ['Lumină', 'Corecție automată'], ['Microfoane', 'Cu reducerea zgomotului'], ['Confidențialitate', 'Capac integrat'], ['Culoare', 'Grafit']],
  },
  {
    id: 'periferic-6', cod: 'MK-PER-06', category: 'periferice', img: 'periferic6', price: 879, stoc: 10,
    name: `Polk Monitor XT15 (x2) Boxe audio`,
    description: `Boxe de raft Polk Monitor XT15, concepute pentru un sunet clar și echilibrat. Echipate cu tweeter de 1” și woofer de 5,25”, oferă redare detaliată a muzicii și filmelor, cu răspuns în frecvență extins și compatibilitate cu amplificatoare de 30–150 W.`,
    name_en: `Polk Monitor XT15 (x2) Bookshelf Speakers`,
    description_en: `Polk Monitor XT15 bookshelf speakers, designed for clear, balanced sound. Equipped with a 1-inch tweeter and a 5.25-inch woofer, they deliver detailed playback of music and movies, with an extended frequency response and compatibility with 30–150 W amplifiers.`,
    name_es: `Altavoces de estantería Polk Monitor XT15 (x2)`,
    description_es: `Altavoces de estantería Polk Monitor XT15, diseñados para un sonido claro y equilibrado. Equipados con un tweeter de 1" y un woofer de 5,25", ofrecen una reproducción detallada de música y películas, con una respuesta de frecuencia extendida y compatibilidad con amplificadores de 30-150 W.`,
    name_de: `Polk Monitor XT15 (2 Stk.) Regallautsprecher`,
    description_de: `Regallautsprecher Polk Monitor XT15, für einen klaren, ausgewogenen Klang konzipiert. Ausgestattet mit einem 1-Zoll-Hochtöner und einem 5,25-Zoll-Tieftöner bieten sie eine detaillierte Wiedergabe von Musik und Filmen, mit erweitertem Frequenzgang und Kompatibilität mit Verstärkern von 30-150 W.`,
    specs: [['Tip', 'Boxe de raft'], ['Pachet', '2 boxe (x2)'], ['Tweeter', '1"'], ['Woofer', '5,25"'], ['Amplificatoare compatibile', '30–150 W']],
  },

  /* ---------- UNITĂȚI ---------- */
  {
    id: 'unitate-1', cod: 'MK-UNI-01', category: 'unitati', img: 'unitate1', price: 4599, stoc: 10,
    name: `HP ProDesk 2 SFF G1i, Core i5-14400 2.5GHz, 512GB SSD, 8GB RAM`,
    description: `Unitate centrală HP cu procesor Intel Core i5, SSD de 512 GB și sistem de operare Windows 11 Pro, concepută pentru productivitate și utilizare profesională. Oferă pornire rapidă, conectivitate modernă prin HDMI, DisplayPort și USB-C, fiind ideală pentru birou și activități de zi cu zi.`,
    name_en: `HP ProDesk 2 SFF G1i, Core i5-14400 2.5GHz, 512GB SSD, 8GB RAM`,
    description_en: `HP desktop PC with an Intel Core i5 processor, a 512 GB SSD, and Windows 11 Pro, built for productivity and professional use. Offers fast boot times and modern connectivity via HDMI, DisplayPort, and USB-C, making it ideal for the office and everyday tasks.`,
    name_es: `HP ProDesk 2 SFF G1i, Core i5-14400 2.5GHz, SSD 512GB, 8GB RAM`,
    description_es: `Ordenador de sobremesa HP con procesador Intel Core i5, SSD de 512 GB y sistema operativo Windows 11 Pro, diseñado para la productividad y el uso profesional. Ofrece un arranque rápido y conectividad moderna mediante HDMI, DisplayPort y USB-C, siendo ideal para la oficina y las actividades diarias.`,
    name_de: `HP ProDesk 2 SFF G1i, Core i5-14400 2,5GHz, 512GB SSD, 8GB RAM`,
    description_de: `HP-Desktop-PC mit Intel-Core-i5-Prozessor, 512-GB-SSD und Windows 11 Pro, konzipiert für Produktivität und den professionellen Einsatz. Bietet schnelle Startzeiten und moderne Konnektivität über HDMI, DisplayPort und USB-C — ideal für Büro und Alltag.`,
    specs: [['Procesor', 'Intel Core i5-14400 (2.5GHz)'], ['Memorie RAM', '8GB'], ['Stocare', '512GB SSD'], ['Sistem de operare', 'Windows 11 Pro'], ['Format carcasă', 'SFF'], ['Porturi', 'HDMI, DisplayPort, USB-C']],
  },
  {
    id: 'unitate-2', cod: 'MK-UNI-02', category: 'unitati', img: 'unitate2', price: 3445, oldPrice: 3999, stoc: 10,
    name: `Dell Pro Tower Essential QVT1260, Intel Core i5-14400, 16GB, 512GB SSD, Intel UHD 730`,
    description: `Dell Pro Tower Essential QVT1260, Intel Core i5-14400 (4.7GHz), 16GB RAM, 512GB SSD, Intel UHD 730, Windows 11 Pro.`,
    name_en: `Dell Pro Tower Essential QVT1260, Intel Core i5-14400, 16GB, 512GB SSD, Intel UHD 730`,
    description_en: `Dell Pro Tower Essential QVT1260, Intel Core i5-14400 (4.7GHz), 16GB RAM, 512GB SSD, Intel UHD 730, Windows 11 Pro.`,
    name_es: `Dell Pro Tower Essential QVT1260, Intel Core i5-14400, 16GB, 512GB SSD, Intel UHD 730`,
    description_es: `Dell Pro Tower Essential QVT1260, Intel Core i5-14400 (4.7GHz), 16GB RAM, 512GB SSD, Intel UHD 730, Windows 11 Pro.`,
    name_de: `Dell Pro Tower Essential QVT1260, Intel Core i5-14400, 16GB, 512GB SSD, Intel UHD 730`,
    description_de: `Dell Pro Tower Essential QVT1260, Intel Core i5-14400 (4.7GHz), 16GB RAM, 512GB SSD, Intel UHD 730, Windows 11 Pro.`,
    specs: [['Procesor', 'Intel Core i5-14400 (4.7GHz)'], ['Memorie RAM', '16GB'], ['Stocare', '512GB SSD'], ['Placă video', 'Intel UHD 730'], ['Sistem de operare', 'Windows 11 Pro']],
  },
  {
    id: 'unitate-3', cod: 'MK-UNI-03', category: 'unitati', img: 'unitate3', price: 3681, stoc: 10,
    name: `CHS PC Barracuda, Core i5-12400 2.5GHz, 16GB, 512GB SSD, mouse+tastatură, Windows 11 Pro`,
    description: `Sistem desktop echipat cu procesor Intel Core i5-12400, 16 GB RAM și SSD de 512 GB, oferind performanță rapidă pentru activități de birou, studiu și multitasking. Include Windows 11 Pro, tastatură și mouse, fiind o soluție completă și gata de utilizare.`,
    name_en: `CHS PC Barracuda, Core i5-12400 2.5GHz, 16GB, 512GB SSD, Mouse+Keyboard, Windows 11 Pro`,
    description_en: `Desktop system equipped with an Intel Core i5-12400 processor, 16 GB RAM, and a 512 GB SSD, delivering fast performance for office work, studying, and multitasking. Includes Windows 11 Pro, a keyboard, and a mouse, making it a complete, ready-to-use solution.`,
    name_es: `CHS PC Barracuda, Core i5-12400 2.5GHz, 16GB, SSD 512GB, ratón+teclado, Windows 11 Pro`,
    description_es: `Sistema de sobremesa equipado con procesador Intel Core i5-12400, 16 GB de RAM y SSD de 512 GB, que ofrece un rendimiento rápido para tareas de oficina, estudio y multitarea. Incluye Windows 11 Pro, teclado y ratón, siendo una solución completa y lista para usar.`,
    name_de: `CHS PC Barracuda, Core i5-12400 2,5GHz, 16GB, 512GB SSD, Maus+Tastatur, Windows 11 Pro`,
    description_de: `Desktop-System mit Intel-Core-i5-12400-Prozessor, 16 GB RAM und 512-GB-SSD, das eine schnelle Leistung für Büroarbeit, Studium und Multitasking bietet. Enthält Windows 11 Pro, Tastatur und Maus — eine komplette, sofort einsatzbereite Lösung.`,
    specs: [['Procesor', 'Intel Core i5-12400 (2.5GHz)'], ['Memorie RAM', '16GB'], ['Stocare', '512GB SSD'], ['Sistem de operare', 'Windows 11 Pro'], ['Accesorii incluse', 'Tastatură și mouse']],
  },
  {
    id: 'unitate-4', cod: 'MK-UNI-04', category: 'unitati', img: 'unitate4', price: 6677, stoc: 10,
    name: `Komputer HIRO Aurora Intel i5 14400F, RTX 5070 12GB, 32GB RAM, 1TB SSD, WIFI, W11H`,
    description: `Komputer HIRO Aurora Intel i5 14400F, RTX 5070 12GB, 32GB RAM, 1TB SSD, WIFI, Windows 11 Home.`,
    name_en: `Komputer HIRO Aurora Intel i5 14400F, RTX 5070 12GB, 32GB RAM, 1TB SSD, WIFI, W11H`,
    description_en: `Komputer HIRO Aurora Intel i5 14400F, RTX 5070 12GB, 32GB RAM, 1TB SSD, WIFI, Windows 11 Home.`,
    name_es: `Komputer HIRO Aurora Intel i5 14400F, RTX 5070 12GB, 32GB RAM, 1TB SSD, WIFI, W11H`,
    description_es: `Komputer HIRO Aurora Intel i5 14400F, RTX 5070 12GB, 32GB RAM, 1TB SSD, WIFI, Windows 11 Home.`,
    name_de: `Komputer HIRO Aurora Intel i5 14400F, RTX 5070 12GB, 32GB RAM, 1TB SSD, WIFI, W11H`,
    description_de: `Komputer HIRO Aurora Intel i5 14400F, RTX 5070 12GB, 32GB RAM, 1TB SSD, WIFI, Windows 11 Home.`,
    specs: [['Procesor', 'Intel i5 14400F'], ['Placă video', 'RTX 5070 12GB'], ['Memorie RAM', '32GB'], ['Stocare', '1TB SSD'], ['Wireless', 'WiFi'], ['Sistem de operare', 'Windows 11 Home']],
  },
  {
    id: 'unitate-5', cod: 'MK-UNI-05', category: 'unitati', img: 'unitate5', price: 10159, stoc: 10,
    name: `KOMPUTER HIRO Wingman — AMD Ryzen 7 9800X3D, RTX 5080 16GB, 32GB RAM, 2TB SSD`,
    description: `KOMPUTER HIRO Wingman — AMD Ryzen 7 9800X3D, RTX 5080 16GB, 32GB RAM, 2TB SSD, Windows 11 Home.`,
    name_en: `KOMPUTER HIRO Wingman — AMD Ryzen 7 9800X3D, RTX 5080 16GB, 32GB RAM, 2TB SSD`,
    description_en: `KOMPUTER HIRO Wingman — AMD Ryzen 7 9800X3D, RTX 5080 16GB, 32GB RAM, 2TB SSD, Windows 11 Home.`,
    name_es: `KOMPUTER HIRO Wingman — AMD Ryzen 7 9800X3D, RTX 5080 16GB, 32GB RAM, 2TB SSD`,
    description_es: `KOMPUTER HIRO Wingman — AMD Ryzen 7 9800X3D, RTX 5080 16GB, 32GB RAM, 2TB SSD, Windows 11 Home.`,
    name_de: `KOMPUTER HIRO Wingman — AMD Ryzen 7 9800X3D, RTX 5080 16GB, 32GB RAM, 2TB SSD`,
    description_de: `KOMPUTER HIRO Wingman — AMD Ryzen 7 9800X3D, RTX 5080 16GB, 32GB RAM, 2TB SSD, Windows 11 Home.`,
    specs: [['Procesor', 'AMD Ryzen 7 9800X3D'], ['Placă video', 'RTX 5080 16GB'], ['Memorie RAM', '32GB'], ['Stocare', '2TB SSD'], ['Sistem de operare', 'Windows 11 Home']],
  },
  {
    id: 'unitate-6', cod: 'MK-UNI-06', category: 'unitati', img: 'unitate6', price: 3199, stoc: 10,
    name: `Lenovo ThinkCentre Neo 50t 12UD0033RI`,
    description: `Lenovo ThinkCentre Neo 50t 12UD0033RI este un desktop pentru birou și acasă, echipat cu procesor Intel Core i5 la 2500 MHz (socket LGA1700) și 8 GB memorie RAM, oferind performanță stabilă pentru activități zilnice.`,
    name_en: `Lenovo ThinkCentre Neo 50t 12UD0033RI`,
    description_en: `The Lenovo ThinkCentre Neo 50t 12UD0033RI is a desktop for home and office use, equipped with an Intel Core i5 processor at 2500 MHz (LGA1700 socket) and 8 GB of RAM, delivering stable performance for everyday tasks.`,
    name_es: `Lenovo ThinkCentre Neo 50t 12UD0033RI`,
    description_es: `El Lenovo ThinkCentre Neo 50t 12UD0033RI es un ordenador de sobremesa para el hogar y la oficina, equipado con un procesador Intel Core i5 a 2500 MHz (socket LGA1700) y 8 GB de memoria RAM, que ofrece un rendimiento estable para las tareas diarias.`,
    name_de: `Lenovo ThinkCentre Neo 50t 12UD0033RI`,
    description_de: `Der Lenovo ThinkCentre Neo 50t 12UD0033RI ist ein Desktop-PC für Zuhause und Büro, ausgestattet mit einem Intel-Core-i5-Prozessor mit 2500 MHz (Sockel LGA1700) und 8 GB Arbeitsspeicher, der eine stabile Leistung für den Alltag bietet.`,
    specs: [['Model', 'ThinkCentre Neo 50t (12UD0033RI)'], ['Procesor', 'Intel Core i5 (2500 MHz)'], ['Socket', 'LGA1700'], ['Memorie RAM', '8 GB']],
  },

  /* ---------- LAPTOPURI ---------- */
  {
    id: 'laptop-1', cod: 'MK-LAP-01', category: 'laptopuri', img: 'laptop1', price: 2599, stoc: 10,
    name: `MacBook Air 13'' 2020, M1 8 Cores, 8GB, 7-core GPU, 256GB`,
    description: `MacBook Air 13” (2020) este un laptop ușor și portabil, cu procesor Apple M1, 8 GB RAM, SSD de 256 GB și ecran Retina de 13,3”, oferind performanță bună pentru muncă și divertisment.`,
    name_en: `MacBook Air 13'' 2020, M1 8 Cores, 8GB, 7-core GPU, 256GB`,
    description_en: `The MacBook Air 13” (2020) is a light, portable laptop with an Apple M1 processor, 8 GB RAM, a 256 GB SSD, and a 13.3” Retina display, delivering solid performance for work and entertainment.`,
    name_es: `MacBook Air 13'' 2020, M1 8 núcleos, 8GB, GPU 7 núcleos, 256GB`,
    description_es: `El MacBook Air de 13" (2020) es un portátil ligero y portable con procesador Apple M1, 8 GB de RAM, SSD de 256 GB y pantalla Retina de 13,3", que ofrece un buen rendimiento para el trabajo y el entretenimiento.`,
    name_de: `MacBook Air 13'' 2020, M1 8-Core, 8GB, 7-Core-GPU, 256GB`,
    description_de: `Das MacBook Air 13” (2020) ist ein leichtes, tragbares Notebook mit Apple-M1-Prozessor, 8 GB RAM, 256-GB-SSD und einem 13,3-Zoll-Retina-Display, das eine solide Leistung für Arbeit und Unterhaltung bietet.`,
    specs: [['Procesor', 'Apple M1 (8 nuclee)'], ['Placă video', 'GPU cu 7 nuclee'], ['Memorie RAM', '8 GB'], ['Stocare', '256 GB SSD'], ['Ecran', 'Retina 13,3"'], ['An', '2020']],
  },
  {
    id: 'laptop-2', cod: 'MK-LAP-02', category: 'laptopuri', img: 'laptop2', price: 6779, stoc: 10,
    name: `Laptop ASUS ROG Strix Scar 18 inch 2.5K Intel Core Ultra`,
    description: `Laptop ASUS ROG Strix Scar 18 inch 2.5K, Intel Core Ultra 9 275HX, 64GB RAM, 2TB SSD, RTX 5080, Free DOS, Off Black.`,
    name_en: `Laptop ASUS ROG Strix Scar 18 inch 2.5K Intel Core Ultra`,
    description_en: `Laptop ASUS ROG Strix Scar 18 inch 2.5K, Intel Core Ultra 9 275HX, 64GB RAM, 2TB SSD, RTX 5080, Free DOS, Off Black.`,
    name_es: `Laptop ASUS ROG Strix Scar 18 inch 2.5K Intel Core Ultra`,
    description_es: `Laptop ASUS ROG Strix Scar 18 inch 2.5K, Intel Core Ultra 9 275HX, 64GB RAM, 2TB SSD, RTX 5080, Free DOS, Off Black.`,
    name_de: `Laptop ASUS ROG Strix Scar 18 inch 2.5K Intel Core Ultra`,
    description_de: `Laptop ASUS ROG Strix Scar 18 inch 2.5K, Intel Core Ultra 9 275HX, 64GB RAM, 2TB SSD, RTX 5080, Free DOS, Off Black.`,
    specs: [['Ecran', '18" 2.5K'], ['Procesor', 'Intel Core Ultra 9 275HX'], ['Memorie RAM', '64GB'], ['Stocare', '2TB SSD'], ['Placă video', 'RTX 5080'], ['Sistem de operare', 'Free DOS'], ['Culoare', 'Off Black']],
  },
  {
    id: 'laptop-3', cod: 'MK-LAP-03', category: 'laptopuri', img: 'laptop3', price: 3459, oldPrice: 3899, stoc: 10,
    name: `Laptop Lenovo ThinkPad T14 Gen 5 cu procesor Intel`,
    description: `Lenovo ThinkPad T14 Gen 5 este un laptop profesional de 14”, echipat cu procesor Intel Core Ultra 7 155U, 64 GB RAM DDR5 și SSD de 1 TB. Oferă performanță ridicată, funcții AI integrate, ecran WUXGA IPS de calitate, securitate avansată și durabilitate certificată MIL-STD-810H.`,
    name_en: `Lenovo ThinkPad T14 Gen 5 Intel Laptop`,
    description_en: `The Lenovo ThinkPad T14 Gen 5 is a professional 14” laptop equipped with an Intel Core Ultra 7 155U processor, 64 GB DDR5 RAM, and a 1 TB SSD. It offers high performance, built-in AI features, a quality WUXGA IPS display, advanced security, and MIL-STD-810H certified durability.`,
    name_es: `Portátil Lenovo ThinkPad T14 Gen 5 con procesador Intel`,
    description_es: `El Lenovo ThinkPad T14 Gen 5 es un portátil profesional de 14" equipado con un procesador Intel Core Ultra 7 155U, 64 GB de RAM DDR5 y un SSD de 1 TB. Ofrece un alto rendimiento, funciones de IA integradas, una pantalla WUXGA IPS de calidad, seguridad avanzada y una durabilidad certificada según MIL-STD-810H.`,
    name_de: `Lenovo ThinkPad T14 Gen 5 Laptop mit Intel-Prozessor`,
    description_de: `Das Lenovo ThinkPad T14 Gen 5 ist ein professionelles 14-Zoll-Notebook mit Intel-Core-Ultra-7-155U-Prozessor, 64 GB DDR5-RAM und 1-TB-SSD. Es bietet hohe Leistung, integrierte KI-Funktionen, ein hochwertiges WUXGA-IPS-Display, erweiterte Sicherheit und nach MIL-STD-810H zertifizierte Robustheit.`,
    specs: [['Ecran', '14" WUXGA IPS'], ['Procesor', 'Intel Core Ultra 7 155U'], ['Memorie RAM', '64 GB DDR5'], ['Stocare', '1 TB SSD'], ['Funcții AI', 'Integrate'], ['Durabilitate', 'Certificare MIL-STD-810H']],
  },
  {
    id: 'laptop-4', cod: 'MK-LAP-04', category: 'laptopuri', img: 'laptop4', price: 3851, stoc: 10,
    name: `Laptop Acer Aspire Go 15 - AG15-42P-R1ME argintiu`,
    description: `Laptopul de 15,6” este echipat cu procesor AMD Ryzen 5/7, placă video integrată AMD Radeon, până la 16 GB RAM și SSD de până la 1 TB. Oferă ecran Full HD mat, conectivitate modernă și performanță potrivită pentru activități de zi cu zi și productivitate.`,
    name_en: `Acer Aspire Go 15 - AG15-42P-R1ME Silver Laptop`,
    description_en: `This 15.6” laptop is equipped with an AMD Ryzen 5/7 processor, integrated AMD Radeon graphics, up to 16 GB RAM, and up to 1 TB SSD. It offers a matte Full HD display, modern connectivity, and performance suited for everyday tasks and productivity.`,
    name_es: `Portátil Acer Aspire Go 15 - AG15-42P-R1ME plateado`,
    description_es: `Este portátil de 15,6" está equipado con procesador AMD Ryzen 5/7, gráficos integrados AMD Radeon, hasta 16 GB de RAM y hasta 1 TB de SSD. Ofrece una pantalla Full HD mate, conectividad moderna y un rendimiento adecuado para las tareas diarias y la productividad.`,
    name_de: `Acer Aspire Go 15 - AG15-42P-R1ME Silber Laptop`,
    description_de: `Dieses 15,6-Zoll-Notebook ist mit einem AMD-Ryzen-5/7-Prozessor, integrierter AMD-Radeon-Grafik, bis zu 16 GB RAM und bis zu 1 TB SSD ausgestattet. Es bietet ein mattes Full-HD-Display, moderne Konnektivität und eine für Alltag und Produktivität geeignete Leistung.`,
    specs: [['Ecran', '15,6" Full HD mat'], ['Procesor', 'AMD Ryzen 5/7'], ['Placă video', 'AMD Radeon (integrată)'], ['Memorie RAM', 'Până la 16 GB'], ['Stocare', 'SSD de până la 1 TB'], ['Culoare', 'Argintiu']],
  },
  {
    id: 'laptop-5', cod: 'MK-LAP-05', category: 'laptopuri', img: 'laptop5', price: 7585, stoc: 10,
    name: `Apple MacBook Air 15 M4 Z1HF000EV Laptop`,
    description: `Apple MacBook Air 15.3” este un laptop performant și ușor, echipat cu procesor Apple M4, 32 GB RAM DDR5 și SSD de 512 GB. Dispune de ecran IPS de înaltă rezoluție, cameră Full HD, tastatură iluminată și sistem de operare macOS, fiind ideal pentru productivitate și utilizare zilnică.`,
    name_en: `Apple MacBook Air 15 M4 Z1HF000EV Laptop`,
    description_en: `The Apple MacBook Air 15.3” is a powerful, lightweight laptop equipped with an Apple M4 processor, 32 GB DDR5 RAM, and a 512 GB SSD. It features a high-resolution IPS display, a Full HD camera, a backlit keyboard, and macOS, making it ideal for productivity and daily use.`,
    name_es: `Apple MacBook Air 15 M4 Z1HF000EV`,
    description_es: `El Apple MacBook Air de 15,3" es un portátil potente y ligero equipado con procesador Apple M4, 32 GB de RAM DDR5 y SSD de 512 GB. Cuenta con una pantalla IPS de alta resolución, cámara Full HD, teclado retroiluminado y sistema operativo macOS, siendo ideal para la productividad y el uso diario.`,
    name_de: `Apple MacBook Air 15 M4 Z1HF000EV Laptop`,
    description_de: `Das Apple MacBook Air 15,3” ist ein leistungsstarkes, leichtes Notebook mit Apple-M4-Prozessor, 32 GB DDR5-RAM und 512-GB-SSD. Es verfügt über ein hochauflösendes IPS-Display, eine Full-HD-Kamera, eine beleuchtete Tastatur und macOS — ideal für Produktivität und den täglichen Einsatz.`,
    specs: [['Ecran', '15,3" IPS, înaltă rezoluție'], ['Procesor', 'Apple M4'], ['Memorie RAM', '32 GB DDR5'], ['Stocare', '512 GB SSD'], ['Cameră', 'Full HD'], ['Tastatură', 'Iluminată'], ['Sistem de operare', 'macOS']],
  },
  {
    id: 'laptop-6', cod: 'MK-LAP-06', category: 'laptopuri', img: 'laptop6', price: 4559, stoc: 10,
    name: `Laptop 25-26 de 15,6 inci pentru Windows 11, procesor cu 4 nuclee`,
    description: `Laptopul de 15,6” este echipat cu procesor Intel Celeron N5095, 32 GB RAM LPDDR4 și SSD, oferind performanță potrivită pentru activități de birou și studiu. Dispune de ecran Full HD IPS, cititor de amprentă și conectivitate Wi-Fi și Bluetooth.`,
    name_en: `15.6-inch Laptop for Windows 11, Quad-Core Processor`,
    description_en: `This 15.6” laptop is equipped with an Intel Celeron N5095 processor, 32 GB LPDDR4 RAM, and an SSD, offering performance suited for office work and studying. It features a Full HD IPS display, a fingerprint reader, and Wi-Fi and Bluetooth connectivity.`,
    name_es: `Portátil de 15,6 pulgadas para Windows 11, procesador de 4 núcleos`,
    description_es: `Este portátil de 15,6" está equipado con procesador Intel Celeron N5095, 32 GB de RAM LPDDR4 y SSD, ofreciendo un rendimiento adecuado para tareas de oficina y estudio. Cuenta con pantalla Full HD IPS, lector de huellas dactilares y conectividad Wi-Fi y Bluetooth.`,
    name_de: `15,6-Zoll-Notebook für Windows 11, Quad-Core-Prozessor`,
    description_de: `Dieses 15,6-Zoll-Notebook ist mit einem Intel-Celeron-N5095-Prozessor, 32 GB LPDDR4-RAM und einer SSD ausgestattet und bietet eine für Büroarbeit und Studium geeignete Leistung. Es verfügt über ein Full-HD-IPS-Display, einen Fingerabdrucksensor sowie Wi-Fi- und Bluetooth-Konnektivität.`,
    specs: [['Ecran', '15,6" Full HD IPS'], ['Procesor', 'Intel Celeron N5095 (4 nuclee)'], ['Memorie RAM', '32 GB LPDDR4'], ['Stocare', 'SSD'], ['Securitate', 'Cititor de amprentă'], ['Conectivitate', 'Wi-Fi, Bluetooth'], ['Sistem de operare', 'Windows 11']],
  },

  /* ---------- CONSUMABILE ȘI RECHIZITE ---------- */
  {
    id: 'consumabil-1', cod: 'MK-CON-01', category: 'consumabile', img: 'consumabil1', price: 25, stoc: 10,
    name: `Hârtie copiator A4 Niveus Fit 80 g/mp, 500 coli/top`,
    description: `Hârtia copiator Niveus Fit+ A4 este o hârtie de clasă B+, cu gramaj de 80 g/mp și grad ridicat de alb, potrivită pentru imprimare și copiere zilnică. Este recomandată pentru imprimante inkjet și laser, copiatoare și faxuri, oferind imprimări clare, atât alb-negru, cât și color.`,
    name_en: `Niveus Fit A4 Copier Paper, 80 g/m², 500 sheets/ream`,
    description_en: `Niveus Fit+ A4 copier paper is a class B+ paper with an 80 g/m² weight and a high whiteness level, suited for everyday printing and copying. Recommended for inkjet and laser printers, copiers, and fax machines, delivering crisp prints in both black-and-white and color.`,
    name_es: `Papel para copiadora A4 Niveus Fit 80 g/m², 500 hojas/paquete`,
    description_es: `El papel para copiadora Niveus Fit+ A4 es un papel de clase B+ con un gramaje de 80 g/m² y un alto grado de blancura, adecuado para la impresión y copia diaria. Se recomienda para impresoras de inyección de tinta y láser, copiadoras y faxes, ofreciendo impresiones nítidas tanto en blanco y negro como en color.`,
    name_de: `Niveus Fit A4 Kopierpapier, 80 g/m², 500 Blatt/Paket`,
    description_de: `Das Kopierpapier Niveus Fit+ A4 ist ein Papier der Klasse B+ mit einem Gewicht von 80 g/m² und einem hohen Weißgrad, geeignet für den täglichen Druck- und Kopierbedarf. Es wird für Tintenstrahl- und Laserdrucker, Kopierer und Faxgeräte empfohlen und liefert klare Drucke sowohl in Schwarz-Weiß als auch in Farbe.`,
    specs: [['Format', 'A4'], ['Gramaj', '80 g/mp'], ['Cantitate', '500 coli/top'], ['Clasă', 'B+'], ['Compatibilitate', 'Imprimante inkjet și laser, copiatoare, faxuri']],
  },
  {
    id: 'consumabil-2', cod: 'MK-CON-02', category: 'consumabile', img: 'consumabil2', price: 115, stoc: 10,
    name: `Set de pixuri BIC Cristal - 1.0 mm, albastru, 50 buc`,
    description: `Pixul BIC Cristal albastru este un instrument de scris realizat din plastic, potrivit pentru școală și birou. Recomandat pentru copii de peste 6 ani și pentru elevii din clasele V–XII, acesta oferă o scriere clară și confortabilă în utilizarea zilnică.`,
    name_en: `BIC Cristal Pen Set - 1.0mm, Blue, 50 pcs`,
    description_en: `The BIC Cristal blue pen is a plastic writing instrument suited for school and office use. Recommended for children over 6 and for students in grades 5-12, it offers clear, comfortable writing for everyday use.`,
    name_es: `Set de bolígrafos BIC Cristal de 1,0 mm, azul, 50 unidades`,
    description_es: `El bolígrafo BIC Cristal azul es un instrumento de escritura de plástico adecuado para la escuela y la oficina. Recomendado para niños mayores de 6 años y para estudiantes de los cursos V-XII, ofrece una escritura clara y cómoda para el uso diario.`,
    name_de: `BIC Cristal Kugelschreiber-Set, 1,0 mm, Blau, 50 Stück`,
    description_de: `Der blaue BIC-Cristal-Kugelschreiber ist ein Schreibgerät aus Kunststoff, geeignet für Schule und Büro. Empfohlen für Kinder ab 6 Jahren und für Schüler der Klassen 5-12, bietet er ein klares, komfortables Schreiberlebnis im Alltag.`,
    specs: [['Grosime vârf', '1.0 mm'], ['Culoare', 'Albastru'], ['Cantitate', '50 buc'], ['Material', 'Plastic'], ['Vârstă recomandată', 'Peste 6 ani']],
  },
  {
    id: 'consumabil-3', cod: 'MK-CON-03', category: 'consumabile', img: 'consumabil3', price: 18, stoc: 10,
    name: `Creioane grafit KOH-I-NOOR 2B / 5,6 mm, 6 buc`,
    description: `Creioanele grafit KOH-I-NOOR 2B, 5,6 mm sunt ideale pentru scriere, desen și schițe. Setul conține 6 creioane cu mină moale de tip 2B, care oferă linii clare și uniforme, fiind potrivite atât pentru uz școlar, cât și pentru activități artistice.`,
    name_en: `KOH-I-NOOR 2B Graphite Pencils, 5.6mm, 6 pcs`,
    description_en: `KOH-I-NOOR 2B graphite pencils, 5.6 mm, are ideal for writing, drawing, and sketching. The set contains 6 pencils with a soft 2B lead that produce clear, even lines, suitable for both school use and artistic activities.`,
    name_es: `Lápices de grafito KOH-I-NOOR 2B, 5,6 mm, 6 unidades`,
    description_es: `Los lápices de grafito KOH-I-NOOR 2B de 5,6 mm son ideales para escribir, dibujar y esbozar. El set contiene 6 lápices con mina blanda tipo 2B, que ofrecen líneas claras y uniformes, adecuados tanto para uso escolar como para actividades artísticas.`,
    name_de: `KOH-I-NOOR 2B Grafitstifte, 5,6 mm, 6 Stück`,
    description_de: `Die KOH-I-NOOR 2B Grafitstifte mit 5,6 mm eignen sich ideal zum Schreiben, Zeichnen und Skizzieren. Das Set enthält 6 Stifte mit weicher 2B-Mine, die klare, gleichmäßige Linien erzeugen und sich sowohl für den schulischen Gebrauch als auch für künstlerische Tätigkeiten eignen.`,
    specs: [['Duritate', '2B (mină moale)'], ['Diametru', '5,6 mm'], ['Cantitate', '6 buc'], ['Utilizare', 'Scriere, desen, schițe']],
  },
  {
    id: 'consumabil-4', cod: 'MK-CON-04', category: 'consumabile', img: 'consumabil4', price: 35, stoc: 10,
    name: `Set caiete OXFORD Multicolor`,
    description: `Setul de caiete OXFORD Multicolor este potrivit pentru școală, facultate sau birou. Caietele au hârtie de calitate și coperți în culori variate, fiind ideale pentru organizarea notițelor și a activităților zilnice.`,
    name_en: `OXFORD Multicolor Notebook Set`,
    description_en: `The OXFORD Multicolor notebook set is suited for school, university, or office use. The notebooks feature quality paper and covers in a variety of colors, making them ideal for organizing notes and daily tasks.`,
    name_es: `Set de cuadernos OXFORD Multicolor`,
    description_es: `El set de cuadernos OXFORD Multicolor es adecuado para la escuela, la universidad o la oficina. Los cuadernos cuentan con papel de calidad y tapas en varios colores, siendo ideales para organizar apuntes y tareas diarias.`,
    name_de: `OXFORD Multicolor Heft-Set`,
    description_de: `Das OXFORD-Multicolor-Heft-Set eignet sich für Schule, Studium oder Büro. Die Hefte verfügen über hochwertiges Papier und Einbände in verschiedenen Farben und eignen sich ideal zur Organisation von Notizen und täglichen Aufgaben.`,
    specs: [['Brand', 'OXFORD'], ['Tip', 'Set caiete'], ['Coperți', 'Culori variate'], ['Utilizare', 'Școală, facultate, birou']],
  },
  {
    id: 'consumabil-5', cod: 'MK-CON-05', category: 'consumabile', img: 'consumabil5', price: 25, stoc: 10,
    name: `Dosare din plastic A4 cu capsă DONAU`,
    description: `Mapele din plastic A4 cu capsă DONAU sunt ideale pentru păstrarea și organizarea documentelor. Realizate din material PP rezistent, cu grosime de 180 μm, acestea protejează eficient actele și permit închiderea sigură cu ajutorul capsei. Setul conține 5 mape, potrivite pentru școală, birou sau arhivare.`,
    name_en: `DONAU A4 Plastic Snap Folders`,
    description_en: `DONAU A4 plastic snap folders are ideal for storing and organizing documents. Made from durable PP material, 180 μm thick, they effectively protect papers and offer secure closure via a snap fastener. The set contains 5 folders, suitable for school, office, or archiving.`,
    name_es: `Carpetas de plástico A4 con broche DONAU`,
    description_es: `Las carpetas de plástico A4 con broche DONAU son ideales para guardar y organizar documentos. Fabricadas en material PP resistente, con un grosor de 180 μm, protegen eficazmente los papeles y permiten un cierre seguro mediante el broche. El set contiene 5 carpetas, adecuadas para la escuela, la oficina o el archivo.`,
    name_de: `DONAU A4 Kunststoffmappen mit Druckknopf`,
    description_de: `Die DONAU A4-Kunststoffmappen mit Druckknopf eignen sich ideal zum Aufbewahren und Organisieren von Dokumenten. Aus widerstandsfähigem PP-Material mit 180 μm Stärke gefertigt, schützen sie Unterlagen effektiv und ermöglichen einen sicheren Verschluss über den Druckknopf. Das Set enthält 5 Mappen, geeignet für Schule, Büro oder Archivierung.`,
    specs: [['Format', 'A4'], ['Închidere', 'Capsă'], ['Material', 'PP'], ['Grosime', '180 μm'], ['Cantitate', '5 mape']],
  },
  {
    id: 'consumabil-6', cod: 'MK-CON-06', category: 'consumabile', img: 'consumabil6', price: 55, oldPrice: 69, stoc: 10,
    name: `Cartuș Canon CLI-581 XXL CMYK, PGI-580 XXL, 5-pack`,
    description: `Setul de cartușe cu cerneală CLI-581/PGI-580 este compatibil cu imprimantele Canon și conține cartușe în variantă multipack. Acesta oferă imprimări clare și culori de calitate, fiind potrivit atât pentru documente, cât și pentru imagini.`,
    name_en: `Canon CLI-581 XXL CMYK, PGI-580 XXL Ink Cartridge, 5-pack`,
    description_en: `The CLI-581/PGI-580 ink cartridge set is compatible with Canon printers and comes as a multipack. It delivers crisp prints and quality colors, suitable for both documents and images.`,
    name_es: `Cartucho de tinta Canon CLI-581 XXL CMYK, PGI-580 XXL, pack de 5`,
    description_es: `El set de cartuchos de tinta CLI-581/PGI-580 es compatible con impresoras Canon y se presenta en formato multipack. Ofrece impresiones nítidas y colores de calidad, siendo adecuado tanto para documentos como para imágenes.`,
    name_de: `Canon CLI-581 XXL CMYK, PGI-580 XXL Tintenpatrone, 5er-Pack`,
    description_de: `Das Tintenpatronen-Set CLI-581/PGI-580 ist kompatibel mit Canon-Druckern und wird als Multipack angeboten. Es liefert klare Drucke und hochwertige Farben, geeignet sowohl für Dokumente als auch für Bilder.`,
    specs: [['Model', 'CLI-581 XXL CMYK, PGI-580 XXL'], ['Pachet', '5-pack (multipack)'], ['Compatibilitate', 'Imprimante Canon'], ['Tip', 'Cartușe cu cerneală']],
  },
];

/* Produsele afișate pe pagina principală */
const FEATURED_IDS = ['laptop-2', 'laptop-5', 'monitor-4', 'unitate-5', 'periferic-2', 'monitor-6'];
const DEAL_IDS = ['monitor-2', 'periferic-5', 'unitate-2', 'laptop-3', 'consumabil-6'];

/* =====================================================================
   3. UTILITARE
   ===================================================================== */
const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

const productById = (id) => PRODUCTS.find((p) => p.id === id);
const categoryById = (id) => CATEGORIES.find((c) => c.id === id);
const productsInCategory = (catId) => PRODUCTS.filter((p) => p.category === catId);

/* Calea către o imagine din folderul de imagini */
const imgPath = (file) => CONFIG.imageFolder + file;

/* Cele 4 poze ale unui produs: monitor1(1).png ... monitor1(4).png */
const productImages = (p) => [1, 2, 3, 4].map((n) => imgPath(`${p.img}(${n}).png`));

/* Preț în format românesc: 699 lei, 4599 lei, 10.159 lei (ca în catalog) */
function formatPrice(value) {
  const rounded = Math.round(value);
  const str = String(rounded);
  const grouped = rounded >= 10000 ? str.replace(/\B(?=(\d{3})+(?!\d))/g, '.') : str;
  return `${grouped} lei`;
}

/* La fel ca formatPrice, dar păstrează banii când există: 413,10 lei */
function formatMoney(value) {
  const bani = Math.round(value * 100);
  if (bani % 100 === 0) return formatPrice(bani / 100);
  const intreg = formatPrice(Math.floor(Math.abs(bani) / 100)).replace(' lei', '');
  return `${bani < 0 ? '-' : ''}${intreg},${String(Math.abs(bani) % 100).padStart(2, '0')} lei`;
}

const discountPercent = (p) => (p.oldPrice ? Math.round(((p.oldPrice - p.price) / p.oldPrice) * 100) : 0);

/* Escapare pentru textele puse în HTML generat din JS */
function escapeHTML(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/* Normalizare text pentru căutare: fără diacritice (ă â î ș ț, inclusiv ş ţ cu sedilă),
   litere mici, ghilimele/semne unificate, spații comprimate */
function normalizeText(str) {
  return String(str)
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[”“„″"'’`]/g, '"')
    .replace(/×/g, 'x')
    .replace(/(\d),(\d)/g, '$1.$2')
    .replace(/\s+/g, ' ')
    .trim();
}

/* Scurtează un text la o limită, fără să taie cuvinte */
function truncate(str, max = 110) {
  if (str.length <= max) return str;
  const cut = str.slice(0, max);
  return cut.slice(0, cut.lastIndexOf(' ')).replace(/[,.;:–—-]+$/, '') + '…';
}

/* Imagine lipsă → înlocuită cu un placeholder discret (până adaugi pozele) */
const IMG_PLACEHOLDER =
  'data:image/svg+xml;charset=utf-8,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 320"><rect width="400" height="320" fill="#f1f4f9"/>' +
      '<g fill="none" stroke="#b6c2d4" stroke-width="8" stroke-linecap="round" stroke-linejoin="round">' +
      '<rect x="130" y="95" width="140" height="110" rx="14"/><circle cx="170" cy="135" r="12"/><path d="m140 195 45-45 30 30 20-20 25 25"/></g>' +
      '<text x="200" y="245" font-family="system-ui,sans-serif" font-size="18" fill="#8a97ab" text-anchor="middle">Imagine indisponibilă</text></svg>'
  );

function imgFallback(img) {
  img.onerror = null;
  img.src = IMG_PLACEHOLDER;
  img.classList.add('is-placeholder');
}

/* Pozele echipei: dacă fișierul .png nu există, mai încercăm o dată cu .jpg
   (și invers), ca să nu conteze în ce format ai salvat poza. */
function photoFallback(img) {
  const src = img.getAttribute('src') || '';
  if (!img.dataset.altExt) {
    img.dataset.altExt = '1';
    if (src.endsWith('.png')) {
      img.src = src.replace(/\.png$/, '.jpg');
      return;
    }
    if (src.endsWith('.jpg')) {
      img.src = src.replace(/\.jpg$/, '.png');
      return;
    }
  }
  imgFallback(img);
}

/* Poză de știre lipsă → zona de imagine devine un antet decorativ, în culorile firmei,
   cu sigla MKTech (încercăm întâi și varianta .jpg a fișierului) */
function newsImageFallback(img) {
  const src = img.getAttribute('src') || '';
  if (!img.dataset.altExt && src.endsWith('.png')) {
    img.dataset.altExt = '1';
    img.src = src.replace(/\.png$/, '.jpg');
    return;
  }
  const media = img.closest('.news-card__media');
  if (media) {
    media.classList.add('news-card__media--brand');
    media.setAttribute('aria-hidden', 'true');
    media.innerHTML = '<span class="news-card__brand"><b>MK</b><span>TECH</span></span>';
  } else {
    img.remove();
  }
}

/* Banner lipsă → rămâne vizibil fundalul de rezervă */
function bannerFallback(img) {
  img.classList.add('is-missing');
}

/* Logo lipsă → logo text (MK + TECH) */
function logoFallback(img) {
  const wrap = img.closest('.brand-logo');
  if (wrap) wrap.classList.add('brand-logo--text');
  img.remove();
}

/* localStorage protejat (poate fi blocat în modul privat) */
const storage = {
  get(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw === null ? fallback : JSON.parse(raw);
    } catch (e) {
      return fallback;
    }
  },
  set(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (e) {
      /* stocare indisponibilă — site-ul continuă să funcționeze în sesiunea curentă */
    }
  },
  remove(key) {
    try {
      localStorage.removeItem(key);
    } catch (e) {}
  },
};

const STORAGE_KEYS = {
  cart: 'mktech_cart',
  favorites: 'mktech_favorites',
  users: 'mktech_users',
  session: 'mktech_session',
  lang: 'mktech_lang',
};

/* Iconițe SVG inline (fără librării externe) */
const ICON_PATHS = {
  search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
  heart: '<path d="M12 20.5s-7.5-4.6-9.3-9.4C1.4 7.6 3.6 4 7.2 4c2 0 3.6 1.1 4.8 2.8C13.2 5.1 14.8 4 16.8 4c3.6 0 5.8 3.6 4.5 7.1-1.8 4.8-9.3 9.4-9.3 9.4Z"/>',
  cart: '<circle cx="9" cy="20" r="1.5"/><circle cx="18" cy="20" r="1.5"/><path d="M2.5 3h2.6l2.4 12.2a1.5 1.5 0 0 0 1.5 1.2h8.8a1.5 1.5 0 0 0 1.5-1.1L21 7.5H6.1"/>',
  menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
  close: '<path d="M6 6l12 12M18 6 6 18"/>',
  chevronDown: '<path d="m6 9 6 6 6-6"/>',
  chevronLeft: '<path d="m15 18-6-6 6-6"/>',
  chevronRight: '<path d="m9 18 6-6-6-6"/>',
  arrowRight: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  minus: '<path d="M5 12h14"/>',
  trash: '<path d="M4 7h16M10 11v6M14 11v6M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12M9 7V4h6v3"/>',
  check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
  truck: '<path d="M3 6h11v10H3zM14 10h4l3 3v3h-7"/><circle cx="7" cy="18" r="2"/><circle cx="17.5" cy="18" r="2"/>',
  shield: '<path d="M12 3 4.5 6v5.5c0 4.6 3.2 8.3 7.5 9.5 4.3-1.2 7.5-4.9 7.5-9.5V6L12 3Z"/><path d="m9 12 2 2 4-4"/>',
  lock: '<rect x="4.5" y="10.5" width="15" height="10" rx="2"/><path d="M8 10.5V7a4 4 0 0 1 8 0v3.5"/>',
  headset: '<path d="M4 14v-2a8 8 0 0 1 16 0v2"/><rect x="2.5" y="13" width="4" height="6" rx="1.5"/><rect x="17.5" y="13" width="4" height="6" rx="1.5"/><path d="M20 19a3 3 0 0 1-3 3h-3"/>',
  monitor: '<rect x="2.5" y="4" width="19" height="12.5" rx="1.5"/><path d="M8 21h8M12 16.5V21"/>',
  mouse: '<rect x="6" y="2.5" width="12" height="19" rx="6"/><path d="M12 6.5v4"/>',
  cpu: '<rect x="6" y="2.5" width="12" height="19" rx="1.5"/><path d="M9.5 6.5h5M9.5 10h5"/><circle cx="12" cy="16.5" r="1.2"/>',
  laptop: '<rect x="4.5" y="4.5" width="15" height="10.5" rx="1.2"/><path d="M2 19h20"/>',
  pen: '<path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7.5 18.5 3 20l1.5-4.5 12-12Z"/>',
  mapPin: '<path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21Z"/><circle cx="12" cy="9.5" r="2.5"/>',
  phone: '<path d="M5 3.5h3.5l1.7 4.3-2.2 1.4a11 11 0 0 0 6.8 6.8l1.4-2.2 4.3 1.7V19a1.9 1.9 0 0 1-2 2A16.6 16.6 0 0 1 3 5.5a1.9 1.9 0 0 1 2-2Z"/>',
  mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3.5 6.5 8.5 6.5 8.5-6.5"/>',
  printer: '<path d="M7 9V3.5h10V9M7 18H5.5A1.5 1.5 0 0 1 4 16.5V11a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v5.5a1.5 1.5 0 0 1-1.5 1.5H17"/><rect x="7" y="14" width="10" height="6.5" rx="1"/>',
  calendar: '<rect x="3.5" y="5" width="17" height="15" rx="2"/><path d="M3.5 9.5h17M8 3.5V7M16 3.5V7"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  eye: '<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>',
  eyeOff: '<path d="M3 3l18 18M10.6 5.1A10.6 10.6 0 0 1 12 5c6.4 0 10 7 10 7a17.6 17.6 0 0 1-3.2 4.2M6.6 6.6C3.8 8.4 2 12 2 12s3.6 7 10 7a9.7 9.7 0 0 0 5.4-1.6"/><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2"/>',
  logout: '<path d="M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3M10 17l-5-5 5-5M5 12h11"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/>',
  bag: '<path d="M5 8h14l-1 12.5H6L5 8Z"/><path d="M9 8V6.5a3 3 0 0 1 6 0V8"/>',
  sparkle: '<path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M6 18l2.5-2.5M15.5 8.5 18 6"/>',
  target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.2"/>',
  users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><path d="M16 4.7a3.5 3.5 0 0 1 0 6.6M18.5 14a6.5 6.5 0 0 1 3 6"/>',
  gift: '<rect x="3.5" y="10.5" width="17" height="10" rx="1.5"/><path d="M2.5 7h19v3.5h-19zM12 7v13.5"/><path d="M12 7C10.6 3.4 6.5 3.2 6.5 5.4S10.4 7 12 7Zm0 0c1.4-3.6 5.5-3.8 5.5-1.6S13.6 7 12 7Z"/>',
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3.5 9h17M3.5 15h17M12 3a15 15 0 0 1 0 18M12 3a15 15 0 0 0 0 18"/>',
  news: '<path d="M4 5h11v14H4zM15 9h4a1 1 0 0 1 1 1v7.5a1.5 1.5 0 0 1-3 0V9"/><path d="M7 9h5M7 12.5h5M7 16h3"/>',
  chat: '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3h11A2.5 2.5 0 0 1 20 5.5v8a2.5 2.5 0 0 1-2.5 2.5H10l-4.5 4v-4h0A2.5 2.5 0 0 1 4 13.5v-8Z"/><path d="M8.5 9.5h.01M12 9.5h.01M15.5 9.5h.01"/>',
  send: '<path d="M21 3 10.5 13.5M21 3l-6.5 18-4-7.5L3 9.5 21 3Z"/>',
  filter: '<path d="M4 5h16l-6 7.5V19l-4 1.5v-8L4 5Z"/>',
  tag: '<path d="M3 12.2V4a1 1 0 0 1 1-1h8.2a1 1 0 0 1 .7.3l8 8a1 1 0 0 1 0 1.4l-8.2 8.2a1 1 0 0 1-1.4 0l-8-8a1 1 0 0 1-.3-.7Z"/><circle cx="7.5" cy="7.5" r="1.5"/>',
};

/* Logo-urile rețelelor sociale (pline, nu conturate) */
const BRAND_ICONS = {
  instagram: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor"><path d="M12 2.2c3.2 0 3.6 0 4.8.1 3.3.1 4.8 1.7 4.9 4.9.1 1.3.1 1.6.1 4.8s0 3.6-.1 4.8c-.1 3.2-1.7 4.8-4.9 4.9-1.3.1-1.6.1-4.8.1s-3.6 0-4.8-.1c-3.3-.1-4.8-1.7-4.9-4.9C2.2 15.6 2.2 15.2 2.2 12s0-3.6.1-4.8C2.4 3.9 3.9 2.4 7.2 2.3 8.4 2.2 8.8 2.2 12 2.2Zm0 4.6a5.2 5.2 0 1 0 0 10.4 5.2 5.2 0 0 0 0-10.4Zm0 8.6a3.4 3.4 0 1 1 0-6.8 3.4 3.4 0 0 1 0 6.8Zm5.4-9.9a1.2 1.2 0 1 0 0 2.4 1.2 1.2 0 0 0 0-2.4Z"/></svg>',
  tiktok: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor"><path d="M16.6 2h-3.4v13.4a2.9 2.9 0 1 1-2.9-2.9c.3 0 .6 0 .9.1V9.2a6.3 6.3 0 1 0 5.4 6.2V8.6a8 8 0 0 0 4.6 1.5V6.7A4.6 4.6 0 0 1 16.6 2Z"/></svg>',
  facebook: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor"><path d="M13.5 21.9v-7.6h2.6l.4-3h-3V9.4c0-.9.3-1.5 1.5-1.5h1.6V5.2c-.3 0-1.2-.1-2.3-.1-2.3 0-3.9 1.4-3.9 4v2.2H7.8v3h2.6v7.6C5.6 21.2 2 17 2 12 2 6.5 6.5 2 12 2s10 4.5 10 10c0 5-3.6 9.2-8.5 9.9Z"/></svg>',
};

function icon(name, cls = '') {
  return `<svg class="icon ${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON_PATHS[name] || ''}</svg>`;
}

/* Înlocuiește <span data-icon="phone"></span> din HTML cu iconița SVG
   și <span data-logo></span> cu logo-ul MKTech */
function hydrateIcons(root = document) {
  $$('[data-icon]', root).forEach((el) => (el.outerHTML = icon(el.dataset.icon)));
  $$('[data-logo]', root).forEach((el) => (el.outerHTML = logoMarkup()));
  $$('[data-firma]', root).forEach((el) => (el.outerHTML = firmaMarkup('company-id--light')));
}

/* =====================================================================
   4. COȘ, FAVORITE, CONT
   ===================================================================== */

/* ---------- Coș: [{ id, qty }] în localStorage ---------- */
const Cart = {
  items() {
    const raw = storage.get(STORAGE_KEYS.cart, []);
    return Array.isArray(raw) ? raw.filter((it) => productById(it.id) && it.qty > 0) : [];
  },
  save(items) {
    storage.set(STORAGE_KEYS.cart, items);
    document.dispatchEvent(new CustomEvent('cart:change'));
  },
  count() {
    return this.items().reduce((sum, it) => sum + it.qty, 0);
  },
  add(id, qty = 1) {
    const items = this.items();
    const line = items.find((it) => it.id === id);
    if (line) line.qty = Math.min(CONFIG.maxQty, line.qty + qty);
    else items.push({ id, qty: Math.min(CONFIG.maxQty, qty) });
    this.save(items);
  },
  setQty(id, qty) {
    const items = this.items();
    const line = items.find((it) => it.id === id);
    if (!line) return;
    line.qty = Math.max(1, Math.min(CONFIG.maxQty, qty));
    this.save(items);
  },
  remove(id) {
    this.save(this.items().filter((it) => it.id !== id));
  },
  clear() {
    this.save([]);
  },
  totals() {
    return this.items().reduce(
      (acc, it) => {
        const p = productById(it.id);
        acc.total += p.price * it.qty;
        acc.savings += p.oldPrice ? (p.oldPrice - p.price) * it.qty : 0;
        acc.count += it.qty;
        return acc;
      },
      { total: 0, savings: 0, count: 0 }
    );
  },
};

/* ---------- Favorite: [id, id, ...] în localStorage ---------- */
const Favorites = {
  ids() {
    const raw = storage.get(STORAGE_KEYS.favorites, []);
    return Array.isArray(raw) ? raw.filter((id) => productById(id)) : [];
  },
  has(id) {
    return this.ids().includes(id);
  },
  toggle(id) {
    const ids = this.ids();
    const exists = ids.includes(id);
    const next = exists ? ids.filter((x) => x !== id) : [...ids, id];
    storage.set(STORAGE_KEYS.favorites, next);
    document.dispatchEvent(new CustomEvent('favorites:change'));
    return !exists;
  },
  remove(id) {
    storage.set(STORAGE_KEYS.favorites, this.ids().filter((x) => x !== id));
    document.dispatchEvent(new CustomEvent('favorites:change'));
  },
};

/* ---------- Cont utilizator (DOAR local, în browser) ----------
   ⚠️ ATENȚIE — CONT DEMONSTRATIV, NU SIGUR:
   - Site-ul e static (fără server), deci conturile sunt salvate în localStorage,
     NECRIPTAT (inclusiv parola), doar în browserul în care au fost create.
   - Oricine are acces la acel browser poate vedea datele (DevTools → Application → Local Storage).
   - Contul NU există pe alt dispozitiv/browser și dispare dacă se șterg datele site-ului.
   - Nu folosi niciodată o parolă reală pe care o ai și în alte conturi.
   Pentru conturi reale ai nevoie de un serviciu extern de autentificare
   (ex. Firebase Authentication sau Supabase Auth) — vezi explicația din răspuns / README. */
const Auth = {
  users() {
    const raw = storage.get(STORAGE_KEYS.users, []);
    return Array.isArray(raw) ? raw : [];
  },
  current() {
    const session = storage.get(STORAGE_KEYS.session, null);
    if (!session || !session.email) return null;
    return this.users().find((u) => u.email === session.email) || null;
  },
  register({ name, email, password }) {
    const users = this.users();
    const normalizedEmail = email.trim().toLowerCase();
    if (users.some((u) => u.email === normalizedEmail)) {
      return { ok: false, field: 'email', message: 'Există deja un cont cu acest email.' };
    }
    const user = { name: name.trim(), email: normalizedEmail, password, createdAt: new Date().toISOString() };
    storage.set(STORAGE_KEYS.users, [...users, user]);
    storage.set(STORAGE_KEYS.session, { email: normalizedEmail });
    document.dispatchEvent(new CustomEvent('auth:change'));
    return { ok: true, user };
  },
  login(email, password) {
    const user = this.users().find((u) => u.email === email.trim().toLowerCase());
    if (!user) return { ok: false, field: 'email', message: 'Nu există niciun cont cu acest email.' };
    if (user.password !== password) return { ok: false, field: 'password', message: 'Parola este incorectă.' };
    storage.set(STORAGE_KEYS.session, { email: user.email });
    document.dispatchEvent(new CustomEvent('auth:change'));
    return { ok: true, user };
  },
  logout() {
    storage.remove(STORAGE_KEYS.session);
    document.dispatchEvent(new CustomEvent('auth:change'));
  },
};

/* =====================================================================
   5. HEADER, NAVIGARE, FOOTER (injectate pe toate paginile)
   Fiecare pagină are <div id="site-header"></div> și <div id="site-footer"></div>;
   le completăm de aici ca să modifici meniul/footer-ul într-un singur loc.
   ===================================================================== */
function logoMarkup(extraClass = '') {
  /* --logo-url = aceeași imagine, folosită drept „mască” pentru animația de luciu (vezi style.css) */
  return `<span class="brand-logo ${extraClass}" style="--logo-url: url('${imgPath('logo.png')}')"><img src="${imgPath(
    'logo.png'
  )}" alt="MKTech" width="500" height="500" onerror="logoFallback(this)"><span class="brand-logo__shine" aria-hidden="true"></span><span class="brand-logo__text" aria-hidden="true"><b>M</b><i>K</i><small>TECH</small></span></span>`;
}

/* Comutatorul de limbă din colțul dreapta al barei de navigare */
function langSwitchMarkup() {
  const current = LANGS.find((l) => l.code === CURRENT_LANG) || LANGS[0];
  return `
  <div class="lang-switch" data-lang-switch>
    <button class="lang-switch__toggle" type="button" aria-expanded="false" aria-haspopup="true" aria-label="Schimbă limba site-ului">
      ${icon('globe')}<span class="lang-switch__code">${current.short}</span>${icon('chevronDown', 'lang-switch__chevron')}
    </button>
    <ul class="lang-switch__menu" hidden>
      ${LANGS.map(
        (l) => `<li><button class="lang-switch__option${l.code === CURRENT_LANG ? ' is-active' : ''}" type="button" data-lang="${l.code}"
          ${l.code === CURRENT_LANG ? 'aria-current="true"' : ''}><span class="lang-switch__short">${l.short}</span><span>${l.label}</span>${
          l.code === CURRENT_LANG ? icon('check', 'lang-switch__check') : ''
        }</button></li>`
      ).join('')}
    </ul>
  </div>`;
}

function headerMarkup() {
  const page = document.body.dataset.page || '';
  const isActive = (name) => (page === name ? ' is-active' : '');
  const categoryLinks = CATEGORIES.map(
    (c) => `<li><a href="produse.html#${c.id}">${icon(c.icon)}<span>${categoryName(c)}<small>${productsInCategory(c.id).length} produse</small></span></a></li>`
  ).join('');

  return `
  <a class="skip-link" href="#main">Sari la conținut</a>
  <header class="site-header">
    <div class="container header-inner">
      <a class="brand" href="index.html" aria-label="MKTech — pagina principală">
        ${logoMarkup()}
        <span class="brand-motto">Soluții smart pentru birou!</span>
      </a>

      <div class="search" data-search>
        <form class="search-form" action="produse.html" method="get" role="search" autocomplete="off">
          <label class="visually-hidden" for="site-search">Caută produse</label>
          ${icon('search', 'search-form__icon')}
          <input id="site-search" class="search-form__input" name="q" type="search" placeholder="Caută monitoare, laptopuri…"
            role="combobox" aria-autocomplete="list" aria-expanded="false" aria-controls="search-results" enterkeyhint="search">
          <button class="search-form__clear" type="button" aria-label="Șterge căutarea" hidden>${icon('close')}</button>
        </form>
        <div class="search-results" id="search-results" hidden></div>
      </div>

      <nav class="header-actions" aria-label="Cont, favorite și coș">
        <a class="header-promo" href="joc.html" title="Joacă și câștigă">
          ${icon('gift')}<span>Câștigă cupoane</span>
        </a>
        <a class="header-action${isActive('cont')}" href="cont.html">
          <span class="header-action__icon">${icon('user')}</span>
          <span class="header-action__label" data-account-label>Cont</span>
        </a>
        <a class="header-action${isActive('favorite')}" href="favorite.html">
          <span class="header-action__icon">${icon('heart')}<span class="count-badge count-badge--accent" data-fav-count hidden>0</span></span>
          <span class="header-action__label">Favorite</span>
        </a>
        <a class="header-action${isActive('cos')}" href="cos.html">
          <span class="header-action__icon">${icon('cart')}<span class="count-badge" data-cart-count hidden>0</span></span>
          <span class="header-action__label">Coș</span>
        </a>
      </nav>
    </div>
  </header>

  <nav class="main-nav" aria-label="Navigare principală">
    <div class="container main-nav__inner">
      <button class="nav-toggle" type="button" aria-expanded="false" aria-controls="nav-menu">
        <span class="nav-toggle__open">${icon('menu')}</span><span class="nav-toggle__close">${icon('close')}</span>
        <span>Meniu</span>
      </button>

      <ul class="nav-menu" id="nav-menu">
        <li class="nav-item"><a class="nav-link${isActive('acasa')}" href="index.html">Acasă</a></li>
        <li class="nav-item nav-item--dropdown">
          <button class="nav-link nav-dropdown-toggle${isActive('produse')}${isActive('produs')}" type="button" aria-expanded="false" aria-controls="nav-dropdown-produse">
            Produse ${icon('chevronDown', 'nav-link__chevron')}
          </button>
          <div class="nav-dropdown" id="nav-dropdown-produse">
            <ul class="nav-dropdown__list">${categoryLinks}
              <li><a href="reduceri.html">${icon('tag')}<span>Reduceri<small>${PRODUCTS.filter((p) => p.oldPrice).length} produse</small></span></a></li>
            </ul>
            <a class="nav-dropdown__all" href="produse.html">Vezi toate produsele ${icon('arrowRight')}</a>
          </div>
        </li>
        <li class="nav-item nav-item--dropdown">
          <a class="nav-link nav-dropdown-toggle${isActive('despre')}${isActive('organigrama')}${isActive('galerie')}" href="despre.html"
            aria-expanded="false" aria-controls="nav-dropdown-despre">
            Despre noi ${icon('chevronDown', 'nav-link__chevron')}
          </a>
          <div class="nav-dropdown nav-dropdown--simple" id="nav-dropdown-despre">
            <ul class="nav-dropdown__list">
              <li><a href="despre.html">${icon('info')}<span>Despre noi<small>Povestea și valorile firmei</small></span></a></li>
              <li><a href="organigrama.html">${icon('users')}<span>Organigramă<small>Echipa și structura firmei</small></span></a></li>
              <li><a href="galerie.html">${icon('sparkle')}<span>Galerie foto<small>Poze de la evenimente</small></span></a></li>
            </ul>
          </div>
        </li>
        <li class="nav-item"><a class="nav-link${isActive('noutati')}" href="noutati.html">Forum de noutăți</a></li>
        <li class="nav-item"><a class="nav-link${isActive('contact')}" href="contact.html">Contact</a></li>
      </ul>

      ${langSwitchMarkup()}

      <a class="main-nav__cart" href="cos.html" aria-label="Coșul de cumpărături">
        ${icon('cart')}<span class="count-badge count-badge--light" data-cart-count hidden>0</span>
      </a>
    </div>
  </nav>`;
}

/* Blocul cu datele de identificare ale firmei (din DATE_FIRMA).
   Apare în footer și pe contact.html (acolo cu varianta deschisă la culoare). */
function firmaMarkup(extraClass = '') {
  const f = DATE_FIRMA;
  return `
  <div class="company-id ${extraClass}">
    <p><strong>${escapeHTML(f.denumire)}</strong> — <span>${escapeHTML(f.statut)}</span></p>
    <p><span>Nr. Reg. Com.:</span> ${escapeHTML(f.regCom)}</p>
    <p><span>Cod CAEN:</span> ${escapeHTML(f.caen)} — <span>${escapeHTML(f.caenDescriere)}</span></p>
    ${f.cui ? `<p><span>CUI:</span> ${escapeHTML(f.cui)}</p>` : ''}
    <p><span>Persoană de contact:</span> ${escapeHTML(f.persoanaContact)}</p>
    <p>${escapeHTML(f.adresa)} · ${escapeHTML(f.telefon)} · ${escapeHTML(f.email)}</p>
  </div>`;
}

function footerMarkup() {
  const year = new Date().getFullYear();
  /* doar rețelele cu link real (care începe cu https://); restul nu apar deloc */
  const socialLabels = { instagram: 'Instagram', tiktok: 'TikTok', facebook: 'Facebook' };
  const socialLinks = Object.keys(socialLabels).filter((key) => /^https:\/\/\S+$/.test(String((CONFIG.social || {})[key] || '').trim()));
  const socialItem = (key) =>
    `<li><a class="social-link" href="${escapeHTML(CONFIG.social[key].trim())}" target="_blank" rel="noopener" aria-label="MKTech pe ${socialLabels[key]}">${BRAND_ICONS[key]}</a></li>`;

  return `
  <footer class="site-footer">
    ${newsletterMarkup()}
    <div class="container footer-grid footer-grid--5">
      <div class="footer-brand">
        <a class="footer-brand__logo" href="index.html" aria-label="MKTech — pagina principală">${logoMarkup('brand-logo--footer')}</a>
        <p class="footer-brand__name">MKTech</p>
        <p class="footer-brand__text">Echipamente IT și de birou: monitoare, periferice, unități PC, laptopuri, consumabile și rechizite.</p>
        ${firmaMarkup()}
        ${socialLinks.length ? `<ul class="social-list">${socialLinks.map(socialItem).join('')}</ul>` : ''}
      </div>

      <div class="footer-col">
        <h2 class="footer-col__title">Categorii</h2>
        <ul>${CATEGORIES.map((c) => `<li><a href="produse.html#${c.id}">${categoryName(c)}</a></li>`).join('')}
          <li><a href="reduceri.html">Reduceri</a></li>
        </ul>
      </div>

      <div class="footer-col">
        <h2 class="footer-col__title">Companie</h2>
        <ul>
          <li><a href="index.html">Acasă</a></li>
          <li><a href="produse.html">Toate produsele</a></li>
          <li><a href="despre.html">Despre noi</a></li>
          <li><a href="contact.html">Contact</a></li>
          <li><a href="noutati.html">Forum de noutăți</a></li>
          <li><a href="lista-preturi.html">Listă de prețuri</a></li>
          <li><a href="organigrama.html">Organigramă</a></li>
          <li><a href="galerie.html">Galerie foto</a></li>
          <li><a href="joc.html">Joacă și câștigă</a></li>
          <li><a href="ghid-site.html">Ghid site</a></li>
        </ul>
      </div>

      <div class="footer-col">
        <h2 class="footer-col__title">Contul meu</h2>
        <ul>
          <li><a href="cont.html">Autentificare / cont</a></li>
          <li><a href="favorite.html">Produse favorite</a></li>
          <li><a href="cos.html">Coșul de cumpărături</a></li>
        </ul>
      </div>

      <div class="footer-col">
        <h2 class="footer-col__title">Informații</h2>
        <ul>
          <li><a href="termeni.html">Termeni și condiții</a></li>
          <li><a href="retur.html">Livrare și retur</a></li>
          <li><a href="confidentialitate.html">Confidențialitate (GDPR)</a></li>
          <li><a href="faq.html">Întrebări frecvente</a></li>
        </ul>
      </div>
    </div>

    <div class="footer-bottom">
      <div class="container footer-bottom__inner">
        <p>Proiect firmă de exercițiu — MKTech © ${year}</p>
        <p class="footer-bottom__updated">Ultima actualizare: ${escapeHTML(ULTIMA_ACTUALIZARE)}</p>
        <p class="footer-bottom__note">${icon('info')} Proiect educațional — firmă de exercițiu înregistrată în rețeaua ROCT. Comenzile sunt înregistrate și confirmate pe email.</p>
      </div>
    </div>
  </footer>`;
}

function mountLayout() {
  const headerSlot = $('#site-header');
  if (headerSlot) headerSlot.outerHTML = headerMarkup();

  const footerSlot = $('#site-footer');
  if (footerSlot) footerSlot.outerHTML = footerMarkup();

  if (!$('.toast-region')) {
    document.body.insertAdjacentHTML('beforeend', '<div class="toast-region" aria-live="polite" aria-atomic="false"></div>');
  }
}

/* Contoarele din header (coș + favorite) și numele contului */
function updateHeaderState() {
  const cartCount = Cart.count();
  $$('[data-cart-count]').forEach((el) => {
    el.textContent = cartCount > 99 ? '99+' : cartCount;
    el.hidden = cartCount === 0;
  });

  const favCount = Favorites.ids().length;
  $$('[data-fav-count]').forEach((el) => {
    el.textContent = favCount;
    el.hidden = favCount === 0;
  });

  const user = Auth.current();
  $$('[data-account-label]').forEach((el) => {
    el.textContent = user ? user.name.split(' ')[0] : 'Cont';
    el.title = user ? `Autentificat ca ${user.name}` : '';
  });
  $$('.header-action[href="cont.html"]').forEach((el) => el.classList.toggle('is-logged', !!user));
}

function bumpBadge(selector) {
  $$(selector).forEach((el) => {
    el.classList.remove('is-bumping');
    void el.offsetWidth; // repornește animația
    el.classList.add('is-bumping');
  });
}

/* Comutatorul de limbă: deschide meniul, salvează alegerea și reîncarcă pagina */
function initLangSwitch() {
  const wrap = $('[data-lang-switch]');
  if (!wrap) return;
  const toggle = $('.lang-switch__toggle', wrap);
  const menu = $('.lang-switch__menu', wrap);

  const setOpen = (open) => {
    menu.hidden = !open;
    wrap.classList.toggle('is-open', open);
    toggle.setAttribute('aria-expanded', String(open));
  };

  toggle.addEventListener('click', () => setOpen(menu.hidden));
  $$('.lang-switch__option', wrap).forEach((btn) => btn.addEventListener('click', () => setLanguage(btn.dataset.lang)));

  document.addEventListener('click', (e) => {
    if (!wrap.contains(e.target)) setOpen(false);
  });
  wrap.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !menu.hidden) {
      setOpen(false);
      toggle.focus();
    }
  });
}

/* Meniu mobil (hamburger) + dropdown „Produse” */
function initNavigation() {
  const nav = $('.main-nav');
  if (!nav) return;
  const toggle = $('.nav-toggle', nav);
  const dropdownItems = $$('.nav-item--dropdown', nav);
  const desktop = window.matchMedia('(min-width: 992px)');

  const menu = $('.nav-menu', nav);

  // Meniul mobil ocupă exact spațiul rămas sub bara de navigare (și derulează în interior)
  const fitMenu = () => {
    if (desktop.matches || !nav.classList.contains('is-open')) {
      menu.style.maxHeight = '';
      return;
    }
    menu.style.maxHeight = `${Math.max(200, window.innerHeight - nav.getBoundingClientRect().bottom)}px`;
  };

  const setMenu = (open) => {
    nav.classList.toggle('is-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    document.body.classList.toggle('nav-locked', open && !desktop.matches);
    fitMenu();
  };
  window.addEventListener('resize', fitMenu);
  const setDropdown = (item, open) => {
    item.classList.toggle('is-open', open);
    $('.nav-dropdown-toggle', item).setAttribute('aria-expanded', String(open));
  };

  const inchideDropdownuri = (except) => dropdownItems.forEach((item) => item !== except && setDropdown(item, false));

  toggle.addEventListener('click', () => setMenu(!nav.classList.contains('is-open')));

  dropdownItems.forEach((item) => {
    const buton = $('.nav-dropdown-toggle', item);
    buton.addEventListener('click', (e) => {
      /* pe mobil, click-ul deschide/închide lista; pe desktop, linkul duce la pagină */
      if (!desktop.matches && buton.tagName === 'A') e.preventDefault();
      const deschis = item.classList.contains('is-open');
      inchideDropdownuri(item);
      setDropdown(item, !deschis);
      fitMenu();
    });
  });

  // Pe mobil, listele din meniu sunt deschise implicit, ca acordeon
  if (!desktop.matches) dropdownItems.forEach((item) => setDropdown(item, true));

  // Închide la click pe un link (util pentru ancorele de pe aceeași pagină)
  $$('.nav-menu a', nav).forEach((a) =>
    a.addEventListener('click', () => {
      if (a.classList.contains('nav-dropdown-toggle') && !desktop.matches) return;
      setMenu(false);
      if (desktop.matches) inchideDropdownuri();
    })
  );

  // Închide la click în afară / Escape
  document.addEventListener('click', (e) => {
    if (!desktop.matches) return;
    dropdownItems.forEach((item) => {
      if (!item.contains(e.target)) setDropdown(item, false);
    });
  });
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    if (desktop.matches) {
      dropdownItems.forEach((item) => {
        if (item.classList.contains('is-open')) {
          setDropdown(item, false);
          $('.nav-dropdown-toggle', item).focus();
        }
      });
    }
    if (nav.classList.contains('is-open')) {
      setMenu(false);
      toggle.focus();
    }
  });

  // Pe desktop, dropdown-ul se închide când focusul iese din el
  dropdownItems.forEach((item) =>
    item.addEventListener('focusout', (e) => {
      if (desktop.matches && !item.contains(e.relatedTarget)) setDropdown(item, false);
    })
  );

  desktop.addEventListener('change', () => {
    setMenu(false);
    dropdownItems.forEach((item) => setDropdown(item, !desktop.matches));
  });
}

/* =====================================================================
   6. CĂUTARE LIVE
   Caută în toate cele 30 de produse, după nume (plus numele categoriei și
   tipul produsului, ca „monitor” să găsească toate monitoarele și „imprimantă”
   imprimanta). Ignoră majusculele și diacriticele; mai multe cuvinte = toate
   trebuie să apară (în orice ordine). Potrivirile din nume apar primele.
   ===================================================================== */
/* Indexul se construiește la pornire, în funcție de limba aleasă: căutarea
   găsește produsele atât după numele românesc, cât și după cel tradus. */
let SEARCH_INDEX = [];

function buildSearchIndex() {
  SEARCH_INDEX = PRODUCTS.map((p, index) => {
    const cat = categoryById(p.category);
    const type = (p.specs.find(([label]) => label === 'Tip') || [])[1] || '';
    const catNames = [cat.name, cat.singular, cat.shortName || '', categoryName(cat), categoryName(cat, true)];
    return {
      product: p,
      index,
      name: normalizeText(`${productName(p)} ${p.name}`),
      extra: normalizeText(`${catNames.join(' ')} ${type} ${translateString(type) || ''}`),
    };
  });
}

function searchTokens(query) {
  return normalizeText(query).split(' ').filter(Boolean);
}

function searchProducts(query) {
  const tokens = searchTokens(query);
  if (!tokens.length) return [];

  return SEARCH_INDEX.map((entry) => {
    if (!tokens.every((t) => entry.name.includes(t) || entry.extra.includes(t))) return null;
    let score = 0;
    tokens.forEach((t) => {
      if (entry.name.includes(t)) score += 10;
      if (entry.name.startsWith(t) || entry.name.includes(' ' + t)) score += 4; // început de cuvânt
    });
    return { product: entry.product, score, index: entry.index };
  })
    .filter(Boolean)
    .sort((a, b) => b.score - a.score || a.index - b.index)
    .map((r) => r.product);
}

/* Evidențiază termenii căutați în numele original (cu diacritice păstrate) */
function highlightMatches(text, query) {
  const tokens = searchTokens(query);
  if (!tokens.length) return escapeHTML(text);

  // normalizăm caracter cu caracter, ca pozițiile să corespundă textului original
  const chars = [...text];
  const normChars = chars.map((ch, i) => {
    if (ch === ',' && /\d/.test(chars[i - 1] || '') && /\d/.test(chars[i + 1] || '')) return '.';
    const n = normalizeText(ch);
    return n.length === 1 ? n : ch === ' ' || /\s/.test(ch) ? ' ' : n.charAt(0) || ch;
  });
  const haystack = normChars.join('');
  const marked = new Array(chars.length).fill(false);

  tokens.forEach((t) => {
    let from = 0;
    let pos;
    while ((pos = haystack.indexOf(t, from)) !== -1) {
      for (let i = pos; i < pos + t.length; i++) marked[i] = true;
      from = pos + t.length;
    }
  });

  let html = '';
  let open = false;
  chars.forEach((ch, i) => {
    if (marked[i] && !open) {
      html += '<mark>';
      open = true;
    }
    if (!marked[i] && open) {
      html += '</mark>';
      open = false;
    }
    html += escapeHTML(ch);
  });
  return open ? html + '</mark>' : html;
}

function initSearch() {
  const wrap = $('[data-search]');
  if (!wrap) return;
  const form = $('.search-form', wrap);
  const input = $('.search-form__input', wrap);
  const clearBtn = $('.search-form__clear', wrap);
  const panel = $('.search-results', wrap);
  let activeIndex = -1;

  const options = () => $$('.search-result', panel);

  const close = () => {
    panel.hidden = true;
    input.setAttribute('aria-expanded', 'false');
    input.removeAttribute('aria-activedescendant');
    activeIndex = -1;
  };

  const setActive = (i) => {
    const opts = options();
    if (!opts.length) return;
    activeIndex = (i + opts.length) % opts.length;
    opts.forEach((o, idx) => o.classList.toggle('is-active', idx === activeIndex));
    const current = opts[activeIndex];
    input.setAttribute('aria-activedescendant', current.id);
    current.scrollIntoView({ block: 'nearest' });
  };

  const render = () => {
    const query = input.value;
    clearBtn.hidden = query.length === 0;
    activeIndex = -1;

    if (!query.trim()) {
      close();
      return;
    }

    const results = searchProducts(query);
    if (!results.length) {
      panel.innerHTML = `
        <div class="search-empty">
          ${icon('search')}
          <p><strong>Niciun produs găsit</strong> pentru „${escapeHTML(query.trim())}”.</p>
          <p class="search-empty__hint">Verifică ortografia sau încearcă un termen mai general (ex. „monitor”, „laptop”, „mouse”).</p>
        </div>`;
    } else {
      const label = results.length === 1 ? '1 produs găsit' : `${results.length} produse găsite`;
      panel.innerHTML = `
        <p class="search-results__head">${label}</p>
        <ul class="search-results__list" role="listbox" aria-label="Rezultate căutare">
          ${results
            .map((p) => {
              const img = productImages(p)[0];
              return `<li role="presentation">
                <a class="search-result" id="search-opt-${p.id}" role="option" href="produs.html?id=${p.id}">
                  <span class="search-result__media"><img src="${img}" alt="" loading="lazy" onerror="imgFallback(this)"></span>
                  <span class="search-result__text">
                    <span class="search-result__name">${highlightMatches(productName(p), query)}</span>
                    <span class="search-result__cat">${categoryName(categoryById(p.category))}</span>
                  </span>
                  <span class="search-result__price">
                    ${p.oldPrice ? `<s>${formatPrice(p.oldPrice)}</s>` : ''}
                    <b>${formatPrice(p.price)}</b>
                  </span>
                </a>
              </li>`;
            })
            .join('')}
        </ul>
        <a class="search-results__all" href="produse.html?q=${encodeURIComponent(query.trim())}">Vezi rezultatele în catalog ${icon('arrowRight')}</a>`;
    }
    panel.hidden = false;
    input.setAttribute('aria-expanded', 'true');
  };

  input.addEventListener('input', render);
  input.addEventListener('focus', () => {
    if (input.value.trim()) render();
  });

  input.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (panel.hidden) render();
      setActive(activeIndex + 1);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActive(activeIndex - 1);
    } else if (e.key === 'Enter' && activeIndex >= 0) {
      e.preventDefault();
      window.location.href = options()[activeIndex].href;
    } else if (e.key === 'Escape') {
      if (!panel.hidden) {
        e.preventDefault();
        close();
      }
    }
  });

  clearBtn.addEventListener('click', () => {
    input.value = '';
    render();
    input.focus();
  });

  form.addEventListener('submit', (e) => {
    const query = input.value.trim();
    if (!query) {
      e.preventDefault();
      input.focus();
      return;
    }
    // Pe pagina de produse filtrăm direct, fără reîncărcare
    if (document.body.dataset.page === 'produse' && typeof window.applyCatalogFilter === 'function') {
      e.preventDefault();
      close();
      input.blur();
      window.applyCatalogFilter(query, true);
    }
  });

  document.addEventListener('click', (e) => {
    if (!wrap.contains(e.target)) close();
  });
  wrap.addEventListener('focusout', (e) => {
    if (e.relatedTarget && !wrap.contains(e.relatedTarget)) close();
  });
}

/* =====================================================================
   7. CARD PRODUS + NOTIFICĂRI
   ===================================================================== */
function priceMarkup(p, cls = '') {
  return `<div class="price ${cls}">
    ${p.oldPrice ? `<span class="price__old"><span class="visually-hidden">Preț vechi: </span>${formatPrice(p.oldPrice)}</span>` : ''}
    <span class="price__now${p.oldPrice ? ' price__now--sale' : ''}">${p.oldPrice ? '<span class="visually-hidden">Preț nou: </span>' : ''}${formatPrice(p.price)}</span>
  </div>`;
}

function favButtonMarkup(p, cls = '') {
  const active = Favorites.has(p.id);
  return `<button class="fav-btn ${cls}${active ? ' is-active' : ''}" type="button" data-fav="${p.id}"
    aria-pressed="${active}" aria-label="${active ? 'Elimină de la favorite' : 'Adaugă la favorite'}: ${escapeHTML(productName(p))}"
    title="${active ? 'Elimină de la favorite' : 'Adaugă la favorite'}">${icon('heart')}</button>`;
}

/* Cardul de produs — același pe index, produse, favorite
   options.variant = 'favorite' → afișează și butonul „Elimină” */
function productCardMarkup(p, options = {}) {
  const cat = categoryById(p.category);
  const url = `produs.html?id=${p.id}`;
  const img = productImages(p)[0];
  const discount = discountPercent(p);
  const removeBtn =
    options.variant === 'favorite'
      ? `<button class="btn btn--ghost btn--sm card-remove" type="button" data-fav-remove="${p.id}" aria-label="Elimină de la favorite: ${escapeHTML(productName(p))}">${icon('trash')}<span>Elimină</span></button>`
      : '';

  return `
  <article class="product-card${p.oldPrice ? ' product-card--sale' : ''}" data-product="${p.id}">
    <div class="product-card__media">
      <img src="${img}" alt="${escapeHTML(productName(p))}" width="1200" height="1000" loading="lazy" onerror="imgFallback(this)">
      ${discount ? `<span class="discount-badge">-${discount}%</span>` : ''}
    </div>
    ${favButtonMarkup(p, 'product-card__fav')}
    <div class="product-card__body">
      <span class="product-card__cat">${categoryName(cat, true)}</span>
      <h3 class="product-card__title"><a href="${url}" class="product-card__link">${escapeHTML(productName(p))}</a></h3>
      ${cardRatingMarkup(p.id)}
      <p class="product-card__desc">${escapeHTML(truncate(productDescription(p), 115))}</p>
      ${stockBadgeMarkup(p, 'stock-badge--card')}
      <div class="product-card__footer">
        <div class="product-card__pricebox">
          ${priceMarkup(p)}
          <span class="vat-note vat-note--card">TVA inclus</span>
        </div>
        <div class="product-card__actions">
          <button class="btn btn--primary btn--add" type="button" data-add-to-cart="${p.id}"${inStock(p) ? '' : ' disabled'}>
            ${icon('cart')}<span class="btn__label">${inStock(p) ? 'Adaugă în coș' : 'Stoc epuizat'}</span>
          </button>
          ${removeBtn}
        </div>
      </div>
    </div>
  </article>`;
}

function renderGrid(container, products, options) {
  if (!container) return;
  container.innerHTML = products.map((p) => productCardMarkup(p, options)).join('');
}

/* Notificare mică (toast), în colțul ecranului */
function showToast({ title, message = '', type = 'success', action = null, duration = 3200 }) {
  const region = $('.toast-region');
  if (!region) return;
  const toast = document.createElement('div');
  toast.className = `toast toast--${type}`;
  toast.setAttribute('role', 'status');
  toast.innerHTML = `
    <span class="toast__icon">${icon(type === 'success' ? 'check' : type === 'fav' ? 'heart' : 'info')}</span>
    <div class="toast__body">
      <p class="toast__title">${escapeHTML(title)}</p>
      ${message ? `<p class="toast__msg">${escapeHTML(message)}</p>` : ''}
    </div>
    ${action ? `<a class="toast__action" href="${action.href}">${escapeHTML(action.label)}</a>` : ''}
    <button class="toast__close" type="button" aria-label="Închide notificarea">${icon('close')}</button>`;

  const remove = () => {
    toast.classList.add('is-leaving');
    setTimeout(() => toast.remove(), 250);
  };
  $('.toast__close', toast).addEventListener('click', remove);
  region.appendChild(toast);
  // maximum 3 notificări simultan
  while (region.children.length > 3) region.firstElementChild.remove();
  setTimeout(remove, duration);
}

/* Actualizează vizual toate inimioarele unui produs de pe pagină */
function syncFavButtons(id) {
  const active = Favorites.has(id);
  const p = productById(id);
  $$(`[data-fav="${id}"]`).forEach((btn) => {
    btn.classList.toggle('is-active', active);
    btn.setAttribute('aria-pressed', String(active));
    const label = active ? 'Elimină de la favorite' : 'Adaugă la favorite';
    btn.setAttribute('aria-label', `${label}: ${productName(p)}`);
    btn.title = label;
    const text = $('.fav-btn__text', btn);
    if (text) text.textContent = active ? 'În favorite' : 'Favorite';
  });
}

function handleAddToCart(id, qty = 1, button = null) {
  const p = productById(id);
  if (!p || !inStock(p)) return;
  Cart.add(id, qty);
  bumpBadge('[data-cart-count]');
  showToast({
    title: 'Adăugat în coș',
    message: qty > 1 ? `${qty} × ${productName(p)}` : productName(p),
    action: { href: 'cos.html', label: 'Vezi coșul' },
  });
  if (button) {
    const label = $('.btn__label', button);
    if (!label || button.classList.contains('is-added')) return;
    const original = label.textContent;
    button.classList.add('is-added');
    label.textContent = 'Adăugat';
    setTimeout(() => {
      button.classList.remove('is-added');
      label.textContent = original;
    }, 1400);
  }
}

/* Delegare de evenimente: funcționează pentru orice card, oriunde pe site */
function initGlobalActions() {
  document.addEventListener('click', (e) => {
    const addBtn = e.target.closest('[data-add-to-cart]');
    if (addBtn) {
      const qtyInput = addBtn.dataset.qtyFrom ? $(addBtn.dataset.qtyFrom) : null;
      const qty = qtyInput ? Math.max(1, Math.min(CONFIG.maxQty, parseInt(qtyInput.value, 10) || 1)) : 1;
      handleAddToCart(addBtn.dataset.addToCart, qty, addBtn);
      return;
    }

    const favBtn = e.target.closest('[data-fav]');
    if (favBtn) {
      const id = favBtn.dataset.fav;
      const nowActive = Favorites.toggle(id);
      syncFavButtons(id);
      favBtn.classList.remove('is-popping');
      void favBtn.offsetWidth;
      favBtn.classList.add('is-popping');
      if (nowActive) bumpBadge('[data-fav-count]');
      showToast({
        type: 'fav',
        title: nowActive ? 'Salvat la favorite' : 'Eliminat de la favorite',
        message: productName(productById(id)),
        action: nowActive ? { href: 'favorite.html', label: 'Vezi favorite' } : null,
      });
    }
  });

  document.addEventListener('cart:change', updateHeaderState);
  document.addEventListener('favorites:change', updateHeaderState);
  document.addEventListener('auth:change', updateHeaderState);

  // Sincronizare între taburi deschise simultan
  window.addEventListener('storage', (e) => {
    if (!Object.values(STORAGE_KEYS).includes(e.key)) return;
    updateHeaderState();
    PRODUCTS.forEach((p) => syncFavButtons(p.id));
    if (e.key === STORAGE_KEYS.cart) document.dispatchEvent(new CustomEvent('cart:external'));
    if (e.key === STORAGE_KEYS.favorites) document.dispatchEvent(new CustomEvent('favorites:external'));
  });
}

/* =====================================================================
   8. PAGINI
   ===================================================================== */
const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function emptyStateMarkup({ iconName, title, text, actionHref, actionLabel, tag = 'h2' }) {
  return `
  <div class="empty-state">
    <span class="empty-state__icon">${icon(iconName)}</span>
    <${tag} class="empty-state__title">${title}</${tag}>
    <p class="empty-state__text">${text}</p>
    ${actionHref ? `<a class="btn btn--primary btn--lg" href="${actionHref}">${actionLabel} ${icon('arrowRight')}</a>` : ''}
  </div>`;
}

/* ---------- 8.1 Pagina principală: carusel + produse ---------- */
function initCarousel(root) {
  if (!root) return;
  const track = $('.carousel__track', root);
  const dotsWrap = $('.carousel__dots', root);

  track.innerHTML = CONFIG.banners
    .map(
      (b, i) => `
      <div class="carousel__slide" role="group" aria-roledescription="slide" aria-label="${i + 1} din ${CONFIG.banners.length}">
        <a class="carousel__link" href="${b.href}" draggable="false">
          <span class="carousel__fallback" aria-hidden="true">
            <span class="carousel__fallback-brand">MK<span>TECH</span></span>
            <span class="carousel__fallback-file">${escapeHTML(b.file)}</span>
          </span>
          <img class="carousel__img" src="${imgPath(b.file)}" alt="${escapeHTML(b.alt)}" draggable="false"
            ${i === 0 ? 'fetchpriority="high"' : 'loading="lazy"'} onerror="bannerFallback(this)">
        </a>
      </div>`
    )
    .join('');

  const slides = $$('.carousel__slide', track);
  const n = slides.length;
  dotsWrap.innerHTML = slides
    .map((_, i) => `<button class="carousel__dot" type="button" aria-label="Arată bannerul ${i + 1}"></button>`)
    .join('');
  const dots = $$('.carousel__dot', dotsWrap);
  if (n < 2) {
    root.classList.add('carousel--single');
    return;
  }

  // Clone la capete pentru buclă continuă (după ultimul vine fluid primul)
  const firstClone = slides[0].cloneNode(true);
  const lastClone = slides[n - 1].cloneNode(true);
  [firstClone, lastClone].forEach((c) => {
    c.setAttribute('aria-hidden', 'true');
    c.classList.add('is-clone');
    $$('a, button', c).forEach((el) => (el.tabIndex = -1));
    $$('img', c).forEach((img) => img.removeAttribute('loading'));
  });
  track.appendChild(firstClone);
  track.insertBefore(lastClone, slides[0]);

  let pos = 1; // poziția în șirul cu clone
  let timer = null;
  let paused = false;

  const setTransform = (animate, offsetPx = 0) => {
    track.classList.toggle('no-transition', !animate);
    track.style.transform = `translate3d(calc(${-pos * 100}% + ${offsetPx}px), 0, 0)`;
  };
  const realIndex = () => (pos - 1 + n) % n;
  const updateDots = () => {
    const current = realIndex();
    dots.forEach((d, i) => {
      d.classList.toggle('is-active', i === current);
      d.setAttribute('aria-current', i === current ? 'true' : 'false');
    });
    slides.forEach((s, i) => s.setAttribute('aria-hidden', i === current ? 'false' : 'true'));
    slides.forEach((s, i) => $$('a', s).forEach((a) => (a.tabIndex = i === current ? 0 : -1)));
  };
  const snapIfClone = () => {
    if (pos <= 0 || pos >= n + 1) {
      pos = pos <= 0 ? n : 1;
      setTransform(false);
      void track.offsetWidth;
    }
  };
  const goTo = (newPos) => {
    snapIfClone();
    pos = newPos;
    setTransform(true);
    updateDots();
    restart();
  };
  const next = () => goTo(pos + 1);
  const prev = () => goTo(pos - 1);

  track.addEventListener('transitionend', (e) => {
    if (e.target === track && e.propertyName === 'transform') snapIfClone();
  });

  function restart() {
    clearTimeout(timer);
    if (paused || prefersReducedMotion() || document.hidden) return;
    timer = setTimeout(next, CONFIG.bannerInterval);
  }

  $('.carousel__btn--prev', root).addEventListener('click', prev);
  $('.carousel__btn--next', root).addEventListener('click', next);
  dots.forEach((d, i) => d.addEventListener('click', () => goTo(i + 1)));

  // Pauză la hover / focus / tab ascuns
  root.addEventListener('mouseenter', () => { paused = true; restart(); });
  root.addEventListener('mouseleave', () => { paused = false; restart(); });
  root.addEventListener('focusin', () => { paused = true; restart(); });
  root.addEventListener('focusout', (e) => {
    if (!root.contains(e.relatedTarget)) { paused = false; restart(); }
  });
  document.addEventListener('visibilitychange', restart);
  root.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') next();
    if (e.key === 'ArrowLeft') prev();
  });

  // Swipe (touch + mouse)
  const viewport = $('.carousel__viewport', root);
  let startX = 0;
  let startY = 0;
  let dx = 0;
  let dragging = false;
  let horizontal = null;
  let suppressClick = false;

  viewport.addEventListener('pointerdown', (e) => {
    if (e.button !== 0) return;
    snapIfClone();
    dragging = true;
    horizontal = null;
    startX = e.clientX;
    startY = e.clientY;
    dx = 0;
    clearTimeout(timer);
  });
  viewport.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    dx = e.clientX - startX;
    const dy = e.clientY - startY;
    if (horizontal === null && (Math.abs(dx) > 6 || Math.abs(dy) > 6)) {
      horizontal = Math.abs(dx) > Math.abs(dy);
      if (horizontal) viewport.setPointerCapture(e.pointerId);
    }
    if (horizontal) setTransform(false, dx);
  });
  const endDrag = () => {
    if (!dragging) return;
    dragging = false;
    if (!horizontal) { restart(); return; }
    suppressClick = Math.abs(dx) > 6;
    const threshold = Math.min(80, viewport.offsetWidth * 0.12);
    if (dx < -threshold) next();
    else if (dx > threshold) prev();
    else goTo(pos);
  };
  viewport.addEventListener('pointerup', endDrag);
  viewport.addEventListener('pointercancel', endDrag);
  viewport.addEventListener('click', (e) => {
    if (suppressClick) {
      e.preventDefault();
      suppressClick = false;
    }
  }, true);

  window.addEventListener('resize', () => setTransform(false));

  setTransform(false);
  updateDots();
  restart();
}

function initHomePage() {
  initCarousel($('[data-carousel]'));
  initVideoSection();
  renderGrid($('#featured-grid'), FEATURED_IDS.map(productById));
  renderGrid($('#deals-grid'), DEAL_IDS.map(productById));
}

/* ---------- 8.2 Catalog (produse.html) ----------
   Filtre și sortare live: categorie, preț minim / maxim, „Doar la reducere”, „Doar în stoc”,
   sortare (Recomandate = ordinea din PRODUCTS, preț crescător / descrescător, nume A–Z),
   plus căutarea din bara catalogului. Totul se aplică pe loc, fără reîncărcarea paginii.
   Linkurile produse.html#monitoare (meniu, footer, bannere) selectează categoria respectivă. */
function initCatalogPage() {
  CATEGORIES.forEach((c) => {
    renderGrid($(`[data-category-grid="${c.id}"]`), productsInCategory(c.id));
  });

  const input = $('#catalog-filter');
  const clearBtn = $('#catalog-filter-clear');
  const summary = $('#catalog-summary');
  const empty = $('#catalog-empty');
  const pills = $$('.catalog-pill');

  const f = {
    cat: $('#filter-cat'),
    min: $('#filter-min'),
    max: $('#filter-max'),
    sale: $('#filter-sale'),
    stock: $('#filter-stock'),
    sort: $('#filter-sort'),
  };
  const countEl = $('[data-filter-count]');
  const badge = $('[data-filter-badge]');
  const panelToggle = $('.catalog-filters__toggle');
  const panel = $('#catalog-filters-panel');
  const sortedSection = $('#catalog-toate');
  const sortedGrid = sortedSection ? $('[data-sorted-grid]', sortedSection) : null;
  /* fiecare card își ține minte grila categoriei lui, ca să poată fi pus înapoi */
  const toateCardurile = CATEGORIES.flatMap((c) => {
    const home = $(`[data-category-grid="${c.id}"]`);
    return $$('.product-card', home).map((card) => ({ card, home, cat: c.id, p: productById(card.dataset.product) }));
  });

  const pretDin = (el) => {
    const v = parseFloat(String(el.value).replace(',', '.'));
    return Number.isFinite(v) && v >= 0 ? v : null;
  };
  const ordineInitiala = new Map(PRODUCTS.map((p, i) => [p.id, i]));
  const locale = { ro: 'ro', en: 'en', es: 'es', de: 'de' }[CURRENT_LANG] || 'ro';
  const comparatori = {
    rec: (a, b) => ordineInitiala.get(a.id) - ordineInitiala.get(b.id),
    asc: (a, b) => a.price - b.price || ordineInitiala.get(a.id) - ordineInitiala.get(b.id),
    desc: (a, b) => b.price - a.price || ordineInitiala.get(a.id) - ordineInitiala.get(b.id),
    az: (a, b) => productName(a).localeCompare(productName(b), locale, { sensitivity: 'base' }),
  };

  /* produsul trece de toate filtrele, în afară de categorie (categoria se verifică separat,
     ca pastilele să arate câte produse are fiecare categorie cu filtrele curente) */
  const treceFiltrele = (p, matches) => {
    const min = pretDin(f.min);
    const max = pretDin(f.max);
    if (matches && !matches.has(p.id)) return false;
    if (min !== null && p.price < min) return false;
    if (max !== null && p.price > max) return false;
    if (f.sale.checked && !p.oldPrice) return false;
    if (f.stock.checked && !inStock(p)) return false;
    return true;
  };

  const filtreActive = () =>
    [f.cat.value, f.min.value, f.max.value].filter((v) => String(v).trim() !== '').length +
    (f.sale.checked ? 1 : 0) +
    (f.stock.checked ? 1 : 0) +
    (f.sort.value !== 'rec' ? 1 : 0);

  const seteazaHash = (cat) => {
    try {
      const url = new URL(window.location.href);
      url.hash = cat ? `#${cat}` : '';
      history.replaceState(null, '', url.pathname + url.search + url.hash);
    } catch (e) {
      /* fișier deschis local (file://) — nu e o problemă */
    }
  };

  const aplica = () => {
    const query = input.value;
    clearBtn.hidden = !query;
    const trimmed = query.trim();
    const matches = trimmed ? new Set(searchProducts(trimmed).map((p) => p.id)) : null;
    const catAles = f.cat.value;
    const compara = comparatori[f.sort.value] || comparatori.rec;
    let total = 0;

    /* sortare după preț/nume fără categorie aleasă → o singură listă, ordonată pe tot catalogul;
       altfel, fiecare card stă în secțiunea categoriei lui (ordonat în interiorul ei) */
    const listaUnica = Boolean(sortedSection) && f.sort.value !== 'rec' && !catAles;
    [...toateCardurile]
      .sort((a, b) => compara(a.p, b.p))
      .forEach(({ card, home }) => (listaUnica ? sortedGrid : home).appendChild(card));

    CATEGORIES.forEach((c) => {
      const section = $(`#${c.id}`);
      const carduri = toateCardurile.filter((x) => x.cat === c.id).map((x) => x.card);

      let potrivite = 0;
      carduri.forEach((card) => {
        const ok = treceFiltrele(productById(card.dataset.product), matches);
        card.hidden = !ok || (catAles && catAles !== c.id);
        if (ok) potrivite++;
      });
      const vizibile = catAles && catAles !== c.id ? 0 : potrivite;
      section.hidden = listaUnica || vizibile === 0;
      $('[data-category-count]', section).textContent = vizibile === 1 ? '1 produs' : `${vizibile} produse`;

      const pill = pills.find((p) => p.dataset.target === c.id);
      if (pill) {
        pill.classList.toggle('is-disabled', potrivite === 0);
        pill.classList.toggle('is-active', catAles === c.id);
        pill.setAttribute('aria-pressed', String(catAles === c.id));
        $('.catalog-pill__count', pill).textContent = potrivite;
      }
      total += vizibile;
    });

    if (sortedSection) {
      sortedSection.hidden = !listaUnica || total === 0;
      $('[data-category-count]', sortedSection).textContent = total === 1 ? '1 produs' : `${total} produse`;
    }

    countEl.textContent = total === 1 ? '1 produs găsit' : `${total} produse găsite`;
    const active = filtreActive() + (trimmed ? 1 : 0);
    badge.hidden = active === 0;
    badge.textContent = active;
    empty.hidden = total > 0;

    if (trimmed) {
      summary.innerHTML = `<strong>${total}</strong> ${total === 1 ? 'produs găsit' : 'produse găsite'} pentru „${escapeHTML(trimmed)}”
        <button type="button" class="link-btn" data-clear-filter>Afișează toate produsele</button>`;
      summary.hidden = false;
    } else {
      summary.hidden = true;
    }

    try {
      const url = new URL(window.location.href);
      if (trimmed) url.searchParams.set('q', trimmed);
      else url.searchParams.delete('q');
      history.replaceState(null, '', url.pathname + url.search + url.hash);
    } catch (e) {
      /* unele browsere nu permit asta pentru fișiere deschise local (file://) — nu e o problemă */
    }
  };

  const scrollLaRezultate = () =>
    $('.catalog-toolbar').scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'start' });

  /* folosită și de căutarea din header (initSearch), când ești deja pe produse.html */
  window.applyCatalogFilter = (rawQuery, scrollToResults = false) => {
    input.value = String(rawQuery || '');
    aplica();
    if (scrollToResults) scrollLaRezultate();
  };

  const selecteazaCategoria = (cat, { scroll = false } = {}) => {
    f.cat.value = categoryById(cat) ? cat : '';
    seteazaHash(f.cat.value);
    aplica();
    if (scroll) scrollLaRezultate();
  };

  const reseteaza = () => {
    input.value = '';
    f.cat.value = '';
    f.min.value = '';
    f.max.value = '';
    f.sale.checked = false;
    f.stock.checked = false;
    f.sort.value = 'rec';
    seteazaHash('');
    aplica();
  };

  /* evenimente: totul se aplică imediat */
  input.addEventListener('input', aplica);
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && input.value) window.applyCatalogFilter('');
  });
  $('.catalog-filter').addEventListener('submit', (e) => e.preventDefault());
  clearBtn.addEventListener('click', () => {
    window.applyCatalogFilter('');
    input.focus();
  });
  f.cat.addEventListener('change', () => selecteazaCategoria(f.cat.value));
  [f.min, f.max].forEach((el) => el.addEventListener('input', aplica));
  [f.sale, f.stock, f.sort].forEach((el) => el.addEventListener('change', aplica));
  panel.addEventListener('submit', (e) => e.preventDefault());

  document.addEventListener('click', (e) => {
    if (e.target.closest('[data-clear-filter]')) window.applyCatalogFilter('');
    if (e.target.closest('[data-filter-reset]')) reseteaza();
  });

  /* pastilele de categorie: selectează categoria (al doilea click → „Toate”) */
  pills.forEach((pill) =>
    pill.addEventListener('click', (e) => {
      e.preventDefault();
      selecteazaCategoria(f.cat.value === pill.dataset.target ? '' : pill.dataset.target);
    })
  );

  /* pe telefon, filtrele stau strânse sub butonul „Filtre” */
  panelToggle.addEventListener('click', () => {
    const open = panelToggle.getAttribute('aria-expanded') !== 'true';
    panelToggle.setAttribute('aria-expanded', String(open));
    panel.classList.toggle('is-open', open);
  });

  /* categoria din link (#laptopuri) — la încărcare și când se schimbă din meniu */
  const categorieDinHash = () => decodeURIComponent(window.location.hash.slice(1));
  window.addEventListener('hashchange', () => {
    const cat = categorieDinHash();
    if (categoryById(cat)) selecteazaCategoria(cat, { scroll: true });
  });

  const params = new URLSearchParams(window.location.search);
  input.value = params.get('q') || '';
  if (input.value) {
    const headerInput = $('#site-search');
    if (headerInput) headerInput.value = input.value;
  }
  const hash = categorieDinHash();
  f.cat.value = categoryById(hash) ? hash : '';
  aplica();
}

/* ---------- 8.3 Pagina de produs (produs.html?id=...) ---------- */
function qtyStepperMarkup(id, value, label) {
  return `
  <div class="qty-stepper">
    <button class="qty-stepper__btn" type="button" data-step="-1" aria-label="Scade cantitatea">${icon('minus')}</button>
    <input class="qty-stepper__input" id="${id}" type="number" inputmode="numeric" min="1" max="${CONFIG.maxQty}" value="${value}" aria-label="${label}">
    <button class="qty-stepper__btn" type="button" data-step="1" aria-label="Crește cantitatea">${icon('plus')}</button>
  </div>`;
}

/* Butoanele − / + ale unui selector de cantitate; onChange primește noua valoare */
function bindQtyStepper(stepper, onChange = () => {}) {
  const input = $('.qty-stepper__input', stepper);
  const [dec, inc] = $$('.qty-stepper__btn', stepper);
  const clamp = (v) => Math.max(1, Math.min(CONFIG.maxQty, parseInt(v, 10) || 1));
  const refresh = () => {
    dec.disabled = clamp(input.value) <= 1;
    inc.disabled = clamp(input.value) >= CONFIG.maxQty;
  };
  const set = (v) => {
    const val = clamp(v);
    input.value = val;
    refresh();
    onChange(val);
  };
  dec.addEventListener('click', () => set(clamp(input.value) - 1));
  inc.addEventListener('click', () => set(clamp(input.value) + 1));
  input.addEventListener('change', () => set(input.value));
  refresh();
}

function initProductPage() {
  const root = $('#product-root');
  const id = new URLSearchParams(window.location.search).get('id');
  const p = productById(id);

  if (!p) {
    document.title = 'Produs negăsit | MKTech';
    root.innerHTML = emptyStateMarkup({
      iconName: 'search',
      title: 'Produsul nu a fost găsit',
      text: 'Link-ul poate fi greșit sau produsul nu mai există. Caută-l în catalogul nostru.',
      actionHref: 'produse.html',
      actionLabel: 'Mergi la catalog',
      tag: 'h1',
    });
    return;
  }

  const cat = categoryById(p.category);
  const images = productImages(p);
  const discount = discountPercent(p);
  document.title = `${productName(p)} | MKTech`;
  const metaDesc = $('meta[name="description"]');
  if (metaDesc) metaDesc.setAttribute('content', truncate(productDescription(p), 155));

  const related = productsInCategory(p.category).filter((x) => x.id !== p.id).slice(0, 3);

  root.innerHTML = `
    <nav class="breadcrumb" aria-label="Breadcrumb">
      <ol>
        <li><a href="index.html">Acasă</a></li>
        <li><a href="produse.html#${cat.id}">${categoryName(cat)}</a></li>
        <li aria-current="page">${escapeHTML(productName(p))}</li>
      </ol>
    </nav>

    <div class="product-layout">
      <div class="gallery">
        <div class="gallery__main">
          <img class="gallery__main-img" id="gallery-main" src="${images[0]}" alt="${escapeHTML(productName(p))} — imaginea 1" width="1200" height="1000" fetchpriority="high" onerror="imgFallback(this)">
          ${discount ? `<span class="discount-badge discount-badge--lg">-${discount}%</span>` : ''}
          <button class="gallery__nav gallery__nav--prev" type="button" aria-label="Imaginea anterioară">${icon('chevronLeft')}</button>
          <button class="gallery__nav gallery__nav--next" type="button" aria-label="Imaginea următoare">${icon('chevronRight')}</button>
          <span class="gallery__counter" aria-live="polite">1 / ${images.length}</span>
        </div>
        <div class="gallery__thumbs" role="group" aria-label="Alte imagini ale produsului"></div>
      </div>

      <div class="product-info">
        <a class="product-info__cat" href="produse.html#${cat.id}">${icon(cat.icon)} ${categoryName(cat)}</a>
        <h1 class="product-info__title">${escapeHTML(productName(p))}</h1>
        <p class="product-info__code">Cod produs: <span>${escapeHTML(p.cod || p.id.toUpperCase())}</span></p>

        <a class="rating-summary" href="#recenzii" data-rating-summary hidden></a>

        <div class="product-info__price">
          ${priceMarkup(p, 'price--lg')}
          <p class="vat-note">Prețul include TVA</p>
          ${p.oldPrice ? `<p class="product-info__save">${icon('tag')} Economisești ${formatPrice(p.oldPrice - p.price)} (-${discount}%)</p>` : ''}
          ${stockBadgeMarkup(p, 'stock-badge--lg')}
        </div>

        <p class="product-info__desc">${escapeHTML(productDescription(p))}</p>

        <div class="purchase">
          ${qtyStepperMarkup('product-qty', 1, 'Cantitate')}
          <button class="btn btn--primary btn--lg purchase__add" type="button" data-add-to-cart="${p.id}" data-qty-from="#product-qty"${inStock(p) ? '' : ' disabled'}>
            ${icon('cart')}<span class="btn__label">${inStock(p) ? 'Adaugă în coș' : 'Stoc epuizat'}</span>
          </button>
          <button class="fav-btn fav-btn--wide${Favorites.has(p.id) ? ' is-active' : ''}" type="button" data-fav="${p.id}"
            aria-pressed="${Favorites.has(p.id)}" aria-label="${Favorites.has(p.id) ? 'Elimină de la favorite' : 'Adaugă la favorite'}: ${escapeHTML(productName(p))}">
            ${icon('heart')}<span class="fav-btn__text">${Favorites.has(p.id) ? 'În favorite' : 'Favorite'}</span>
          </button>
        </div>

        <ul class="perks">
          <li>${icon('truck')}<span>Livrare rapidă</span></li>
          <li>${icon('shield')}<span>Garanție inclusă</span></li>
          <li>${icon('lock')}<span>Plată securizată</span></li>
        </ul>
      </div>
    </div>

    <section class="spec-section" aria-labelledby="spec-title">
      <h2 class="section-title" id="spec-title">Specificații tehnice</h2>
      <dl class="spec-table">
        ${p.specs
          .map(
            ([k, v]) =>
              `<div class="spec-table__row"><dt>${escapeHTML(translateString(k) || k)}</dt><dd>${escapeHTML(translateString(v) || v)}</dd></div>`
          )
          .join('')}
      </dl>
    </section>

    <section class="reviews" id="recenzii" aria-labelledby="reviews-title" data-product-reviews="${p.id}"></section>

    ${
      related.length
        ? `<section class="section related" aria-labelledby="related-title">
            <div class="section-head">
              <h2 class="section-title" id="related-title">Alte produse din ${categoryName(cat).toLowerCase()}</h2>
              <a class="section-head__link" href="produse.html#${cat.id}">Vezi categoria ${icon('arrowRight')}</a>
            </div>
            <div class="product-grid" id="related-grid"></div>
          </section>`
        : ''
    }`;

  renderGrid($('#related-grid'), related);
  bindQtyStepper($('.purchase .qty-stepper', root));
  initProductReviews(p);

  // Galerie: imagine mare + 3 miniaturi (celelalte 3 poze). Click pe miniatură → devine imaginea mare.
  const mainImg = $('#gallery-main');
  const thumbsWrap = $('.gallery__thumbs', root);
  const counter = $('.gallery__counter', root);
  let current = 0;

  const showImage = (index) => {
    current = (index + images.length) % images.length;
    mainImg.classList.add('is-changing');
    const swap = () => {
      mainImg.classList.remove('is-placeholder');
      mainImg.onerror = () => imgFallback(mainImg);
      mainImg.src = images[current];
      mainImg.alt = `${productName(p)} — imaginea ${current + 1}`;
      counter.textContent = `${current + 1} / ${images.length}`;
      requestAnimationFrame(() => mainImg.classList.remove('is-changing'));
    };
    prefersReducedMotion() ? swap() : setTimeout(swap, 120);
    renderThumbs();
  };

  function renderThumbs() {
    thumbsWrap.innerHTML = images
      .map((src, i) => (i === current ? '' : `
        <button class="gallery__thumb" type="button" data-index="${i}" aria-label="Arată imaginea ${i + 1}">
          <img src="${src}" alt="" width="1200" height="1000" loading="lazy" onerror="imgFallback(this)">
        </button>`))
      .join('');
  }

  thumbsWrap.addEventListener('click', (e) => {
    const btn = e.target.closest('.gallery__thumb');
    if (!btn) return;
    showImage(Number(btn.dataset.index));
    const nextThumb = $('.gallery__thumb', thumbsWrap);
    if (nextThumb) nextThumb.focus({ preventScroll: true });
  });
  $('.gallery__nav--prev', root).addEventListener('click', () => showImage(current - 1));
  $('.gallery__nav--next', root).addEventListener('click', () => showImage(current + 1));
  renderThumbs();

  // pre-încarcă restul imaginilor ca schimbarea să fie instantanee
  images.slice(1).forEach((src) => {
    const im = new Image();
    im.src = src;
  });
}

/* ---------- 8.4 Coș (cos.html) ---------- */
function initCartPage() {
  /* așteptăm să fie încărcat și comanda-core.js (se include după script.js) */
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', startCartPage, { once: true });
  } else {
    startCartPage();
  }
}

function startCartPage() {
  const root = $('#cart-root');

  const lineMarkup = (item) => {
    const p = productById(item.id);
    const cat = categoryById(p.category);
    const url = `produs.html?id=${p.id}`;
    return `
    <li class="cart-line" data-line="${p.id}">
      <a class="cart-line__media" href="${url}" tabindex="-1" aria-hidden="true">
        <img src="${productImages(p)[0]}" alt="" width="1200" height="1000" loading="lazy" onerror="imgFallback(this)">
      </a>
      <div class="cart-line__info">
        <span class="cart-line__cat">${categoryName(cat, true)}</span>
        <a class="cart-line__name" href="${url}">${escapeHTML(productName(p))}</a>
        <div class="cart-line__unit">
          ${p.oldPrice ? `<s>${formatPrice(p.oldPrice)}</s>` : ''}
          <span>${formatPrice(p.price)}</span><small>/ buc.</small>
        </div>
      </div>
      <div class="cart-line__qty">
        ${qtyStepperMarkup(`qty-${p.id}`, item.qty, `Cantitate pentru ${escapeHTML(productName(p))}`)}
      </div>
      <div class="cart-line__subtotal">
        <span class="cart-line__subtotal-label">Subtotal</span>
        <strong data-line-subtotal>${formatPrice(p.price * item.qty)}</strong>
      </div>
      <button class="icon-btn cart-line__remove" type="button" data-remove-line="${p.id}" aria-label="Șterge din coș: ${escapeHTML(productName(p))}" title="Șterge din coș">
        ${icon('trash')}
      </button>
    </li>`;
  };

  /* cuponul atașat comenzii (venit din joc sau introdus aici) */
  let cuponCod = window.MKCupoane ? window.MKCupoane.activ() : '';
  if (cuponCod && !window.MKCupoane.gaseste(cuponCod)) cuponCod = '';

  /* totalurile se calculează în comanda-core.js — aceeași funcție ca la trimiterea comenzii */
  const totaluriCos = () => {
    const subtotal = Cart.totals().total;
    if (window.MKComanda) return window.MKComanda.calculeazaTotaluri(subtotal, cuponCod);
    const transport = subtotal === 0 || subtotal > 300 ? 0 : 15;
    return { subtotal, reducere: 0, transport, total: subtotal + transport, cupon: '', cuponValid: false, motiv: '', eticheta: '', tip: '' };
  };

  const updateSummary = () => {
    const { total: subtotal, savings, count } = Cart.totals();
    const t = totaluriCos();

    $('[data-summary-count]', root).textContent = `${count} buc.`;
    $('[data-summary-products]', root).textContent = formatPrice(subtotal + savings);
    $('[data-summary-savings-row]', root).hidden = savings === 0;
    $('[data-summary-savings]', root).textContent = `-${formatPrice(savings)}`;
    $('[data-summary-subtotal]', root).textContent = formatPrice(subtotal);

    /* rândul cuponului: Subtotal → Cupon → Transport → Total */
    const randCupon = $('[data-summary-coupon-row]', root);
    const mesaj = $('[data-coupon-msg]', root);
    randCupon.hidden = !t.cupon;
    randCupon.classList.toggle('is-inactive', !!t.cupon && !t.cuponValid);
    if (t.cupon) {
      $('[data-coupon-code]', root).textContent = t.cupon;
      $('[data-coupon-label]', root).textContent = t.eticheta;
      $('[data-summary-coupon]', root).textContent = !t.cuponValid
        ? 'neaplicabil'
        : t.tip === 'transport'
        ? 'Transport gratuit'
        : `−${formatMoney(t.reducere)}`;
    }
    if (!mesaj.dataset.keep) {
      mesaj.textContent = t.cupon && !t.cuponValid ? t.motiv : '';
      mesaj.classList.toggle('is-error', !!t.cupon && !t.cuponValid);
    }
    delete mesaj.dataset.keep;

    $('[data-summary-transport]', root).textContent =
      t.transport !== 0 ? formatMoney(t.transport) : t.cuponValid && t.tip === 'transport' ? 'Gratuit (cupon)' : 'Gratuit';
    $('[data-summary-total]', root).textContent = formatMoney(t.total);
    $('[data-cart-heading-count]', root).textContent = `(${count})`;
    const buton = $('[data-checkout]', root);
    if (buton) buton.disabled = count === 0;
  };

  /* aplicarea / eliminarea cuponului */
  const aplicaCupon = () => {
    const camp = $('#cart-cupon', root);
    const mesaj = $('[data-coupon-msg]', root);
    const cod = camp.value.trim();
    if (!cod) return;
    const gasit = window.MKCupoane && window.MKCupoane.gaseste(cod);
    if (!gasit) {
      mesaj.textContent = 'Cod invalid.';
      mesaj.classList.add('is-error');
      mesaj.dataset.keep = '1';
      updateSummary();
      return;
    }
    cuponCod = gasit.cod;
    window.MKCupoane.seteazaActiv(cuponCod);
    camp.value = '';
    updateSummary();
  };

  const eliminaCupon = () => {
    cuponCod = '';
    if (window.MKCupoane) window.MKCupoane.stergeActiv();
    updateSummary();
  };

  const render = () => {
    const items = Cart.items();
    if (!items.length) {
      root.innerHTML = `
        <div class="page-head"><h1 class="page-title">Coșul tău</h1></div>
        ${emptyStateMarkup({
          iconName: 'cart',
          title: 'Coșul tău este gol',
          text: 'Adaugă produse din catalog și le vei găsi aici. Coșul rămâne salvat chiar dacă închizi browserul.',
          actionHref: 'produse.html',
          actionLabel: 'Descoperă produsele',
        })}
        <section class="section" aria-labelledby="cart-suggest-title">
          <div class="section-head"><h2 class="section-title" id="cart-suggest-title">Produse recomandate</h2></div>
          <div class="product-grid" id="cart-suggest-grid"></div>
        </section>`;
      renderGrid($('#cart-suggest-grid'), FEATURED_IDS.slice(0, 3).map(productById));
      return;
    }

    root.innerHTML = `
      <div class="page-head page-head--row">
        <h1 class="page-title">Coșul tău <span class="page-title__count" data-cart-heading-count></span></h1>
        <button class="link-btn link-btn--danger" type="button" data-clear-cart>${icon('trash')} Golește coșul</button>
      </div>

      <div class="cart-layout">
        <div class="cart-main">
          <ul class="cart-list" aria-label="Produse în coș">${items.map(lineMarkup).join('')}</ul>

          <!-- Datele de livrare: aceleași câmpuri și aceleași validări
               ca la formularul de comandă de pe contact.html -->
          <section class="checkout-card" aria-labelledby="checkout-title">
            <h2 class="checkout-card__title" id="checkout-title">Date de livrare</h2>

            <form class="checkout-form" id="checkout-form" novalidate>
              <div class="checkout-grid">
                <div class="field">
                  <label class="field__label" for="cart-nume">Nume și prenume / Denumire firmă *</label>
                  <input class="input" id="cart-nume" type="text" autocomplete="name">
                  <p class="field__error" aria-live="polite"></p>
                </div>
                <div class="field">
                  <label class="field__label" for="cart-email">Email *</label>
                  <input class="input" id="cart-email" type="email" autocomplete="email">
                  <p class="field__error" aria-live="polite"></p>
                </div>
                <div class="field">
                  <label class="field__label" for="cart-telefon">Telefon *</label>
                  <input class="input" id="cart-telefon" type="tel" autocomplete="tel">
                  <p class="field__error" aria-live="polite"></p>
                </div>
                <div class="field">
                  <label class="field__label" for="cart-adresa">Adresă de livrare *</label>
                  <input class="input" id="cart-adresa" type="text" autocomplete="street-address">
                  <p class="field__error" aria-live="polite"></p>
                </div>
                <div class="field checkout-grid__wide">
                  <label class="field__label" for="cart-obs">Observații (opțional)</label>
                  <textarea class="input" id="cart-obs" rows="3" maxlength="500"></textarea>
                </div>
              </div>

              <div class="field checkout-check">
                <label class="checkout-check__label">
                  <input type="checkbox" id="cart-gdpr">
                  <span>${acordTermeniMarkup()}</span>
                </label>
                <p class="field__error" aria-live="polite"></p>
              </div>

              <!-- câmp anti-spam: oamenii nu îl văd, roboții îl completează -->
              <input class="honeypot" type="text" id="cart-website" tabindex="-1" autocomplete="off" aria-hidden="true">
            </form>
          </section>
        </div>

        <aside class="summary-card" aria-labelledby="summary-title">
          <h2 class="summary-card__title" id="summary-title">Sumar comandă</h2>
          <dl class="summary-card__rows summary-card__rows--top">
            <div><dt><span>Produse</span> (<span data-summary-count></span>)</dt><dd data-summary-products></dd></div>
            <div class="summary-card__savings" data-summary-savings-row><dt>Reduceri</dt><dd data-summary-savings></dd></div>
            <div><dt>Subtotal</dt><dd data-summary-subtotal></dd></div>
          </dl>

          <!-- cupon de reducere (codurile sunt în cupoane.js) -->
          <div class="coupon-box">
            <label class="coupon-box__label" for="cart-cupon">Ai un cupon?</label>
            <div class="coupon-box__row">
              <input class="input coupon-box__input" id="cart-cupon" type="text" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="ex. MK10-H78S">
              <button class="btn btn--outline coupon-box__btn" type="button" data-coupon-apply>Aplică</button>
            </div>
            <p class="coupon-box__msg" data-coupon-msg aria-live="polite"></p>
          </div>

          <dl class="summary-card__rows summary-card__rows--bottom">
            <div class="summary-card__coupon" data-summary-coupon-row hidden>
              <dt><span>Cupon</span> <b data-coupon-code></b> (<span data-coupon-label></span>)
                <button class="link-btn summary-card__remove" type="button" data-coupon-remove>Elimină</button></dt>
              <dd data-summary-coupon></dd>
            </div>
            <div><dt>Transport</dt><dd data-summary-transport></dd></div>
            <div class="summary-card__total"><dt>Total</dt><dd data-summary-total></dd></div>
          </dl>
          <p class="vat-note vat-note--summary">Prețul include TVA</p>
          <ul class="checkout-info">
            <li>${icon('truck')}<span>Cost transport: 15 lei (gratuit pentru comenzi peste 300 lei).</span></li>
            <li>${icon('clock')}<span>Termen de livrare: 2–5 zile lucrătoare.</span></li>
            <li>${icon('lock')}<span>Plata: ramburs la livrare sau ordin de plată.</span></li>
          </ul>
          <button class="btn btn--primary btn--lg btn--block" type="button" data-checkout>${icon('check')}<span class="btn__label">Plasează comanda</span></button>
          <p class="checkout-status" data-checkout-status role="status"></p>
          <a class="summary-card__continue" href="produse.html">${icon('chevronLeft')} Continuă cumpărăturile</a>
        </aside>
      </div>`;

    $$('.cart-line', root).forEach((line) => {
      const id = line.dataset.line;
      bindQtyStepper($('.qty-stepper', line), (qty) => {
        Cart.setQty(id, qty);
        $('[data-line-subtotal]', line).textContent = formatPrice(productById(id).price * qty);
        updateSummary();
      });
    });
    updateSummary();
  };

  root.addEventListener('click', (e) => {
    const removeBtn = e.target.closest('[data-remove-line]');
    if (removeBtn) {
      const id = removeBtn.dataset.removeLine;
      const line = removeBtn.closest('.cart-line');
      line.classList.add('is-removing');
      setTimeout(() => {
        Cart.remove(id);
        render();
        showToast({ type: 'info', title: 'Produs eliminat din coș', message: productName(productById(id)) });
      }, prefersReducedMotion() ? 0 : 220);
      return;
    }

    if (e.target.closest('[data-clear-cart]')) {
      const confirmText = 'Sigur vrei să golești coșul?';
      if (window.confirm(translateString(confirmText) || confirmText)) {
        Cart.clear();
        render();
      }
      return;
    }

    if (e.target.closest('[data-coupon-apply]')) {
      aplicaCupon();
      return;
    }

    if (e.target.closest('[data-coupon-remove]')) {
      eliminaCupon();
      return;
    }

    if (e.target.closest('[data-checkout]')) {
      trimiteComanda();
    }
  });

  root.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && e.target.id === 'cart-cupon') {
      e.preventDefault();
      aplicaCupon();
    }
  });

  /* ---------- trimiterea comenzii (Supabase + emailuri, prin comanda-core.js) ---------- */
  const eroareCamp = (id, mesaj) => {
    const camp = $(`#${id}`, root).closest('.field');
    camp.classList.toggle('has-error', !!mesaj);
    $('.field__error', camp).textContent = mesaj || '';
    return !mesaj;
  };

  const spuneStatus = (mesaj, eroare = true) => {
    const el = $('[data-checkout-status]', root);
    if (!el) return;
    el.textContent = mesaj;
    el.classList.toggle('is-error', eroare);
  };

  async function trimiteComanda() {
    const core = window.MKComanda;
    const buton = $('[data-checkout]', root);
    if (!core) return;
    if ($('#cart-website', root).value) return; // robot
    if (!Cart.count()) return;

    if (!core.configurat()) {
      spuneStatus('Comenzile nu pot fi trimise momentan. Încearcă din nou mai târziu.');
      return;
    }

    const valori = {
      nume: $('#cart-nume', root).value,
      email: $('#cart-email', root).value,
      telefon: $('#cart-telefon', root).value,
      adresa: $('#cart-adresa', root).value,
      acord: $('#cart-gdpr', root).checked,
    };
    const erori = core.valideazaClient(valori);
    let ok = true;
    ok = eroareCamp('cart-nume', erori.nume) && ok;
    ok = eroareCamp('cart-email', erori.email) && ok;
    ok = eroareCamp('cart-telefon', erori.telefon) && ok;
    ok = eroareCamp('cart-adresa', erori.adresa) && ok;
    ok = eroareCamp('cart-gdpr', erori.acord) && ok;
    if (!ok) {
      spuneStatus('Verifică datele de livrare.');
      return;
    }

    const produse = Cart.items().map((item) => {
      const p = productById(item.id);
      return {
        id: p.id,
        cod: p.cod,
        denumire: productName(p),
        um: 'buc.',
        cantitate: item.qty,
        pret: p.price,
        valoare: p.price * item.qty,
      };
    });

    spuneStatus('', false);
    buton.disabled = true;
    buton.classList.add('is-loading');

    const rezultat = await core.plaseazaComanda({
      produse,
      client: { ...valori, observatii: $('#cart-obs', root).value.trim() },
      sursa: '(comandă din coș)',
      cupon: cuponCod,
    });

    buton.disabled = false;
    buton.classList.remove('is-loading');

    if (rezultat.status === 'prea-devreme') {
      spuneStatus('Ai trimis deja o comandă. Mai așteaptă 30 de secunde înainte de următoarea.');
      return;
    }
    if (rezultat.status !== 'ok') {
      spuneStatus('Comanda nu a putut fi trimisă. Verifică conexiunea la internet și încearcă din nou.');
      return;
    }

    const { count } = Cart.totals();
    cuponCod = '';
    Cart.clear(); // comanda a fost salvată, golim coșul
    arataComandaTrimisa(rezultat, count, rezultat.total);
  }

  function arataComandaTrimisa(rezultat, bucati, total) {
    const user = Auth.current();
    root.innerHTML = `
      <div class="order-success" role="status">
        <span class="order-success__icon">${icon('check')}</span>
        <h1 class="order-success__title">Comanda ${escapeHTML(rezultat.nr_comanda)} a fost înregistrată.</h1>
        <p class="order-success__text">${user ? `Mulțumim, ${escapeHTML(user.name.split(' ')[0])}! ` : 'Mulțumim! '}${
          rezultat.emailTrimis ? 'Ți-am trimis confirmarea pe email.' : 'Comanda a ajuns la noi.'
        }</p>
        <dl class="order-success__details">
          <div><dt>Număr comandă</dt><dd>${escapeHTML(rezultat.nr_comanda)}</dd></div>
          <div><dt>Produse</dt><dd>${bucati}</dd></div>
          <div><dt>Total</dt><dd>${formatMoney(total)}</dd></div>
        </dl>
        ${
          rezultat.emailTrimis
            ? ''
            : `<p class="order-success__email">${icon('mail')}<span>Emailul de confirmare nu a putut fi trimis.</span></p>`
        }
        <p class="order-success__text">Termen de livrare: 2–5 zile lucrătoare. Plata: ramburs la livrare sau ordin de plată.</p>
        <a class="btn btn--primary btn--lg" href="produse.html">Înapoi la produse ${icon('arrowRight')}</a>
      </div>`;
    window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
  }

  // re-randare dacă coșul se schimbă din alt loc (alt tab sau butoane de pe recomandări)
  document.addEventListener('cart:external', render);
  document.addEventListener('cart:change', () => {
    if (!$('.cart-list', root) && !$('.order-success', root) && Cart.count() > 0) render();
  });

  render();
}

/* ---------- 8.5 Favorite (favorite.html) ---------- */
function initFavoritesPage() {
  const root = $('#favorites-root');

  const render = () => {
    const products = Favorites.ids().map(productById);
    if (!products.length) {
      root.innerHTML = `
        <div class="page-head"><h1 class="page-title">Produse favorite</h1></div>
        ${emptyStateMarkup({
          iconName: 'heart',
          title: 'Nu ai încă produse favorite',
          text: 'Apasă pe inimioara de pe orice produs ca să îl salvezi aici pentru mai târziu.',
          actionHref: 'produse.html',
          actionLabel: 'Explorează catalogul',
        })}`;
      return;
    }

    root.innerHTML = `
      <div class="page-head page-head--row">
        <div>
          <h1 class="page-title">Produse favorite <span class="page-title__count">(${products.length})</span></h1>
          <p class="page-subtitle">Produsele salvate rămân aici și după ce închizi browserul.</p>
        </div>
        <button class="btn btn--outline" type="button" data-add-all>${icon('cart')} Adaugă toate în coș</button>
      </div>
      <div class="product-grid" id="favorites-grid"></div>`;
    renderGrid($('#favorites-grid'), products, { variant: 'favorite' });
  };

  root.addEventListener('click', (e) => {
    const removeBtn = e.target.closest('[data-fav-remove]');
    if (removeBtn) {
      const id = removeBtn.dataset.favRemove;
      Favorites.remove(id);
      showToast({ type: 'fav', title: 'Eliminat de la favorite', message: productName(productById(id)) });
      return;
    }
    if (e.target.closest('[data-add-all]')) {
      const ids = Favorites.ids();
      ids.forEach((id) => Cart.add(id, 1));
      bumpBadge('[data-cart-count]');
      showToast({
        title: 'Produse adăugate în coș',
        message: ids.length === 1 ? '1 produs' : `${ids.length} produse`,
        action: { href: 'cos.html', label: 'Vezi coșul' },
      });
    }
  });

  document.addEventListener('favorites:change', render);
  document.addEventListener('favorites:external', render);
  render();
}

/* ---------- 8.6 Cont (cont.html) ---------- */
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/* Afișează / șterge mesajul de eroare de sub un câmp */
function setFieldError(input, message) {
  const field = input.closest('.field');
  const error = field && $('.field__error', field);
  input.setAttribute('aria-invalid', message ? 'true' : 'false');
  if (field) field.classList.toggle('has-error', !!message);
  if (error) error.textContent = message || '';
}

function validateFields(rules) {
  let firstInvalid = null;
  rules.forEach(({ input, check }) => {
    const message = check(input.value);
    setFieldError(input, message);
    if (message && !firstInvalid) firstInvalid = input;
  });
  if (firstInvalid) firstInvalid.focus();
  return !firstInvalid;
}

function bindPasswordToggles(root) {
  $$('[data-toggle-password]', root).forEach((btn) => {
    btn.addEventListener('click', () => {
      const input = $(`#${btn.dataset.togglePassword}`);
      const show = input.type === 'password';
      input.type = show ? 'text' : 'password';
      btn.innerHTML = icon(show ? 'eyeOff' : 'eye');
      btn.setAttribute('aria-label', show ? 'Ascunde parola' : 'Arată parola');
      btn.setAttribute('aria-pressed', String(show));
    });
  });
}

function initAccountPage() {
  const root = $('#account-root');

  const demoNotice = `
    <p class="demo-note">${icon('info')}<span><strong>Cont demonstrativ.</strong> Datele se salvează doar în acest browser (localStorage), necriptat —
    nu sunt sincronizate pe alte dispozitive. Nu folosi o parolă pe care o ai la alte conturi.</span></p>`;

  const passwordField = (id, label, autocomplete) => `
    <div class="field">
      <label class="field__label" for="${id}">${label}</label>
      <div class="field__control field__control--password">
        <input class="input" id="${id}" name="password" type="password" autocomplete="${autocomplete}" required minlength="6">
        <button class="field__toggle" type="button" data-toggle-password="${id}" aria-label="Arată parola" aria-pressed="false">${icon('eye')}</button>
      </div>
      <p class="field__error" aria-live="polite"></p>
    </div>`;

  const renderAuth = (mode = 'login') => {
    root.innerHTML = `
      <div class="auth-wrap">
        <div class="auth-intro">
          <span class="eyebrow">Contul meu MKTech</span>
          <h1 class="page-title">Bine ai venit!</h1>
          <p class="page-subtitle">Autentifică-te sau creează un cont nou ca să vezi rapid coșul, favoritele și detaliile tale.</p>
          <ul class="auth-benefits">
            <li>${icon('heart')}<span>Produsele favorite, mereu la îndemână</span></li>
            <li>${icon('cart')}<span>Coșul rămâne salvat între vizite</span></li>
            <li>${icon('user')}<span>Mesaj personalizat la finalizarea comenzii</span></li>
          </ul>
        </div>

        <div class="auth-card">
          <div class="tabs" role="tablist" aria-label="Autentificare sau cont nou">
            <button class="tabs__tab" type="button" role="tab" id="tab-login" aria-controls="panel-login" aria-selected="${mode === 'login'}">Autentificare</button>
            <button class="tabs__tab" type="button" role="tab" id="tab-register" aria-controls="panel-register" aria-selected="${mode === 'register'}">Cont nou</button>
          </div>

          <form class="auth-form" id="panel-login" role="tabpanel" aria-labelledby="tab-login" novalidate ${mode === 'login' ? '' : 'hidden'}>
            <div class="field">
              <label class="field__label" for="login-email">Email</label>
              <input class="input" id="login-email" name="email" type="email" autocomplete="email" required placeholder="nume@exemplu.ro">
              <p class="field__error" aria-live="polite"></p>
            </div>
            ${passwordField('login-password', 'Parolă', 'current-password')}
            <button class="btn btn--primary btn--lg btn--block" type="submit">Intră în cont</button>
            <p class="auth-switch">Nu ai cont? <button type="button" class="link-btn" data-switch="register">Creează unul acum</button></p>
          </form>

          <form class="auth-form" id="panel-register" role="tabpanel" aria-labelledby="tab-register" novalidate ${mode === 'register' ? '' : 'hidden'}>
            <div class="field">
              <label class="field__label" for="register-name">Nume</label>
              <input class="input" id="register-name" name="name" type="text" autocomplete="name" required placeholder="Prenume Nume">
              <p class="field__error" aria-live="polite"></p>
            </div>
            <div class="field">
              <label class="field__label" for="register-email">Email</label>
              <input class="input" id="register-email" name="email" type="email" autocomplete="email" required placeholder="nume@exemplu.ro">
              <p class="field__error" aria-live="polite"></p>
            </div>
            ${passwordField('register-password', 'Parolă (minimum 6 caractere)', 'new-password')}
            <button class="btn btn--primary btn--lg btn--block" type="submit">Creează contul</button>
            <p class="auth-switch">Ai deja cont? <button type="button" class="link-btn" data-switch="login">Autentifică-te</button></p>
          </form>

          ${demoNotice}
        </div>
      </div>`;

    const loginForm = $('#panel-login');
    const registerForm = $('#panel-register');
    const tabs = $$('.tabs__tab', root);

    const switchTo = (next) => {
      tabs.forEach((t) => t.setAttribute('aria-selected', String(t.id === `tab-${next}`)));
      loginForm.hidden = next !== 'login';
      registerForm.hidden = next !== 'register';
      $('input', next === 'login' ? loginForm : registerForm).focus();
    };
    $('#tab-login').addEventListener('click', () => switchTo('login'));
    $('#tab-register').addEventListener('click', () => switchTo('register'));
    $$('[data-switch]', root).forEach((b) => b.addEventListener('click', () => switchTo(b.dataset.switch)));
    $('.tabs', root).addEventListener('keydown', (e) => {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      const next = loginForm.hidden ? 'login' : 'register';
      switchTo(next);
      $(`#tab-${next}`).focus();
    });
    bindPasswordToggles(root);

    // curăță eroarea când utilizatorul corectează câmpul
    $$('.input', root).forEach((input) => input.addEventListener('input', () => setFieldError(input, '')));

    loginForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const email = $('#login-email');
      const password = $('#login-password');
      const valid = validateFields([
        { input: email, check: (v) => (!v.trim() ? 'Introdu adresa de email.' : !EMAIL_RE.test(v.trim()) ? 'Adresa de email nu este validă.' : '') },
        { input: password, check: (v) => (!v ? 'Introdu parola.' : '') },
      ]);
      if (!valid) return;
      const result = Auth.login(email.value, password.value);
      if (!result.ok) {
        const target = result.field === 'password' ? password : email;
        setFieldError(target, result.message);
        target.focus();
        return;
      }
      showToast({ title: `Salut, ${result.user.name.split(' ')[0]}!`, message: 'Te-ai autentificat cu succes.' });
      renderDashboard();
    });

    registerForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = $('#register-name');
      const email = $('#register-email');
      const password = $('#register-password');
      const valid = validateFields([
        { input: name, check: (v) => (v.trim().length < 2 ? 'Introdu numele tău (minimum 2 caractere).' : '') },
        { input: email, check: (v) => (!v.trim() ? 'Introdu adresa de email.' : !EMAIL_RE.test(v.trim()) ? 'Adresa de email nu este validă.' : '') },
        { input: password, check: (v) => (v.length < 6 ? 'Parola trebuie să aibă cel puțin 6 caractere.' : '') },
      ]);
      if (!valid) return;
      const result = Auth.register({ name: name.value, email: email.value, password: password.value });
      if (!result.ok) {
        setFieldError(email, result.message);
        email.focus();
        return;
      }
      showToast({ title: 'Cont creat', message: `Bine ai venit, ${result.user.name.split(' ')[0]}!` });
      renderDashboard();
    });
  };

  const renderDashboard = () => {
    const user = Auth.current();
    if (!user) {
      renderAuth();
      return;
    }
    const firstName = user.name.split(' ')[0];
    const locales = { ro: 'ro-RO', en: 'en-GB', es: 'es-ES', de: 'de-DE' };
    const since = new Date(user.createdAt).toLocaleDateString(locales[CURRENT_LANG] || 'ro-RO', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
    const cartCount = Cart.count();
    const favCount = Favorites.ids().length;

    root.innerHTML = `
      <div class="account">
        <div class="account-hero">
          <span class="account-hero__avatar" aria-hidden="true">${escapeHTML(user.name.trim().charAt(0).toUpperCase())}</span>
          <div>
            <h1 class="page-title">Salut, ${escapeHTML(firstName)}!</h1>
            <p class="page-subtitle">Ești autentificat în contul tău MKTech.</p>
          </div>
          <button class="btn btn--outline account-hero__logout" type="button" data-logout>${icon('logout')} Deconectare</button>
        </div>

        <div class="account-grid">
          <section class="account-card" aria-labelledby="acc-details">
            <h2 class="account-card__title" id="acc-details">Detaliile contului</h2>
            <dl class="account-details">
              <div><dt>Nume</dt><dd>${escapeHTML(user.name)}</dd></div>
              <div><dt>Email</dt><dd>${escapeHTML(user.email)}</dd></div>
              <div><dt>Cont creat</dt><dd>${since}</dd></div>
            </dl>
          </section>

          <a class="account-card account-card--link" href="cos.html">
            <span class="account-card__icon">${icon('cart')}</span>
            <span class="account-card__stat">${cartCount}</span>
            <span class="account-card__label">${cartCount === 1 ? 'produs în coș' : 'produse în coș'}</span>
            <span class="account-card__cta">Vezi coșul ${icon('arrowRight')}</span>
          </a>

          <a class="account-card account-card--link" href="favorite.html">
            <span class="account-card__icon account-card__icon--accent">${icon('heart')}</span>
            <span class="account-card__stat">${favCount}</span>
            <span class="account-card__label">${favCount === 1 ? 'produs favorit' : 'produse favorite'}</span>
            <span class="account-card__cta">Vezi favoritele ${icon('arrowRight')}</span>
          </a>
        </div>

        ${demoNotice}
      </div>`;

    $('[data-logout]', root).addEventListener('click', () => {
      Auth.logout();
      showToast({ type: 'info', title: 'Te-ai deconectat', message: 'Te așteptăm înapoi!' });
      renderAuth();
    });
  };

  renderDashboard();
}

/* ---------- 8.7 Contact (contact.html) — „Trimite-ne un mesaj” ----------
   - Mesajul se salvează în Supabase, tabela „mesaje” (nume, email, mesaj, created_at).
   - Dacă CONFIG.contactFormEndpoint conține un link Formspree, mesajul se trimite
     și acolo, ca să ajungă pe email. Dacă e gol, rămâne doar salvarea în Supabase.
   - Anti-spam: câmp ascuns (honeypot) și maximum un mesaj la 30 de secunde. */
const CONTACT_PAUZA_MS = 30000;
const CONTACT_ULTIMUL_KEY = 'mktech_ultimul_mesaj';

function initContactPage() {
  const form = $('#contact-form');
  if (!form) return;
  const success = $('#contact-success');
  const submitBtn = $('[type="submit"]', form);
  const name = $('#contact-name');
  const email = $('#contact-email');
  const message = $('#contact-message');
  const acord = $('#contact-acord');
  const honeypot = $('#contact-website');
  const status = $('#contact-status');
  const counter = $('#contact-message-count');
  const formspree = /^https:\/\/formspree\.io\/\S+$/.test(String(CONFIG.contactFormEndpoint || '').trim())
    ? CONFIG.contactFormEndpoint.trim()
    : '';

  const arataStatus = (text) => {
    status.textContent = text || '';
    status.hidden = !text;
  };

  [name, email, message].forEach((input) => input.addEventListener('input', () => setFieldError(input, '')));
  acord.addEventListener('change', () => setFieldError(acord, ''));
  if (counter) {
    const updateCount = () => (counter.textContent = `${message.value.length} / ${message.maxLength}`);
    message.addEventListener('input', updateCount);
    updateCount();
  }

  const arataSucces = (prenume) => {
    $('[data-success-title]', success).textContent = prenume ? `Mulțumim, ${prenume}!` : 'Mulțumim!';
    form.hidden = true;
    success.hidden = false;
    success.focus();
    form.reset();
    arataStatus('');
  };

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    arataStatus('');
    const valid = validateFields([
      { input: name, check: (v) => (v.trim().length < 2 ? 'Introdu numele tău.' : '') },
      { input: email, check: (v) => (!v.trim() ? 'Introdu adresa de email.' : !EMAIL_RE.test(v.trim()) ? 'Adresa de email nu este validă.' : '') },
      { input: message, check: (v) => (v.trim().length < 10 ? 'Mesajul trebuie să aibă cel puțin 10 caractere.' : '') },
      { input: acord, check: () => (acord.checked ? '' : 'Bifează acordul cu Politica de confidențialitate.') },
    ]);
    if (!valid) return;

    const prenume = name.value.trim().split(/\s+/)[0];
    if (honeypot && honeypot.value) {
      arataSucces(prenume); // robot: nu trimitem nimic
      return;
    }

    const ultimul = Number(storage.get(CONTACT_ULTIMUL_KEY, 0)) || 0;
    if (Date.now() - ultimul < CONTACT_PAUZA_MS) {
      arataStatus('Ai trimis deja un mesaj. Mai așteaptă 30 de secunde înainte de următorul.');
      return;
    }

    const rand = {
      nume: name.value.trim().slice(0, 100),
      email: email.value.trim().slice(0, 254),
      mesaj: message.value.trim().slice(0, 1000),
    };

    submitBtn.disabled = true;
    submitBtn.classList.add('is-loading');
    try {
      await MKDB.insert('mesaje', rand);
    } catch (err) {
      submitBtn.disabled = false;
      submitBtn.classList.remove('is-loading');
      arataStatus('Mesajul nu a putut fi trimis. Încearcă din nou sau scrie-ne la mktech2026@yahoo.com.');
      return;
    }

    storage.set(CONTACT_ULTIMUL_KEY, Date.now());

    /* opțional: copie pe email prin Formspree (mesajul e deja salvat, deci o eroare aici nu contează) */
    if (formspree) {
      try {
        await fetch(formspree, {
          method: 'POST',
          headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
          body: JSON.stringify({ ...rand, _subject: `Mesaj nou de pe site-ul MKTech — ${rand.nume}` }),
        });
      } catch (err) {
        /* mesajul rămâne salvat în Supabase */
      }
    }

    submitBtn.disabled = false;
    submitBtn.classList.remove('is-loading');
    arataSucces(prenume);
  });

  $('[data-contact-again]', success).addEventListener('click', () => {
    success.hidden = true;
    form.hidden = false;
    if (counter) counter.textContent = `0 / ${message.maxLength}`;
    name.focus();
  });
}

/* ---------- 8.8 Organigrama (secțiune în despre.html) ----------
   ATENȚIE: organigrama este acum o IMAGINE pusă direct în despre.html
   (imagini/organigrama.png), deci codul de mai jos nu mai desenează nimic.
   L-am păstrat (împreună cu datele din ORGANIGRAMA) pentru cazul în care
   vrei să revii la varianta desenată din cod: e de ajuns să pui înapoi
   <div id="org-chart"></div> în despre.html, în locul imaginii. */
function initAboutPage() {
  const root = $('#org-chart');
  if (!root) return;

  const people = (membri) => `<ul class="org-people">${membri.map((m) => `<li>${fillText(m)}</li>`).join('')}</ul>`;

  /* un birou: cutia lui + (dacă are) birourile din subordinea lui, legate cu linie */
  const officeCard = (birou, sub = false) => `
    <article class="org-office${sub ? ' org-office--sub' : ''}">
      <h3 class="org-office__title">${escapeHTML(birou.titlu)}</h3>
      ${birou.detaliu ? `<p class="org-office__detail">${escapeHTML(birou.detaliu)}</p>` : ''}
      ${people(birou.membri)}
    </article>`;

  const officeGroup = (birou) => `
    <div class="org-office-group">
      ${officeCard(birou)}
      ${
        birou.subordonate && birou.subordonate.length
          ? `<div class="org-suboffices">${birou.subordonate.map((sub) => officeCard(sub, true)).join('')}</div>`
          : ''
      }
    </div>`;

  /* nivelurile de conducere: AGA → CA → MG */
  const leadership = ORGANIGRAMA.conducere
    .map(
      (nivel) => `
      <article class="org-box org-box--lead">
        <span class="org-box__role">${escapeHTML(nivel.rol)}</span>
        ${nivel.detaliu ? `<span class="org-box__detail">${escapeHTML(nivel.detaliu)}</span>` : ''}
        ${people(nivel.membri)}
      </article>`
    )
    .join('');

  /* cele trei direcții, fiecare cu birourile ei */
  const branches = ORGANIGRAMA.departamente
    .map(
      (dep) => `
      <div class="org-chart__branch">
        <article class="org-box org-box--manager">
          ${dep.icon ? `<span class="org-box__icon">${icon(dep.icon)}</span>` : ''}
          <span class="org-box__role">${escapeHTML(dep.rol)}</span>
          <span class="org-box__name">${fillText(dep.nume)}</span>
        </article>
        ${
          dep.birouri && dep.birouri.length
            ? `<div class="org-offices">${dep.birouri.map(officeGroup).join('')}</div>`
            : ''
        }
      </div>`
    )
    .join('');

  root.innerHTML = `
    <div class="org-chart">
      <p class="org-chart__company">F.E. MK Tech S.R.L.</p>
      <div class="org-chart__lead">${leadership}</div>
      <div class="org-chart__branches">${branches}</div>
    </div>`;
}

/* ---------- 8.8b Reduceri (reduceri.html) ----------
   Afișează doar produsele care au deja preț redus în catalogul PRODUCTS. */
function initDealsPage() {
  const root = $('#deals-root');
  if (!root) return;
  const deals = PRODUCTS.filter((p) => p.oldPrice);

  if (!deals.length) {
    root.innerHTML = `<p class="empty-note">Momentan nu există produse la reducere.</p>`;
    return;
  }

  root.innerHTML = '<div class="product-grid" id="deals-page-grid"></div>';
  renderGrid($('#deals-page-grid'), deals);
}

/* ---------- 8.9 Noutăți (noutati.html) ----------
   Știrile se completează în NOUTATI, sus în acest fișier (secțiunea 1B). */
function initNewsPage() {
  const root = $('#news-root');
  if (!root) return;

  if (!NOUTATI.length) {
    root.innerHTML = emptyStateMarkup({
      iconName: 'news',
      title: 'Nicio noutate deocamdată',
      text: 'Revino curând: aici vom publica noutățile firmei MKTech.',
      actionHref: 'produse.html',
      actionLabel: 'Vezi produsele',
    });
    return;
  }

  /* textul știrii: linkurile se scriu [text](pagina.html) */
  const newsText = (text) =>
    escapeHTML(text).replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, '<a href="$2">$1</a>');

  root.innerHTML = `
    <div class="news-list">
      ${NOUTATI.map(
        (item) => `
        <article class="news-card">
          ${
            item.imagine
              ? `<p class="news-card__media">
                  <img src="${imgPath(item.imagine)}" alt="" width="1600" height="900" loading="lazy" onerror="newsImageFallback(this)">
                </p>`
              : ''
          }
          <div class="news-card__body">
            <p class="news-card__date">${icon('calendar')}<span>${fillText(localizedField(item, 'data'))}</span></p>
            <h2 class="news-card__title">${fillText(localizedField(item, 'titlu'))}</h2>
            <p class="news-card__text">${newsText(localizedField(item, 'text'))}</p>
          </div>
        </article>`
      ).join('')}
    </div>`;
}

/* ---------- 8.10 Listă de prețuri (lista-preturi.html) ----------
   Se construiește din catalogul PRODUCTS — nu există prețuri scrise a doua oară.
   Pagina are și stiluri de print (@media print în style.css). */
function initPriceListPage() {
  const root = $('#pricelist-root');
  if (!root) return;

  const rows = (catId) =>
    productsInCategory(catId)
      .map(
        (p) => `
        <tr>
          <td class="pricelist-table__name"><a href="produs.html?id=${p.id}">${escapeHTML(productName(p))}</a></td>
          <td class="pricelist-table__code">${escapeHTML(p.cod || p.id.toUpperCase())}</td>
          <td class="pricelist-table__price">
            ${p.oldPrice ? `<s>${formatPrice(p.oldPrice)}</s>` : ''}
            <strong${p.oldPrice ? ' class="is-sale"' : ''}>${formatPrice(p.price)}</strong>
          </td>
        </tr>`
      )
      .join('');

  root.innerHTML = `
    <p class="print-head" aria-hidden="true">MKTech — Listă de prețuri · ${escapeHTML(ULTIMA_ACTUALIZARE)}</p>
    ${CATEGORIES.map(
      (c) => `
      <section class="pricelist-cat" id="lista-${c.id}">
        <h2 class="pricelist-cat__title">${icon(c.icon)} ${escapeHTML(categoryName(c))}</h2>
        <div class="table-scroll">
        <table class="pricelist-table">
          <thead>
            <tr><th scope="col">Produs</th><th scope="col">Cod produs</th><th scope="col">Preț</th></tr>
          </thead>
          <tbody>${rows(c.id)}</tbody>
        </table>
        </div>
      </section>`
    ).join('')}`;
}

/* ---------- 8.11 Galerie foto (galerie.html) + lupa pentru imagini ----------
   Pozele sunt imagini/echipa1…5 și imagini/poza1.png … poza20.png (numărul: CONFIG.galleryCount).
   Se afișează DOAR pozele care există: o poză care nu se încarcă e scoasă din grilă și din lupă. */

/* poză lipsă într-o galerie / organigramă → elementul dispare complet
   (încercăm întâi și varianta .jpg / .png a fișierului) */
function zoomImageFallback(img) {
  const src = img.getAttribute('src') || '';
  if (!img.dataset.altExt && /\.(png|jpg)$/.test(src)) {
    img.dataset.altExt = '1';
    const alt = src.endsWith('.png') ? src.replace(/\.png$/, '.jpg') : src.replace(/\.jpg$/, '.png');
    img.src = alt;
    const frame = img.closest('[data-zoom]');
    if (frame) frame.dataset.zoom = alt;
    return;
  }
  const frame = img.closest('[data-zoom]');
  const removeSel = frame && frame.dataset.zoomRemove;
  if (removeSel) $$(removeSel).forEach((el) => el.remove());
  else (frame || img).remove();
  const pair = $('.org-pair');
  if (pair) pair.classList.toggle('org-pair--single', pair.children.length <= 2);
  const grid = $('#gallery-root .photo-grid');
  if (grid && !grid.children.length) grid.hidden = true;
}

/* Lupa (lightbox): o singură fereastră, folosită de toate paginile */
const Lightbox = {
  items: [],
  index: 0,
  el: null,

  build() {
    if (this.el) return;
    document.body.insertAdjacentHTML(
      'beforeend',
      `<div class="lightbox" hidden role="dialog" aria-modal="true" aria-label="Imagine mărită">
        <button class="lightbox__close" type="button" aria-label="Închide">${icon('close')}</button>
        <button class="lightbox__nav lightbox__nav--prev" type="button" aria-label="Imaginea anterioară">${icon('chevronLeft')}</button>
        <figure class="lightbox__figure">
          <img class="lightbox__img" src="" alt="">
          <figcaption class="lightbox__counter" aria-live="polite"></figcaption>
        </figure>
        <button class="lightbox__nav lightbox__nav--next" type="button" aria-label="Imaginea următoare">${icon('chevronRight')}</button>
      </div>`
    );
    this.el = $('.lightbox');
    $('.lightbox__close', this.el).addEventListener('click', () => this.close());
    $('.lightbox__nav--prev', this.el).addEventListener('click', () => this.show(this.index - 1));
    $('.lightbox__nav--next', this.el).addEventListener('click', () => this.show(this.index + 1));
    this.el.addEventListener('click', (e) => {
      if (e.target === this.el) this.close(); // click în afara imaginii
    });
    document.addEventListener('keydown', (e) => {
      if (this.el.hidden) return;
      if (e.key === 'Escape') this.close();
      if (e.key === 'ArrowLeft') this.show(this.index - 1);
      if (e.key === 'ArrowRight') this.show(this.index + 1);
    });
  },

  open(items, startIndex = 0) {
    if (!items.length) return;
    this.build();
    this.items = items;
    this.el.hidden = false;
    document.body.classList.add('nav-locked');
    this.show(startIndex);
    $('.lightbox__close', this.el).focus();
  },

  show(i) {
    const total = this.items.length;
    this.index = (i + total) % total;
    const item = this.items[this.index];
    const img = $('.lightbox__img', this.el);
    img.src = item.src;
    img.alt = item.alt || '';
    $('.lightbox__counter', this.el).textContent = total > 1 ? `${this.index + 1} / ${total}` : '';
    this.el.classList.toggle('lightbox--single', total < 2);
  },

  close() {
    if (!this.el) return;
    this.el.hidden = true;
    document.body.classList.remove('nav-locked');
  },
};

/* imaginile marcate cu data-zoom se deschid în lupă (ex. organigramele, galeria).
   Lista se citește la fiecare click, deci pozele scoase din pagină nu mai apar
   nici în lupă, iar contorul („2 / 5”) se adaptează singur. */
function initZoomImages() {
  if (document.body.dataset.zoomReady) return;
  document.body.dataset.zoomReady = '1';
  document.addEventListener('click', (e) => {
    const frame = e.target.closest('[data-zoom]');
    if (!frame || !frame.isConnected) return;
    const available = $$('[data-zoom]').filter((f) => $('img', f) && !f.classList.contains('is-empty'));
    if (!available.includes(frame)) return;
    Lightbox.open(
      available.map((f) => ({ src: f.dataset.zoom, alt: f.dataset.zoomAlt || '' })),
      available.indexOf(frame)
    );
  });
}

function initGalleryPage() {
  const root = $('#gallery-root');
  if (!root) return;

  /* întâi pozele echipei (echipa1…5), apoi restul galeriei (poza1…poza20) */
  const fisiere = [
    ...Array.from({ length: CONFIG.teamPhotoCount }, (_, i) => `echipa${i + 1}.png`),
    ...Array.from({ length: CONFIG.galleryCount }, (_, i) => `poza${i + 1}.png`),
  ];

  root.innerHTML = `
    <div class="photo-grid">
      ${fisiere
        .map(
          (fisier, i) => `
        <button class="photo-item" type="button" data-zoom="${imgPath(fisier)}" data-zoom-alt="Echipa MKTech — fotografia ${i + 1}">
          <img src="${imgPath(fisier)}" alt="Echipa MKTech — fotografia ${i + 1}" width="800" height="800" ${i < 4 ? '' : 'loading="lazy" '}onerror="zoomImageFallback(this)">
        </button>`
        )
        .join('')}
    </div>`;

  initZoomImages();
}

/* =====================================================================
   10. STOC, TVA, SUPABASE, RECENZII, NEWSLETTER, VIDEO, FAQ, ASISTENT
   ===================================================================== */

/* Text care conține numere sau formatări diferite pe limbi (ex. „4,5 din 5”):
   primește variantele { ro, en, es, de } și o întoarce pe cea a limbii curente. */
function pick(variants) {
  return variants[CURRENT_LANG] || variants.ro;
}

const LOCALES = { ro: 'ro-RO', en: 'en-GB', es: 'es-ES', de: 'de-DE' };

/* ---------- 10.1 Stoc ----------
   Fiecare produs din PRODUCTS are câmpul `stoc` (număr). Afișare:
   > 3 → „● În stoc” (verde) · 1–3 → „Stoc limitat” (portocaliu) · 0 → „Stoc epuizat” (gri).
   La stoc 0 butonul de coș e dezactivat, iar produsul nu apare în formularul de comandă. */
const stocProdus = (p) => (typeof p.stoc === 'number' && p.stoc >= 0 ? Math.floor(p.stoc) : 10);
const inStock = (p) => stocProdus(p) > 0;

function stockBadgeMarkup(p, cls = '') {
  const n = stocProdus(p);
  if (n === 0) return `<p class="stock-badge stock-badge--out ${cls}">Stoc epuizat</p>`;
  if (n <= 3) return `<p class="stock-badge stock-badge--low ${cls}">Stoc limitat</p>`;
  return `<p class="stock-badge stock-badge--in ${cls}"><span class="stock-badge__dot" aria-hidden="true">●</span> <span>În stoc</span></p>`;
}

/* Bifa de acord din coș și din formularul de comandă (linkurile se deschid în aceeași fereastră) */
function acordTermeniMarkup() {
  return 'Sunt de acord cu <a href="termeni.html">Termenii și condițiile</a> și cu <a href="confidentialitate.html">Politica de confidențialitate</a>.';
}

/* ---------- 10.2 Supabase (fără bibliotecă: API-ul REST, prin fetch) ----------
   Folosește aceleași chei ca formularul de comandă (config.js → SUPABASE_URL, SUPABASE_ANON_KEY).
   Tabelele `mesaje`, `recenzii`, `abonati` se creează cu supabase-final.sql.
   Până rulezi SQL-ul, cererile eșuează „curat”: fiecare secțiune își afișează mesajul ei. */
const MKDB = {
  config() {
    if (typeof MKTECH_CONFIG !== 'object' || !MKTECH_CONFIG) return null;
    const url = String(MKTECH_CONFIG.SUPABASE_URL || '').trim().replace(/\/+$/, '');
    const key = String(MKTECH_CONFIG.SUPABASE_ANON_KEY || '').trim();
    if (!/^https:\/\//.test(url) || !key || key.startsWith('PUNE_AICI')) return null;
    return { url, key };
  },

  async request(table, { method = 'GET', query = '', body = null, prefer = '' } = {}) {
    const cfg = this.config();
    if (!cfg) {
      const err = new Error('Supabase neconfigurat');
      err.code = 'neconfigurat';
      throw err;
    }
    const headers = { apikey: cfg.key, Authorization: `Bearer ${cfg.key}` };
    if (body) headers['Content-Type'] = 'application/json';
    if (prefer) headers.Prefer = prefer;

    const controller = typeof AbortController === 'function' ? new AbortController() : null;
    const timer = controller ? setTimeout(() => controller.abort(), 12000) : null;
    try {
      const res = await fetch(`${cfg.url}/rest/v1/${table}${query ? `?${query}` : ''}`, {
        method,
        headers,
        body: body ? JSON.stringify(body) : undefined,
        signal: controller ? controller.signal : undefined,
      });
      if (!res.ok) {
        let info = {};
        try {
          info = await res.json();
        } catch (e) {
          /* răspuns fără JSON */
        }
        const err = new Error(info.message || `HTTP ${res.status}`);
        err.status = res.status;
        err.code = info.code || '';
        throw err;
      }
      if (method !== 'GET' || res.status === 204) return null;
      return await res.json();
    } finally {
      if (timer) clearTimeout(timer);
    }
  },

  insert(table, row) {
    return this.request(table, { method: 'POST', body: row, prefer: 'return=minimal' });
  },

  select(table, query) {
    return this.request(table, { query });
  },
};

/* ---------- 10.3 Stele și rating ---------- */
function formatRating(value) {
  const rotunjit = Math.round(value * 10) / 10;
  return rotunjit.toLocaleString(LOCALES[CURRENT_LANG] || 'ro-RO', {
    minimumFractionDigits: rotunjit % 1 ? 1 : 0,
    maximumFractionDigits: 1,
  });
}

function reviewsCountText(n) {
  return pick({
    ro: n === 1 ? '1 recenzie' : n % 100 >= 20 || n === 0 ? `${n} de recenzii` : `${n} recenzii`,
    en: n === 1 ? '1 review' : `${n} reviews`,
    es: n === 1 ? '1 reseña' : `${n} reseñas`,
    de: n === 1 ? '1 Bewertung' : `${n} Bewertungen`,
  });
}

function ratingLabel(value) {
  const v = formatRating(value);
  return pick({ ro: `${v} din 5 stele`, en: `${v} out of 5 stars`, es: `${v} de 5 estrellas`, de: `${v} von 5 Sternen` });
}

/* 5 stele, umplute proporțional cu nota (ex. 4,5 → patru stele și jumătate) */
function starsMarkup(value, cls = '') {
  const pct = Math.max(0, Math.min(100, (value / 5) * 100));
  return `<span class="stars ${cls}" role="img" aria-label="${escapeHTML(ratingLabel(value))}">
    <span class="stars__base" aria-hidden="true">★★★★★</span><span class="stars__fill" style="width:${pct}%" aria-hidden="true">★★★★★</span>
  </span>`;
}

/* rezumatul notelor pentru carduri: { produs_id: { suma, numar } } */
let RATINGS = null;
const RATINGS_CACHE_KEY = 'mktech_rating_cache';

function cardRatingMarkup(id) {
  const r = RATINGS && RATINGS[id];
  if (!r || !r.numar) return '';
  const medie = r.suma / r.numar;
  return `<p class="card-rating">${starsMarkup(medie, 'stars--sm')}<span class="card-rating__count">(${r.numar})</span></p>`;
}

function decorateCardRatings() {
  if (!RATINGS) return;
  $$('.product-card[data-product]').forEach((card) => {
    if ($('.card-rating', card)) return;
    const html = cardRatingMarkup(card.dataset.product);
    const title = $('.product-card__title', card);
    if (html && title) title.insertAdjacentHTML('afterend', html);
  });
}

/* Stelele de pe carduri apar doar dacă produsul are recenzii.
   Rezumatul se citește o dată și se ține 5 minute în sessionStorage. */
async function loadCardRatings() {
  if (!$('.product-card') || !MKDB.config()) return;
  try {
    const cache = JSON.parse(sessionStorage.getItem(RATINGS_CACHE_KEY) || 'null');
    if (cache && Date.now() - cache.t < 5 * 60 * 1000) {
      RATINGS = cache.data;
      decorateCardRatings();
      return;
    }
  } catch (e) {
    /* sessionStorage indisponibil */
  }
  try {
    const randuri = await MKDB.select('recenzii', 'select=produs_id,stele&limit=10000');
    const map = {};
    (randuri || []).forEach((r) => {
      if (!map[r.produs_id]) map[r.produs_id] = { suma: 0, numar: 0 };
      map[r.produs_id].suma += Number(r.stele) || 0;
      map[r.produs_id].numar += 1;
    });
    RATINGS = map;
    try {
      sessionStorage.setItem(RATINGS_CACHE_KEY, JSON.stringify({ t: Date.now(), data: map }));
    } catch (e) {}
    decorateCardRatings();
  } catch (e) {
    /* tabela nu există încă sau nu e internet — cardurile rămân fără stele */
  }
}

/* ---------- 10.4 Recenzii pe produs.html ----------
   Supabase, tabela `recenzii` (produs_id, nume, stele, text, created_at).
   Textul e afișat escapat (fără HTML), o singură recenzie per produs per dispozitiv. */
const REVIEWS_SENT_KEY = 'mktech_recenzii_trimise';

function initProductReviews(p) {
  const root = $('[data-product-reviews]');
  if (!root) return;
  const trimise = () => {
    const v = storage.get(REVIEWS_SENT_KEY, []);
    return Array.isArray(v) ? v : [];
  };

  root.innerHTML = `
    <div class="section-head">
      <div>
        <h2 class="section-title" id="reviews-title">Recenzii</h2>
        <p class="reviews__summary" data-reviews-summary hidden></p>
      </div>
    </div>
    <div class="reviews__layout">
      <div class="reviews__list" data-reviews-list aria-live="polite">
        <p class="reviews__note">Se încarcă recenziile…</p>
      </div>
      <div class="reviews__aside" data-reviews-aside></div>
    </div>`;

  const list = $('[data-reviews-list]', root);
  const aside = $('[data-reviews-aside]', root);
  const summary = $('[data-reviews-summary]', root);
  const topSummary = $('[data-rating-summary]');

  const formMarkup = () => `
    <form class="review-form" novalidate data-review-form>
      <h3 class="review-form__title">Scrie o recenzie</h3>
      <div class="field">
        <label class="field__label" for="review-name">Nume</label>
        <input class="input" id="review-name" type="text" autocomplete="name" maxlength="60" placeholder="Prenume Nume">
        <p class="field__error" aria-live="polite"></p>
      </div>
      <div class="field">
        <fieldset class="star-input" id="review-stars">
          <legend class="field__label">Nota ta</legend>
          <div class="star-input__row">
            ${[1, 2, 3, 4, 5]
              .map(
                (n) => `<input class="star-input__radio visually-hidden" type="radio" name="review-stele" id="review-star-${n}" value="${n}">
              <label class="star-input__star" for="review-star-${n}" data-star="${n}"><span aria-hidden="true">★</span><span class="visually-hidden">${n === 1 ? '1 stea' : `${n} stele`}</span></label>`
              )
              .join('')}
          </div>
        </fieldset>
        <p class="field__error" aria-live="polite"></p>
      </div>
      <div class="field">
        <label class="field__label" for="review-text">Recenzia ta</label>
        <textarea class="input" id="review-text" rows="4" maxlength="500" placeholder="Ce părere ai despre produs?"></textarea>
        <p class="field__error" aria-live="polite"></p>
        <p class="field__hint"><span data-review-count>0 / 500</span></p>
      </div>
      <input class="honeypot" type="text" id="review-website" tabindex="-1" autocomplete="off" aria-hidden="true">
      <button class="btn btn--primary btn--block" type="submit">${icon('check')}<span class="btn__label">Trimite recenzia</span></button>
      <p class="form-status" data-review-status role="alert" hidden></p>
    </form>`;

  const dejaTrimisMarkup = () =>
    `<p class="reviews__thanks">${icon('check')}<span>Ai trimis deja o recenzie pentru acest produs. Mulțumim!</span></p>`;

  const reviewMarkup = (r) => {
    let data = '';
    try {
      data = new Date(r.created_at).toLocaleDateString(LOCALES[CURRENT_LANG] || 'ro-RO', { day: 'numeric', month: 'long', year: 'numeric' });
    } catch (e) {}
    const stele = Math.max(1, Math.min(5, Number(r.stele) || 0));
    return `
      <article class="review">
        <header class="review__head">
          <strong class="review__name" translate="no">${escapeHTML(String(r.nume || '').slice(0, 60))}</strong>
          ${starsMarkup(stele, 'stars--sm')}
          ${data ? `<time class="review__date" datetime="${escapeHTML(r.created_at)}">${escapeHTML(data)}</time>` : ''}
        </header>
        <p class="review__text" translate="no">${escapeHTML(String(r.text || '').slice(0, 500))}</p>
      </article>`;
  };

  const afiseaza = (randuri) => {
    const numar = randuri.length;
    if (!numar) {
      list.innerHTML = '<p class="reviews__note reviews__note--empty">Încă nu există recenzii. Fii primul care spune părerea!</p>';
      summary.hidden = true;
      if (topSummary) topSummary.hidden = true;
      return;
    }
    const medie = randuri.reduce((s, r) => s + (Number(r.stele) || 0), 0) / numar;
    const text = `${pick({ ro: `${formatRating(medie)} din 5`, en: `${formatRating(medie)} out of 5`, es: `${formatRating(medie)} de 5`, de: `${formatRating(medie)} von 5` })} · ${reviewsCountText(numar)}`;
    summary.innerHTML = `${starsMarkup(medie)}<span>${escapeHTML(text)}</span>`;
    summary.hidden = false;
    if (topSummary) {
      topSummary.innerHTML = `${starsMarkup(medie, 'stars--sm')}<span>${escapeHTML(text)}</span>`;
      topSummary.hidden = false;
    }
    list.innerHTML = randuri.map(reviewMarkup).join('');
  };

  const leagaFormularul = () => {
    const form = $('[data-review-form]', aside);
    if (!form) return;
    const nume = $('#review-name', form);
    const text = $('#review-text', form);
    const fieldset = $('#review-stars', form);
    const radios = $$('.star-input__radio', form);
    const stars = $$('.star-input__star', form);
    const count = $('[data-review-count]', form);
    const status = $('[data-review-status]', form);
    const btn = $('[type="submit"]', form);

    const nota = () => {
      const ales = radios.find((r) => r.checked);
      return ales ? Number(ales.value) : 0;
    };
    const coloreaza = (n) => stars.forEach((s) => s.classList.toggle('is-on', Number(s.dataset.star) <= n));
    radios.forEach((r) =>
      r.addEventListener('change', () => {
        coloreaza(nota());
        setFieldError(fieldset, '');
      })
    );
    stars.forEach((s) => {
      s.addEventListener('mouseenter', () => coloreaza(Number(s.dataset.star)));
      s.addEventListener('mouseleave', () => coloreaza(nota()));
    });
    text.addEventListener('input', () => {
      count.textContent = `${text.value.length} / 500`;
      setFieldError(text, '');
    });
    nume.addEventListener('input', () => setFieldError(nume, ''));

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      status.hidden = true;
      const n = nota();
      const valoareNume = nume.value.trim();
      const valoareText = text.value.trim();
      const erori = [
        [nume, valoareNume.length < 2 || valoareNume.length > 60 ? 'Introdu numele tău (2–60 de caractere).' : ''],
        [fieldset, n < 1 || n > 5 ? 'Alege o notă de la 1 la 5 stele.' : ''],
        [text, valoareText.length < 10 || valoareText.length > 500 ? 'Recenzia trebuie să aibă între 10 și 500 de caractere.' : ''],
      ];
      erori.forEach(([el, msg]) => setFieldError(el, msg));
      const prima = erori.find(([, msg]) => msg);
      if (prima) {
        (prima[0] === fieldset ? radios[0] : prima[0]).focus();
        return;
      }
      if ($('#review-website', form).value) return; // robot
      if (trimise().includes(p.id)) {
        aside.innerHTML = dejaTrimisMarkup();
        return;
      }

      btn.disabled = true;
      btn.classList.add('is-loading');
      try {
        await MKDB.insert('recenzii', { produs_id: p.id, nume: valoareNume, stele: n, text: valoareText });
      } catch (err) {
        btn.disabled = false;
        btn.classList.remove('is-loading');
        status.textContent = 'Recenzia nu a putut fi trimisă. Încearcă din nou mai târziu.';
        status.hidden = false;
        return;
      }
      storage.set(REVIEWS_SENT_KEY, [...trimise(), p.id]);
      try {
        sessionStorage.removeItem(RATINGS_CACHE_KEY);
      } catch (err2) {}
      aside.innerHTML = `<p class="reviews__thanks">${icon('check')}<span>Mulțumim! Recenzia ta a fost publicată.</span></p>`;
      incarca();
    });
  };

  async function incarca() {
    try {
      const randuri = await MKDB.select(
        'recenzii',
        `select=nume,stele,text,created_at&produs_id=eq.${encodeURIComponent(p.id)}&order=created_at.desc&limit=200`
      );
      afiseaza(Array.isArray(randuri) ? randuri : []);
      return true;
    } catch (e) {
      list.innerHTML = '<p class="reviews__note reviews__note--error">Recenziile nu pot fi încărcate momentan.</p>';
      summary.hidden = true;
      return false;
    }
  }

  incarca().then((ok) => {
    if (!ok) return; // fără bază de date, nu afișăm nici formularul
    if (aside.innerHTML.trim()) return;
    aside.innerHTML = trimise().includes(p.id) ? dejaTrimisMarkup() : formMarkup();
    leagaFormularul();
  });
}

/* ---------- 10.5 Newsletter (footer, pe toate paginile) ----------
   Supabase, tabela `abonati` (email unic, created_at). */
function newsletterMarkup() {
  return `
  <section class="newsletter" aria-labelledby="newsletter-title">
    <div class="container newsletter__inner">
      <div class="newsletter__intro">
        <span class="newsletter__icon">${icon('mail')}</span>
        <h2 class="newsletter__title" id="newsletter-title">Abonează-te la noutăți și oferte MKTech</h2>
      </div>
      <form class="newsletter__form" novalidate data-newsletter>
        <div class="newsletter__row">
          <label class="visually-hidden" for="newsletter-email">Adresa ta de email</label>
          <input class="input newsletter__input" id="newsletter-email" type="email" autocomplete="email" maxlength="254" placeholder="Adresa ta de email">
          <button class="btn newsletter__btn" type="submit"><span class="btn__label">Abonează-mă</span></button>
        </div>
        <div class="newsletter__check">
          <label><input type="checkbox" id="newsletter-acord"> <span>Sunt de acord să primesc emailuri. Mă pot dezabona oricând.</span></label>
          <a href="confidentialitate.html">Confidențialitate</a>
        </div>
        <input class="honeypot" type="text" id="newsletter-website" tabindex="-1" autocomplete="off" aria-hidden="true">
        <p class="newsletter__msg" data-newsletter-msg role="status" aria-live="polite"></p>
      </form>
    </div>
  </section>`;
}

function initNewsletter() {
  const form = $('[data-newsletter]');
  if (!form) return;
  const email = $('#newsletter-email', form);
  const acord = $('#newsletter-acord', form);
  const msg = $('[data-newsletter-msg]', form);
  const btn = $('[type="submit"]', form);

  const spune = (text, tip = 'error') => {
    msg.textContent = text;
    msg.className = `newsletter__msg${text ? ` is-${tip}` : ''}`;
  };
  email.addEventListener('input', () => spune(''));
  acord.addEventListener('change', () => spune(''));

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const valoare = email.value.trim().toLowerCase();
    if (!EMAIL_RE.test(valoare) || valoare.length > 254) {
      spune('Introdu o adresă de email validă.');
      email.focus();
      return;
    }
    if (!acord.checked) {
      spune('Bifează acordul ca să te abonezi.');
      acord.focus();
      return;
    }
    if ($('#newsletter-website', form).value) {
      spune('Te-ai abonat cu succes. Mulțumim!', 'success'); // robot: nu salvăm nimic
      return;
    }

    btn.disabled = true;
    btn.classList.add('is-loading');
    try {
      await MKDB.insert('abonati', { email: valoare });
      spune('Te-ai abonat cu succes. Mulțumim!', 'success');
      form.reset();
    } catch (err) {
      if (err.status === 409 || err.code === '23505') {
        spune('Ești deja abonat. Mulțumim!', 'success');
        form.reset();
      } else {
        spune('Abonarea nu a reușit. Încearcă din nou mai târziu.');
      }
    } finally {
      btn.disabled = false;
      btn.classList.remove('is-loading');
    }
  });
}

/* ---------- 10.6 Spot video (pagina principală) ----------
   Apare doar dacă CONFIG.videoYoutubeId are un ID valid (11 caractere). */
function youtubeIdDin(valoare) {
  const v = String(valoare || '').trim();
  if (!v) return '';
  const m = v.match(/(?:youtu\.be\/|[?&]v=|embed\/|shorts\/)([\w-]{11})/);
  if (m) return m[1];
  return /^[\w-]{11}$/.test(v) ? v : '';
}

function initVideoSection() {
  const slot = $('#video-slot');
  if (!slot) return;
  const id = youtubeIdDin(CONFIG.videoYoutubeId);
  if (!id) {
    slot.remove();
    return;
  }
  slot.outerHTML = `
    <section class="section container video-section" aria-labelledby="video-title">
      <div class="section-head">
        <div>
          <span class="eyebrow">${icon('sparkle')} Spot video</span>
          <h2 class="section-title" id="video-title">Descoperă MKTech</h2>
        </div>
      </div>
      <div class="video-embed">
        <iframe src="https://www.youtube-nocookie.com/embed/${id}" title="Descoperă MKTech — spot video" loading="lazy"
          allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>
      </div>
    </section>`;
}

/* ---------- 10.7 Întrebări frecvente (faq.html) ----------
   Acordeonul folosește <details> (merge și fără JS). Un link de forma faq.html#retur
   deschide direct întrebarea respectivă. */
function initFaqPage() {
  if (document.body.dataset.page !== 'faq') return;
  const deschide = () => {
    const id = decodeURIComponent(window.location.hash.slice(1));
    const item = id && document.getElementById(id);
    if (item && item.tagName === 'DETAILS') {
      item.open = true;
      item.scrollIntoView({ block: 'start' });
    }
  };
  deschide();
  window.addEventListener('hashchange', deschide);
}

/* ---------- 10.8 Asistent virtual (asistent automat pe bază de reguli, fără AI) ----------
   Funcționează doar în browser, pe reguli: caută cuvinte-cheie în mesaj (fără diacritice,
   litere mici) și răspunde cu un text scurt + link spre pagina potrivită, sau recomandă
   maximum 3 produse reale din PRODUCTS. Conversația NU se trimite nicăieri; istoricul
   rămâne doar în sessionStorage (se șterge când închizi fila). */
const ASSISTANT_KEY = 'mktech_asistent';

const ASSISTANT_SUGESTII = ['Cât costă transportul?', 'Cum câștig cupoane?', 'Recomandă-mi un laptop', 'Cum returnez un produs?'];

const ASSISTANT_TEXTE = {
  bunVenit: 'Bună! Sunt asistentul automat MKTech. Alege o întrebare de mai jos sau scrie-mi ce cauți.',
  salut: 'Bună! Te pot ajuta cu informații despre produse, transport, plată, retur sau cupoane.',
  necunoscut:
    'Nu sunt sigur că am înțeles. Poți să întrebi despre produse, transport, plată, retur sau cupoane, ori să ne scrii pe pagina Contact.',
  faraProduse: 'Nu am găsit produse în stoc care să corespundă cererii. Uită-te în catalog după alte variante.',
};

/* subiectele informative, în ordinea în care sunt verificate (primul potrivit câștigă) */
const ASSISTANT_SUBIECTE = [
  {
    re: /\b(retur|returne|returnez|return|refund|rambursa|restitui|devolu|devuel|devolver|reembols|ruckgabe|zuruck|widerruf|umtausch|erstatt)/,
    text: 'Poți returna un produs în 14 zile de la primire, fără să spui motivul. Scrie-ne la mktech2026@yahoo.com cu numărul comenzii, iar banii îți revin în cel mult 14 zile.',
    links: [['retur.html', 'Livrare și retur']],
  },
  {
    re: /\b(transport|livrar|livrat|livreaz|curier|expedi|shipping|delivery|deliver|envio|entrega|versand|liefer|zustell)/,
    text: 'Transportul costă 15 lei și este gratuit pentru comenzile peste 300 lei. Comanda ajunge în 2–5 zile lucrătoare.',
    links: [['retur.html', 'Livrare și retur']],
  },
  {
    re: /\b(plata|platesc|plati|platit|ramburs\b|card|ordin de plata|payment|pay|paying|pago|pagar|pagas|zahl|bezahl)/,
    text: 'Poți plăti ramburs, la livrare, sau prin ordin de plată. Nu cerem date de card pe site.',
    links: [['termeni.html', 'Termeni și condiții']],
  },
  {
    re: /\b(garanti|warrant|guarantee|gewahrleist)/,
    text: 'Toate produsele au garanție conform legii. Durata garanției este trecută în descrierea fiecărui produs.',
    links: [['termeni.html', 'Termeni și condiții']],
  },
  {
    re: /\b(tva|vat|iva|mwst|mehrwertsteuer|taxe|taxa|tax|taxes|steuer)\b/,
    text: 'Da, toate prețurile de pe site sunt în lei și includ TVA.',
    links: [['lista-preturi.html', 'Listă de prețuri']],
  },
  {
    re: /\b(program|programul|orar|orarul|deschis|inchis|hours|opening|horario|abierto|offnungszeit|geoffnet|offnungszeiten)\b/,
    text: 'Programul nostru este de luni până vineri, între 14:00 și 20:00.',
    links: [['contact.html', 'Contact']],
  },
  {
    re: /\b(adresa|adres|sediu|sediul|unde va|unde sunteti|unde sunt|harta|address|where are|location|located|direccion|donde|ubicacion|adresse|standort|wo seid|wo sind|wo ist)/,
    text: 'Sediul nostru este pe Bulevardul Gării 25, Focșani, județul Vrancea. Harta e pe pagina Contact.',
    links: [['contact.html', 'Contact']],
  },
  {
    re: /\b(contact\w*|telefon\w*|phone|e-?mail|mail|suna|sunati|call|llamar|correo|kontakt\w*|anruf\w*)\b/,
    text: 'Ne poți suna la 0237 212 544, ne poți scrie la mktech2026@yahoo.com sau poți folosi formularul de pe pagina Contact.',
    links: [['contact.html', 'Contact']],
  },
];

const ASSISTANT_CUPON = {
  re: /\b(cupon|cupoa|coupon|cupón|joc|jocur|game|juego|jugar|spiel|reducer|discount|descuento|rabatt|gutschein|voucher|promo|castig)/,
  text: 'Pe pagina Joacă și câștigă ai 3 mini-jocuri cu care poți câștiga cupoane de până la −100 lei. Ai 2 încercări, plus una nouă în fiecare zi. Cuponul se introduce în coș sau în formularul de comandă; se aplică un singur cupon pe comandă.',
  links: [['joc.html', 'Joacă și câștigă']],
};

const ASSISTANT_COMANDA = {
  re: /\b(comand|order|ordering|pedido|pedir|compra|comprar|bestell|kaufen|cumpar)/,
  text: 'Adaugi produsele în coș și completezi datele de livrare. Poți folosi și formularul de comandă de pe pagina Contact. Primești confirmarea pe email.',
  links: [['cos.html', 'Coșul de cumpărături'], ['faq.html', 'Întrebări frecvente']],
};

const ASSISTANT_SALUT = /^(salut|buna|hello|hi|hey|hola|hallo|servus|buenas|guten tag|buenos dias|ciao)\b/;

/* cuvinte pentru produse: categorie (cat) și/sau căutare în catalog (q) */
const ASSISTANT_PRODUSE = [
  { re: /\b(laptop|laptopuri|notebook|portabil|portatil|macbook|ultrabook)/, cat: 'laptopuri' },
  { re: /\b(monitor|monitoare|ecran|display|pantalla|bildschirm)/, cat: 'monitoare' },
  { re: /\b(unitat\w*|desktop\w*|calculator\w*|computer\w*|ordenador\w*|sobremesa|pc|pcs|pc-uri|rechner)\b/, cat: 'unitati' },
  { re: /\b(mouse|mausul|soarece|raton|maus)\b/, cat: 'periferice', q: 'mouse' },
  { re: /\b(tastatur|keyboard|teclado)/, cat: 'periferice', q: 'tastatura' },
  { re: /\b(imprimant|printer|impresora|drucker)/, cat: 'periferice', q: 'imprimanta' },
  { re: /\b(scaner|scanner|escaner)/, cat: 'periferice', q: 'scanner' },
  { re: /\b(camera|webcam|kamera)/, cat: 'periferice', q: 'camera' },
  { re: /\b(boxe|difuzo|speaker|altavo|lautsprecher)/, cat: 'periferice', q: 'boxe' },
  { re: /\b(periferic|peripheral|periferico|peripherie)/, cat: 'periferice' },
  { re: /\b(hartie|paper|papel|papier)/, cat: 'consumabile', q: 'hartie' },
  { re: /\b(pix|pixuri|pen|pens|boligrafo|kugelschreiber)\b/, cat: 'consumabile', q: 'pixuri' },
  { re: /\b(creion|pencil|lapiz|bleistift)/, cat: 'consumabile', q: 'creioane' },
  { re: /\b(caiet|cuaderno|heft)/, cat: 'consumabile', q: 'caiete' },
  { re: /\b(dosar|folder|carpeta|mappe)/, cat: 'consumabile', q: 'dosare' },
  { re: /\b(cartus|cerneala|ink|cartridge|cartucho|patrone|toner)/, cat: 'consumabile', q: 'cartus' },
  { re: /\b(consumabil|rechizit|supplies|consumible|verbrauchsmaterial|birotica|papeleria|burobedarf)/, cat: 'consumabile' },
  { re: /\b(hp|dell|lenovo|apple|asus|acer|samsung|philips|eizo|razer|logitech|brother|canon|bic|oxford|polk|iriscan|hiro)\b/, brand: true },
];

/* „laptop sub 3000”, „monitor între 700 și 1000 lei”, „under 500”, „unter 2000” … */
function assistantPret(text) {
  const numar = (s) => parseInt(String(s).replace(/[.\s]/g, ''), 10);
  const N = '(\\d{1,3}(?:[.\\s]\\d{3})+|\\d+)';
  const intre = text.match(new RegExp(`(?:intre|between|entre|zwischen)\\s*${N}\\s*(?:lei|ron)?\\s*(?:si|and|y|und|-)\\s*${N}`));
  if (intre) {
    const a = numar(intre[1]);
    const b = numar(intre[2]);
    return { min: Math.min(a, b), max: Math.max(a, b) };
  }
  const max = text.match(new RegExp(`(?:sub|pana la|pana in|maxim(?:um)?|cel mult|max|under|below|less than|up to|cheaper than|menos de|hasta|bajo|por debajo de|unter|bis|hochstens|maximal|weniger als)\\s*${N}`));
  const min = text.match(new RegExp(`(?:peste|minim(?:um)?|cel putin|over|above|more than|at least|mas de|desde|uber|ab|mindestens|mehr als)\\s*${N}`));
  return { min: min ? numar(min[1]) : null, max: max ? numar(max[1]) : null };
}

function assistantRecomandari(text) {
  const potrivire = ASSISTANT_PRODUSE.find((k) => k.re.test(text));
  if (!potrivire) return null;

  let candidati;
  let cat = potrivire.cat || '';
  if (potrivire.brand) {
    const brand = text.match(potrivire.re)[1];
    candidati = searchProducts(brand);
    cat = '';
  } else if (potrivire.q) {
    candidati = searchProducts(potrivire.q).filter((p) => p.category === cat);
    if (!candidati.length) candidati = productsInCategory(cat);
  } else {
    candidati = productsInCategory(cat);
  }

  const { min, max } = assistantPret(text);
  const doarReduceri = /\b(reducer|redus|oferta|discount|sale|descuento|oferta|rabatt|angebot)/.test(text);
  let lista = candidati.filter(
    (p) => inStock(p) && (min === null || p.price >= min) && (max === null || p.price <= max) && (!doarReduceri || p.oldPrice)
  );

  if (max !== null || min !== null) {
    /* cu buget: cele mai apropiate de buget primele */
    lista.sort((a, b) => (max !== null ? b.price - a.price : a.price - b.price));
  } else if (!potrivire.q && !potrivire.brand) {
    /* fără preț: întâi produsele recomandate de pe prima pagină, apoi ordinea din catalog */
    const rang = (p) => (FEATURED_IDS.includes(p.id) ? FEATURED_IDS.indexOf(p.id) : 100 + PRODUCTS.indexOf(p));
    lista.sort((a, b) => rang(a) - rang(b));
  }
  lista = lista.slice(0, 3);

  const linkCatalog = [[cat ? `produse.html#${cat}` : 'produse.html', cat ? 'Vezi toată categoria' : 'Toate produsele']];
  if (!lista.length) return { text: ASSISTANT_TEXTE.faraProduse, links: linkCatalog };

  const pret = (v) => formatPrice(v);
  let intro;
  if (min !== null && max !== null) {
    intro = pick({
      ro: `Iată câteva produse între ${pret(min)} și ${pret(max)}:`,
      en: `Here are some products between ${pret(min)} and ${pret(max)}:`,
      es: `Aquí tienes algunos productos entre ${pret(min)} y ${pret(max)}:`,
      de: `Hier sind einige Produkte zwischen ${pret(min)} und ${pret(max)}:`,
    });
  } else if (max !== null) {
    intro = pick({
      ro: `Iată câteva produse de până la ${pret(max)}:`,
      en: `Here are some products up to ${pret(max)}:`,
      es: `Aquí tienes algunos productos de hasta ${pret(max)}:`,
      de: `Hier sind einige Produkte bis ${pret(max)}:`,
    });
  } else if (min !== null) {
    intro = pick({
      ro: `Iată câteva produse de peste ${pret(min)}:`,
      en: `Here are some products over ${pret(min)}:`,
      es: `Aquí tienes algunos productos de más de ${pret(min)}:`,
      de: `Hier sind einige Produkte über ${pret(min)}:`,
    });
  } else {
    intro = 'Îți recomand aceste produse, toate în stoc:';
  }
  return { text: intro, products: lista.map((p) => p.id), links: linkCatalog };
}

/* răspunsul asistentului: { text, links?: [[href, eticheta]], products?: [id] } */
function assistantRaspuns(mesaj) {
  const text = normalizeText(mesaj).replace(/[?!.,;:¿¡"()]/g, ' ').replace(/\s+/g, ' ').trim();
  if (!text) return { text: ASSISTANT_TEXTE.necunoscut, links: [['contact.html', 'Contact']] };

  const subiect = ASSISTANT_SUBIECTE.find((s) => s.re.test(text));
  if (subiect) return subiect;

  const recomandari = assistantRecomandari(text);
  if (recomandari) return recomandari;

  if (ASSISTANT_CUPON.re.test(text)) return ASSISTANT_CUPON;
  if (ASSISTANT_COMANDA.re.test(text)) return ASSISTANT_COMANDA;
  if (ASSISTANT_SALUT.test(text)) return { text: ASSISTANT_TEXTE.salut };
  return { text: ASSISTANT_TEXTE.necunoscut, links: [['contact.html', 'Contact']] };
}

function initAssistant() {
  if ($('[data-assistant]')) return;
  const page = document.body.dataset.page || '';
  const compact = page === 'cos' || page === 'joc';
  const t = (s) => translateString(s) || s;

  document.body.insertAdjacentHTML(
    'beforeend',
    `<div class="assistant${compact ? ' assistant--compact' : ''}" data-assistant>
      <button class="assistant__fab" type="button" aria-expanded="false" aria-controls="assistant-panel" aria-label="Deschide asistentul MKTech" title="Asistent MKTech">
        ${icon('chat')}
      </button>
      <section class="assistant__panel" id="assistant-panel" role="dialog" aria-modal="false" aria-labelledby="assistant-title" hidden>
        <header class="assistant__head">
          <span class="assistant__avatar">${icon('chat')}</span>
          <div class="assistant__heading">
            <h2 class="assistant__title" id="assistant-title">Asistent MKTech</h2>
            <p class="assistant__sub">asistent automat</p>
          </div>
          <button class="assistant__close" type="button" aria-label="Închide asistentul">${icon('close')}</button>
        </header>
        <div class="assistant__log" role="log" aria-live="polite"></div>
        <div class="assistant__chips">
          ${ASSISTANT_SUGESTII.map((s) => `<button class="assistant__chip" type="button">${escapeHTML(s)}</button>`).join('')}
        </div>
        <form class="assistant__form" autocomplete="off">
          <label class="visually-hidden" for="assistant-input">Scrie întrebarea ta</label>
          <input class="assistant__input" id="assistant-input" type="text" maxlength="200" placeholder="Scrie întrebarea ta…" enterkeyhint="send">
          <button class="assistant__send" type="submit" aria-label="Trimite întrebarea">${icon('send')}</button>
        </form>
      </section>
    </div>`
  );

  const wrap = $('[data-assistant]');
  const fab = $('.assistant__fab', wrap);
  const panel = $('.assistant__panel', wrap);
  const log = $('.assistant__log', wrap);
  const form = $('.assistant__form', wrap);
  const input = $('.assistant__input', wrap);
  const mobil = window.matchMedia('(max-width: 599px)');

  /* istoricul: doar în sesiune */
  const istoric = () => {
    try {
      const v = JSON.parse(sessionStorage.getItem(ASSISTANT_KEY) || '[]');
      return Array.isArray(v) ? v : [];
    } catch (e) {
      return [];
    }
  };
  const salveaza = (lista) => {
    try {
      sessionStorage.setItem(ASSISTANT_KEY, JSON.stringify(lista.slice(-40)));
    } catch (e) {}
  };

  const mesajMarkup = (m) => {
    if (m.from === 'user') return `<div class="msg msg--user" translate="no"><p>${escapeHTML(m.text)}</p></div>`;
    const produse = (m.products || []).map(productById).filter(Boolean);
    return `<div class="msg msg--bot">
      <p>${escapeHTML(t(m.text))}</p>
      ${
        produse.length
          ? `<ul class="msg__products">${produse
              .map(
                (p) => `<li><a class="msg__product" href="produs.html?id=${encodeURIComponent(p.id)}">
                  <img src="${productImages(p)[0]}" alt="" width="1200" height="1000" loading="lazy" onerror="imgFallback(this)">
                  <span class="msg__product-name">${escapeHTML(productName(p))}</span>
                  <strong class="msg__product-price">${formatPrice(p.price)}</strong>
                </a></li>`
              )
              .join('')}</ul>`
          : ''
      }
      ${
        m.links && m.links.length
          ? `<p class="msg__links">${m.links
              .map(([href, label]) => `<a href="${escapeHTML(href)}">${escapeHTML(t(label))} ${icon('arrowRight')}</a>`)
              .join('')}</p>`
          : ''
      }
    </div>`;
  };

  const deseneaza = () => {
    const lista = istoric();
    if (!lista.length) lista.push({ from: 'bot', text: ASSISTANT_TEXTE.bunVenit });
    log.innerHTML = lista.map(mesajMarkup).join('');
    log.scrollTop = log.scrollHeight;
  };

  const adauga = (mesaj) => {
    const lista = istoric();
    if (!lista.length) lista.push({ from: 'bot', text: ASSISTANT_TEXTE.bunVenit });
    lista.push(mesaj);
    salveaza(lista);
    log.insertAdjacentHTML('beforeend', mesajMarkup(mesaj));
    log.scrollTop = log.scrollHeight;
  };

  const intreaba = (text) => {
    const curat = String(text || '').trim().slice(0, 200);
    if (!curat) return;
    adauga({ from: 'user', text: curat });
    const r = assistantRaspuns(curat);
    window.setTimeout(() => adauga({ from: 'bot', text: r.text, links: r.links || [], products: r.products || [] }), 250);
  };

  const deschis = () => !panel.hidden;
  const seteaza = (open) => {
    panel.hidden = !open;
    wrap.classList.toggle('is-open', open);
    fab.setAttribute('aria-expanded', String(open));
    fab.setAttribute('aria-label', open ? 'Închide asistentul' : 'Deschide asistentul MKTech');
    document.body.classList.toggle('assistant-locked', open && mobil.matches);
    if (open) {
      deseneaza();
      input.focus({ preventScroll: true });
    }
  };

  fab.addEventListener('click', () => {
    seteaza(!deschis());
    if (!deschis()) fab.focus();
  });
  $('.assistant__close', wrap).addEventListener('click', () => {
    seteaza(false);
    fab.focus();
  });
  wrap.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && deschis()) {
      seteaza(false);
      fab.focus();
    }
  });
  $$('.assistant__chip', wrap).forEach((chip) => chip.addEventListener('click', () => intreaba(chip.textContent)));
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    intreaba(input.value);
    input.value = '';
  });
  mobil.addEventListener('change', () => document.body.classList.toggle('assistant-locked', deschis() && mobil.matches));

  /* butonul rotund se ascunde cât timp ar acoperi un buton important
     (Plasează comanda, Trimite comanda, butoanele din joc, Adaugă în coș pe pagina produsului) */
  const IMPORTANTE = '[data-checkout], .order-submit, #game-root button, #game-root a.btn, .purchase__add, .newsletter__btn, .won-coupon__actions .btn, [data-filter-reset], .catalog-filters__toggle, .review-form button[type=submit], .contact-form button[type=submit], .order-form button';
  let programat = false;
  const verificaSuprapunerea = () => {
    programat = false;
    if (deschis()) {
      wrap.classList.remove('is-tucked');
      return;
    }
    const r = fab.getBoundingClientRect();
    const margine = 6;
    const acopera = $$(IMPORTANTE).some((el) => {
      const b = el.getBoundingClientRect();
      if (!b.width || !b.height) return false;
      return b.left < r.right + margine && b.right > r.left - margine && b.top < r.bottom + margine && b.bottom > r.top - margine;
    });
    wrap.classList.toggle('is-tucked', acopera);
  };
  const programeaza = () => {
    if (programat) return;
    programat = true;
    requestAnimationFrame(verificaSuprapunerea);
  };
  window.addEventListener('scroll', programeaza, { passive: true });
  window.addEventListener('resize', programeaza);
  document.addEventListener('click', () => setTimeout(programeaza, 60));
  setTimeout(programeaza, 300);
}

/* =====================================================================
   9. PORNIRE
   ===================================================================== */
function init() {
  CURRENT_LANG = LANGS.some((l) => l.code === storage.get(STORAGE_KEYS.lang, 'ro'))
    ? storage.get(STORAGE_KEYS.lang, 'ro')
    : 'ro';
  buildSearchIndex();
  mountLayout();
  hydrateIcons();
  updateHeaderState();
  initNavigation();
  initLangSwitch();
  initSearch();
  initGlobalActions();

  const pages = {
    acasa: initHomePage,
    produse: initCatalogPage,
    produs: initProductPage,
    cos: initCartPage,
    favorite: initFavoritesPage,
    cont: initAccountPage,
    contact: initContactPage,
    despre: initAboutPage,
    reduceri: initDealsPage,
    noutati: initNewsPage,
    'lista-preturi': initPriceListPage,
    galerie: initGalleryPage,
  };
  const page = document.body.dataset.page;
  if (pages[page]) pages[page]();
  initZoomImages(); // imaginile care se deschid mărite (organigrame etc.)
  initFaqPage();
  initNewsletter();
  loadCardRatings();
  initAssistant();

  applyLanguage(); // traduce pagina (și tot ce apare ulterior) în limba aleasă
}

init();
