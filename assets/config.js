/* ============================================================
   CONFIGURAZIONE DEL SITO — l'unico file da toccare
   ------------------------------------------------------------
   Qui dentro ci sono le tre cose che cambiano nel tempo:
   i link di vendita, il modulo email, il pixel della pubblicità.
   Tutte le pagine leggono da qui: modifichi una riga, cambia
   ovunque. Non serve toccare l'HTML.

   Un campo lasciato vuoto ("") non rompe niente: il bottone
   corrispondente diventa «In arrivo» e non è cliccabile.
   ============================================================ */

window.SITO = {

  /* ---------- 1. DOVE SI COMPRA ----------------------------
     Incolla l'indirizzo Amazon della scheda, per intero.
     Formato: https://www.amazon.it/dp/CODICE-ASIN
  ---------------------------------------------------------- */
  amazon: {
    duauCartaceo: "https://www.amazon.it/dp/B0HHC3W8MX", // Da uomo a uomo — cartaceo (19,90 €)
    duauEbook:    "https://www.amazon.it/dp/B0HHC4PXBR", // Da uomo a uomo — ebook Kindle
    pacCartaceo:  "https://www.amazon.it/dp/B0HHC7238K", // Prenditi a carezze — cartaceo (5"×8", 9,90 €)
    pacEbook:     "https://www.amazon.it/dp/B0GL769877", // Prenditi a carezze — ebook Kindle
    svCartaceo:   "https://www.amazon.it/dp/B0HHKCLBR3", // Senza veli — cartaceo (19,90 €, dal 02/09)
    svEbook:      "https://www.amazon.it/dp/B0HHC8Y46W", // Senza veli — ebook Kindle
    vdsCartaceo:  "https://www.amazon.it/dp/B0C12D3DQS", // Vestirsi di sé — cartaceo (11,40 €, Youcanprint 2023)
    vdsEbook:     "https://www.amazon.it/dp/B0C4RC7N5J"  // Vestirsi di sé — ebook Kindle (4,99 €)
  },

  /* ---------- 1b. EBOOK E AUDIOLIBRI VENDUTI DAL SITO ----------
     Dal 14/12/2026 (Davide: «passa tutto al negozio») si vende dal
     negozio dell'app: pagamento Stripe in italiano, il file arriva
     via email e resta in «I miei libri». Ogni link apre il negozio
     con quel prodotto già spuntato (più chiavi separate da virgola
     = più prodotti spuntati). Se una chiave è vuota, il bottone
     porta ad Amazon. Sito, app, bibliotecario e conversazione
     leggono tutti da qui.
  ---------------------------------------------------------- */
  negozio: {
    duauEbook: "https://davidemcb.github.io/libri/app/#negozio?libro=duau",       // Da uomo a uomo — ebook, 5,99 €
    svEbook:   "https://davidemcb.github.io/libri/app/#negozio?libro=sv",         // Senza veli — ebook, 4,99 €
    pacEbook:  "",   // Prenditi a carezze — resta vuoto finché è in KDP Select (ebook solo su Amazon)
    duauAudio: "https://davidemcb.github.io/libri/app/#negozio?libro=duau_audio", // Da uomo a uomo — audiolibro, 9,90 €
    svAudio:   "https://davidemcb.github.io/libri/app/#negozio?libro=sv_audio",   // Senza veli — audiolibro, 9,90 €
    pacAudio:  "https://davidemcb.github.io/libri/app/#negozio?libro=pac_audio",  // Prenditi a carezze — audiolibro, 9,90 €
    audioTutti:    "https://davidemcb.github.io/libri/app/#negozio?libro=audio_tutti",    // I tre audiolibri insieme, 24,90 €
    praticheAudio: "https://davidemcb.github.io/libri/app/#negozio?libro=pratiche_tutte", // Le pratiche, tutte — 49 €

    /* La collana nel negozio (14/12/2026, Davide: «carica tutto»): gli ebook a 5,99 € e gli
       audiolibri a 9,90 € dei libri passati per l'officina (correzione riga per riga, epub,
       interno). La chiave è quella della scheda (MARKETING/APP/schede/<chiave>.md) + Ebook o
       Audio: bibliotecario, conversazione e app la leggono così. Il cartaceo di questi libri
       esce su Amazon uno ogni due mesi (regola 1): finché non c'è, il bottone non compare. */
    alceEbook: "https://davidemcb.github.io/libri/app/#negozio?libro=alce",                       // L'Alce
    alceAudio: "https://davidemcb.github.io/libri/app/#negozio?libro=alce_audio",
    exnemicoEbook: "https://davidemcb.github.io/libri/app/#negozio?libro=exnemico",               // L'ex non è un nemico
    exnemicoAudio: "https://davidemcb.github.io/libri/app/#negozio?libro=exnemico_audio",
    bananaEbook: "https://davidemcb.github.io/libri/app/#negozio?libro=banana",                   // La banana guarda in giù
    bananaAudio: "https://davidemcb.github.io/libri/app/#negozio?libro=banana_audio",
    roccoEbook: "https://davidemcb.github.io/libri/app/#negozio?libro=rocco",                     // Non sei Rocco
    roccoAudio: "https://davidemcb.github.io/libri/app/#negozio?libro=rocco_audio",
    coraggioEbook: "https://davidemcb.github.io/libri/app/#negozio?libro=coraggio",               // Non è coraggio che ti manca
    coraggioAudio: "https://davidemcb.github.io/libri/app/#negozio?libro=coraggio_audio",
    tengoEbook: "https://davidemcb.github.io/libri/app/#negozio?libro=tengo",                     // Tengo tutto dentro (audiolibro da rifare: il file è rotto)
    amicheEbook: "https://davidemcb.github.io/libri/app/#negozio?libro=amiche",                   // Sono uscita con le amiche
    amicheAudio: "https://davidemcb.github.io/libri/app/#negozio?libro=amiche_audio",
    yogurtEbook: "https://davidemcb.github.io/libri/app/#negozio?libro=yogurt",                   // Donne yogurt
    yogurtAudio: "https://davidemcb.github.io/libri/app/#negozio?libro=yogurt_audio",
    "mamma-moglieEbook": "https://davidemcb.github.io/libri/app/#negozio?libro=mamma-moglie",     // Mamma contro moglie
    "mamma-moglieAudio": "https://davidemcb.github.io/libri/app/#negozio?libro=mamma-moglie_audio",
    smettoEbook: "https://davidemcb.github.io/libri/app/#negozio?libro=smetto",                   // Quando voglio smetto
    smettoAudio: "https://davidemcb.github.io/libri/app/#negozio?libro=smetto_audio",
    risicaEbook: "https://davidemcb.github.io/libri/app/#negozio?libro=risica",                   // Chi non risica, non rosica
    risicaAudio: "https://davidemcb.github.io/libri/app/#negozio?libro=risica_audio",
    "confezione-anonimaEbook": "https://davidemcb.github.io/libri/app/#negozio?libro=confezione-anonima",   // Confezione anonima
    "confezione-anonimaAudio": "https://davidemcb.github.io/libri/app/#negozio?libro=confezione-anonima_audio",
    "modalita-in-incognitoEbook": "https://davidemcb.github.io/libri/app/#negozio?libro=modalita-in-incognito", // Modalità in incognito (audiolibro non ancora fatto)
    tocchiEbook: "https://davidemcb.github.io/libri/app/#negozio?libro=tocchi",                   // Se ti tocchi non diventi cieco
    tocchiAudio: "https://davidemcb.github.io/libri/app/#negozio?libro=tocchi_audio",
    "lui-cambieraEbook": "https://davidemcb.github.io/libri/app/#negozio?libro=lui-cambiera",     // Lui cambierà
    "lui-cambieraAudio": "https://davidemcb.github.io/libri/app/#negozio?libro=lui-cambiera_audio",
    "crisi-di-mezzetaEbook": "https://davidemcb.github.io/libri/app/#negozio?libro=crisi-di-mezzeta", // Crisi di mezz'età (ebook dal 15/12/2026, copertina B scelta da Davide)
    "crisi-di-mezzetaAudio": "https://davidemcb.github.io/libri/app/#negozio?libro=crisi-di-mezzeta_audio"
  },

  /* ---------- 1c. GUMROAD (storico) -----------------------------
     Fino al 14/12/2026 si vendeva qui (account wellfulnessn1). I
     prodotti restano pubblicati per chi ha un link vecchio, ma il
     sito non ci manda più nessuno: anche i due pacchetti (i tre
     audiolibri a 24,90 €, le pratiche a 49 €) stanno nel negozio
     dell'app, agli stessi prezzi. Le chiavi restano vuote apposta:
     se una si riempie, sito.js torna a usare Gumroad per quella.
     Storico: duauEbook …/l/da-uomo-a-uomo · svEbook …/l/senza-veli ·
     duauAudio …/l/hwdrio · svAudio …/l/ofifj · pacAudio …/l/hklwa ·
     audioTutti …/l/uuhtcv · praticheAudio …/l/wxomja.
  ---------------------------------------------------------- */
  gumroad: {
    duauEbook: "", svEbook: "", pacEbook: "",
    duauAudio: "", svAudio: "", pacAudio: "",
    audioTutti: "", praticheAudio: ""
  },


  /* ---------- 2. IL MODULO EMAIL ---------------------------
     Indirizzo a cui il modulo manda le iscrizioni. Lo dà il
     servizio email quando crei il modulo (Brevo o MailerLite).

     Brevo:      Moduli > il tuo modulo > Condividi > "action"
                 del codice HTML. Campo email: EMAIL
     MailerLite: Forms > Embedded form > l'attributo action.
                 Campo email: fields[email]

     Finché è vuoto il modulo avvisa che non è collegato:
     è voluto, così te ne accorgi subito.
  ---------------------------------------------------------- */
  modulo: "https://eba0d493.sibforms.com/serve/MUIFAL2YZjwSQMAeB_ot9i7FXoeZ9HknpV7PlPV7R1hU8FnRd0gEMilqWJ3ho7y0KGerf3divJaTXaDgrgLQ6dmSIHGgbLNHCqApvL_qvVeODGLT2ngzpL40lY2W-wA88n6AobpNZHTr0iHV35-Cb_gziXKDNhI5O1zMZ2peWVPNiM83XYtUQptFJ00HDHB0GfLH6_PBCfPs7ZS3jA==",
  campoEmail: "EMAIL",

  // Campi nascosti che alcuni servizi richiedono (lasciali così per Brevo).
  campiExtra: {
    email_address_check: "",
    locale: "it",
    html_type: "simple"
  },

  /* ---------- 3. PUBBLICITÀ E MISURAZIONE ------------------
     Compila solo quello che usi. Se entrambi restano vuoti il
     sito non installa nessun cookie di terze parti e la
     fascetta dei cookie non compare proprio: è la condizione
     più pulita finché non parte una campagna.
     Quando compili un ID, il tag parte SOLO dopo l'assenso.

     googleAds: l'ID del tag di Google Ads, formato "AW-123456789".
     Lo trovi in Google Ads > Strumenti > Gestione tag / Conversioni.
     pixelMeta: l'ID del pixel Meta (solo il numero).
  ---------------------------------------------------------- */
  googleAds: "AW-969285863",
  pixelMeta: "1329668879245300",

  /* googleAdsConversione: l'etichetta dell'azione di conversione
     "Iscrizione percorso" creata in Google Ads → Obiettivi →
     Conversioni; finché è vuota non parte nulla.
     Formato: "AW-969285863/ETICHETTA" */
  googleAdsConversione: "AW-969285863/yUz5CKnBje0cEOfBmM4D",

  /* ---------- 4. CONTATTI ----------------------------------
     Compaiono in fondo alle pagine e nella privacy.
  ---------------------------------------------------------- */
  emailPubblica: "davidescuderi1981@gmail.com",
  instagram: "",            // es. "https://www.instagram.com/..."
  titolare: "Davide Scuderi" // titolare del trattamento, per la privacy
};
