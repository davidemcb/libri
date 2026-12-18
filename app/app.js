/* Davide Scuderi — la logica dell'app. Nessun tracciamento, nessun account:
   legge contenuti.json (generato da MARKETING/APP/build_app.py) e i link
   di vendita da ../assets/config.js, come tutto il sito. */
(function(){
  "use strict";

  var C = window.SITO || {amazon:{}, gumroad:{}};
  var BASE_SITO = new URL("../", location.href).href;           // …/libri/
  var URL_APP = location.origin + location.pathname;             // …/libri/app/
  var WHATSAPP = "393481514382";
  var EMAIL = C.emailPubblica || "davidescuderi1981@gmail.com";

  // Dove si compra dal sito (14/12/2026: il negozio dell'app, in config.js → negozio{}; prima Gumroad).
  // Dentro l'app il link al negozio è il suo indirizzo locale (#negozio?…), così non si ricarica la pagina.
  var N = C.negozio || {}, G = C.gumroad || {};
  function dalSito(chiaveConfig, chiaveProdotto){
    if (N[chiaveConfig]) return "#negozio?libro=" + chiaveProdotto;
    return G[chiaveConfig] || "";
  }
  var LIBRI = {
    duau: {titolo:"Da uomo a uomo", cover:"../img/duau.jpg", pagina:"da-uomo-a-uomo.html",
           sotto:"Per gli uomini che dicono «tutto a posto» e intanto reggono.",
           cartaceo:C.amazon.duauCartaceo, prezzoCartaceo:"19,90 €",
           ebook:dalSito("duauEbook", "duau") || C.amazon.duauEbook, prezzoEbook:"5,99 €", ebookDalSito:!!dalSito("duauEbook", "duau"),
           audiolibro:dalSito("duauAudio", "duau_audio") || "#negozio?libro=duau_audio", prezzoAudiolibro:"9,90 €"},
    sv:   {titolo:"Senza veli", cover:"../img/senzaveli.jpg", pagina:"senza-veli.html",
           sotto:"Per la donna che regge tutto.",
           cartaceo:C.amazon.svCartaceo, prezzoCartaceo:"19,90 €",
           ebook:dalSito("svEbook", "sv") || C.amazon.svEbook, prezzoEbook:"4,99 €", ebookDalSito:!!dalSito("svEbook", "sv"),
           audiolibro:dalSito("svAudio", "sv_audio") || "#negozio?libro=sv_audio", prezzoAudiolibro:"9,90 €"},
    vds:  {titolo:"Vestirsi di sé", cover:"../img/vestirsi.jpg", coverL:700, coverA:1052,
           pagina:"vestirsi-di-se.html",
           sotto:"Il primo libro: l'auto-massaggio consapevole, con gli esercizi per tutto il corpo.",
           cartaceo:C.amazon.vdsCartaceo, prezzoCartaceo:"11,40 €",
           ebook:C.amazon.vdsEbook, prezzoEbook:"4,99 €", ebookDalSito:false},
    pac:  {titolo:"Prenditi a carezze", cover:"../img/prenditi.jpg", pagina:"prenditi-a-carezze.html",
           sotto:"Una pratica semplice, nessun metodo da imparare.",
           cartaceo:C.amazon.pacCartaceo, prezzoCartaceo:"9,90 €",
           ebook:dalSito("pacEbook", "pac") || C.amazon.pacEbook, prezzoEbook:"4,99 €", ebookDalSito:!!dalSito("pacEbook", "pac"),
           audiolibro:dalSito("pacAudio", "pac_audio") || "#negozio?libro=pac_audio", prezzoAudiolibro:"9,90 €"}
  };
  // I libri della collana con pagine nell'app. Dal 14/12/2026 (Davide: «carica tutto») ebook e
  // audiolibro si comprano dal negozio dell'app, con la chiave della scheda in config.js
  // (negozio.<chiave>Ebook / Audio); finché quella chiave manca il libro resta «in lavorazione».
  // La copertina sta in img/copertine/<chiave>.jpg (600×960, dalle copertine ebook di COPERTINE/):
  // dal 18/12/2026 (Davide: «deve essere caricata anche la copertina») ogni libro della collana ce l'ha.
  function libroNegozio(k, titolo, sotto){
    var eb = dalSito(k + "Ebook", k), au = dalSito(k + "Audio", k + "_audio");
    return {titolo:titolo, cover:eb ? "../img/copertine/" + k + ".jpg" : "", sotto:sotto, cartaceo:"", prezzoCartaceo:"",
            pagina:eb ? "libri/" + k + ".html" : "",   // la pagina del libro sul sito (costruisci_pagine_libri.py)
            ebook:eb, prezzoEbook:eb ? "5,99 €" : "", ebookDalSito:!!eb,
            audiolibro:au, prezzoAudiolibro:au ? "9,90 €" : "", inLavorazione:!eb};
  }
  LIBRI.alce = libroNegozio("alce", "L'Alce", "Un viaggio dentro la perdita di una certezza.");
  LIBRI.exnemico = libroNegozio("exnemico", "L'ex non è un nemico", "Quando la separazione finisce, ma la guerra continua.");
  LIBRI.rocco = libroNegozio("rocco", "Non sei Rocco", "La prestazione sessuale: quando il letto diventa un esame.");
  LIBRI.banana = libroNegozio("banana", "La banana guarda in giù", "Quando non si alza, e la testa ci va a vivere.");
  function libroCantiere(chiave){ for (var i = 0; i < (dati.cantiere || []).length; i++) if (dati.cantiere[i].chiave === chiave) return dati.cantiere[i]; return null; }
  // Tutta la collana in vendita (18/12/2026, Davide: «guarda se sono stati caricati tutti i libri»):
  // ogni riga di CANTIERE.md con stato «sito» diventa un libro di LIBRI, nell'ordine della tabella,
  // con la sua copertina e i link del negozio. Prima «I libri» ne mostrava quattro e per gli altri
  // sedici rimandava a un link: La banana, per dire, non c'era.
  var COLLANA = [];
  function caricaCollana(){
    COLLANA = [];
    (dati.cantiere || []).forEach(function(x){
      if (x.stato !== "sito" || !x.chiave) return;
      if (!LIBRI[x.chiave] || !LIBRI[x.chiave].ebook) LIBRI[x.chiave] = libroNegozio(x.chiave, x.titolo, x.sotto);
      if (LIBRI[x.chiave].ebook) COLLANA.push(x.chiave);
    });
  }
  // La pagina dell'avviso sul sito: lascia l'email e Brevo se lo segna (MARKETING/NURTURE/AVVISO-LIBRO.md).
  // Prima andava su WhatsApp, cioè sul tempo di Davide: il sistema deve andare da solo.
  function urlAvvisami(titolo){ return "../avvisami.html?titolo=" + encodeURIComponent(titolo); }
  var TEMI_DIMMI = ["Sessualità","Lavoro","Amore","Malattia","I figli","L'ex","Solitudine","Il padre","Il corpo"];

  var vista = document.getElementById("vista");
  var dati = null;

  /* La meta arrivata nella query (index.html?vai=pagina/…), scritta dal bibliotecario a bivi insieme
     al frammento: se il frammento è arrivato vince lui; se il telefono lo ha perso per strada
     (iPhone, 14/09/2026), la meta si ricostruisce da qui. Poi la query sparisce dall'indirizzo. */
  try {
    var mv = /[?&]vai=([^&#]+)/.exec(location.search);
    if (mv) {
      var meta = decodeURIComponent(mv[1]);
      if (!location.hash || location.hash === "#") location.hash = "#" + meta;
      history.replaceState(null, "", location.pathname + location.hash);
    }
  } catch (e) {}

  /* ---------- la conversazione (deciso da Davide il 06/09/2026: «mettilo») ----------
     La parola d'invito arriva dal link (…/app/?p=parola) e resta nel telefono, così l'app
     installata la ritrova. Il server non sa chi è la persona: conta la parola, non lei.
     Quando il servizio sarà aperto a tutti (contenuti.json → conversazione.aperta) la parola
     non serve più. */
  var parola = "";
  try {
    var mp = /[?&]p=([^&#]+)/.exec(location.search);
    if (mp) { parola = decodeURIComponent(mp[1]); localStorage.setItem("parola", parola); }
    else parola = localStorage.getItem("parola") || "";
  } catch (e) { parola = ""; }
  function conversazioneAperta(){ return !!parola || !!(dati && dati.conversazione && dati.conversazione.aperta); }
  function dimenticaParola(){ try { localStorage.removeItem("parola"); } catch (e) {} parola = ""; location.hash = "#trova"; mostra(); }
  document.addEventListener("click", function(e){ if (e.target.closest && e.target.closest("[data-dimentica]")) dimenticaParola(); });

  /* ---------- utilità ---------- */
  function esc(s){ return String(s == null ? "" : s).replace(/[&<>"']/g, function(c){
    return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]; }); }
  function versi(righe){ return esc(righe.join("\n")); }
  function oggi(){
    var m = /[?&]data=(\d{4}-\d{2}-\d{2})/.exec(location.search);   // ?data=AAAA-MM-GG per provare un altro giorno
    var d = m ? new Date(m[1] + "T12:00:00") : new Date();
    return d;
  }
  function iso(d){ return d.getFullYear() + "-" + String(d.getMonth()+1).padStart(2,"0") + "-" + String(d.getDate()).padStart(2,"0"); }
  function dataItaliana(s){
    var d = new Date(s + "T12:00:00");
    return d.toLocaleDateString("it-IT", {day:"numeric", month:"long"});
  }
  function indiceGiorno(d){ return (d.getDay() + 6) % 7; }   // lunedì = 0
  function settimanaCorrente(){
    var t = iso(oggi()), s = dati.settimane, scelta = s[0];
    for (var i = 0; i < s.length; i++) if (s[i].inizio <= t) scelta = s[i];
    return scelta;
  }
  function trovaSettimana(inizio){
    for (var i = 0; i < dati.settimane.length; i++) if (dati.settimane[i].inizio === inizio) return dati.settimane[i];
    return null;
  }
  function libroDi(s){ return LIBRI[s.libro] || LIBRI.duau; }
  function capBreve(s){ var m = /^(\d+)/.exec(s.capitolo); return m ? "cap. " + m[1] : s.capitolo; }

  var SOGLIA = '<svg class="soglia" viewBox="0 0 44 38" aria-hidden="true" fill="none" stroke-width="2">' +
    '<line class="t1" x1="17" y1="4" x2="17" y2="30"></line><line class="t2" x1="27" y1="9" x2="27" y2="30"></line>' +
    '<line class="terreno" x1="4" y1="34" x2="40" y2="34" stroke-width="1"></line></svg>';

  function piede(){
    return '<section class="sez" style="margin-top:3rem"><p class="muted piccolo" style="text-align:center;line-height:1.9">' +
      '<em>Il corpo è il primo posto.</em><br>' +
      '<a href="' + esc(BASE_SITO) + '" target="_blank" rel="noopener">Il sito</a> · ' +
      '<a href="' + esc(BASE_SITO) + 'privacy.html" target="_blank" rel="noopener">Privacy</a> · ' +
      '<a href="#email">Una pagina il lunedì, per posta</a> · <a href="#archivio">Le settimane passate</a> · <a href="#installa">Metti l\'app sul telefono</a> · <a href="#aiuto">Domande e risposte</a></p></section>';
  }

  /* ---------- condivisione ---------- */
  function testoPost(s, n){
    var p = s.post[n], L = libroDi(s);
    var cap = p.capitolo || capBreve(s);
    return p.righe.join("\n") + "\n\n— Davide Scuderi, «" + L.titolo + "», " + cap;
  }
  function urlPost(s, n){ return URL_APP + "#post/" + s.inizio + "/" + n; }
  function urlSettimana(s){ return URL_APP + "#settimana/" + s.inizio; }

  function condividi(titolo, testo, url, etichetta){
    if (navigator.share) {
      navigator.share({title:titolo, text:testo, url:url}).catch(function(){});
      return;
    }
    var f = document.getElementById("foglio");
    // «Passala» per una pagina, «Passalo» per un libro: lo dice chi chiama.
    var lbl = f.querySelector(".lbl");
    if (lbl) lbl.textContent = etichetta || "Passala a qualcuno";
    var tutto = testo + "\n" + url;
    document.getElementById("cond-wa").href = "https://wa.me/?text=" + encodeURIComponent(tutto);
    document.getElementById("cond-tg").href = "https://t.me/share/url?url=" + encodeURIComponent(url) + "&text=" + encodeURIComponent(testo);
    document.getElementById("cond-esito").textContent = "";
    document.getElementById("cond-copia").onclick = function(){
      var esito = document.getElementById("cond-esito");
      function ok(){ esito.textContent = "Copiato. Incollalo dove vuoi."; }
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(tutto).then(ok, function(){ vecchia(); });
      else vecchia();
      function vecchia(){
        var ta = document.createElement("textarea"); ta.value = tutto; document.body.appendChild(ta); ta.select();
        try { document.execCommand("copy"); ok(); } catch(e){ esito.textContent = "Non riesco a copiare: tieni premuto sul testo."; }
        document.body.removeChild(ta);
      }
    };
    f.hidden = false;
  }
  document.querySelectorAll("[data-chiudi]").forEach(function(el){ el.addEventListener("click", function(){ document.getElementById("foglio").hidden = true; }); });

  vista.addEventListener("click", function(ev){
    var b = ev.target.closest("[data-condividi]");
    if (!b) return;
    ev.preventDefault();
    var s = trovaSettimana(b.getAttribute("data-inizio")) || trovaPagina(b.getAttribute("data-id"));
    var tipo = b.getAttribute("data-condividi");
    if (tipo === "post") {
      var n = +b.getAttribute("data-n");
      condividi("Davide Scuderi", testoPost(s, n), urlPost(s, n));
    } else if (tipo === "pagina") {
      condividi(s.titolo + " — Davide Scuderi", "«" + s.riga + "»\n— Davide Scuderi, «" + libroDi(s).titolo + "», " + capBreve(s) + "\n\nLa pagina intera:", urlSettimana(s));
    } else if (tipo === "trovata") {
      var pg = trovaPagina(b.getAttribute("data-id"));
      if (pg) condividi("Davide Scuderi", pg.pagina.slice(0, 6).join("\n") + (pg.pagina.length > 6 ? "\n[…]" : "") + "\n\n— Davide Scuderi, «" + libroDi(pg).titolo + "»" + (libroDi(pg).inLavorazione ? " (in lavorazione)" : "") + ", " + capBreve(pg), URL_APP + "#pagina/" + pg.id);
    } else if (tipo === "libro") {
      var Lc = LIBRI[b.getAttribute("data-libro")];
      // il testo deve reggersi da solo: il foglio dell'app manda testo e link,
      // il titolo lo guarda solo il foglio di sistema del telefono.
      if (Lc) condividi(Lc.titolo + " — Davide Scuderi",
        "«" + Lc.titolo + "», di Davide Scuderi.\n" + Lc.sotto, BASE_SITO + (Lc.pagina || ""),
        "Passalo a qualcuno");
    } else if (tipo === "capitolo") {
      condividi("Un capitolo per te",
        "Ti mando un capitolo di un libro. Leggilo con calma, senza obbligo di arrivare in fondo.\n«" + libroDi(s).titolo + "», di Davide Scuderi, " + capBreve(s) + ".",
        BASE_SITO + "capitoli/" + s.capitolo_pdf);
    }
  });

  /* ---------- pezzi ---------- */
  function bottoniLibro(L, compatti){
    var out = "";
    // Il negozio è dentro l'app (#negozio?…): si apre nella stessa pagina, mai in una scheda nuova.
    // Nell'app installata sul telefono un link «#…» con target _blank non apre niente (Davide,
    // 18/12/2026: «io clicco e non si apre niente»). Fuori (Amazon, Gumroad) resta la scheda nuova.
    function fuori(h){ return h.indexOf("http") === 0 ? ' target="_blank" rel="noopener"' : ''; }
    if (L.ebook) out += '<a class="btn btn-pieno" href="' + esc(L.ebook) + '"' + fuori(L.ebook) + '>Ebook' + (L.prezzoEbook ? ", " + L.prezzoEbook : "") + (L.ebookDalSito ? " · subito" : " · Kindle") + '</a>';
    if (L.audiolibro) out += '<a class="btn btn-vuoto" href="' + esc(L.audiolibro) + '"' + fuori(L.audiolibro) + '>Audiolibro' + (L.prezzoAudiolibro ? ", " + L.prezzoAudiolibro : "") + (L.audiolibro.indexOf("http") === 0 ? " · subito" : "") + '</a>';
    if (L.cartaceo) out += '<a class="btn btn-vuoto" href="' + esc(L.cartaceo) + '" target="_blank" rel="noopener">Cartaceo su Amazon' + (L.prezzoCartaceo ? ", " + L.prezzoCartaceo : "") + '</a>';
    else if (!compatti) out += '<span class="btn btn-vuoto muted" aria-disabled="true">Cartaceo in arrivo</span>';
    return '<div class="azioni">' + out + '</div>';
  }

  function cartaPost(s, n, opz){
    opz = opz || {};
    var p = s.post[n], L = libroDi(s);
    var cap = p.capitolo || capBreve(s);
    return '<div class="carta">' +
      (opz.etichetta ? '<p class="lbl">' + esc(opz.etichetta) + '</p>' : "") +
      '<p class="versi">' + versi(p.righe) + '</p>' +
      '<p class="firma">Davide Scuderi · «' + esc(L.titolo) + '», ' + esc(cap) + '</p>' +
      '<div class="azioni"><button class="btn btn-pieno" type="button" data-condividi="post" data-inizio="' + s.inizio + '" data-n="' + n + '">Passala a qualcuno</button>' +
      (opz.linkPagina ? '<a class="btn btn-vuoto" href="#settimana/' + s.inizio + '">La pagina della settimana</a>' : "") +
      '</div></div>';
  }

  function bloccoLavorazione(L){
    var c = libroCantiere(s_chiave(L)) || {};
    return '<section class="sez"><div class="testata"><p class="lbl">Il libro · in lavorazione</p><h2>' + esc(L.titolo) + '</h2><p class="sotto">' + esc(c.sotto || L.sotto) + '</p></div>' +
      '<div class="prosa"><p>Questo libro lo stiamo scrivendo adesso. La pagina che hai letto viene dal manoscritto, e può ancora cambiare. Se la vuoi intera, dimmelo: è il modo in cui decido quale libro finire per primo.</p>' +
      '<div class="azioni"><a class="btn btn-pieno" href="' + esc(urlAvvisami(L.titolo)) + '" target="_blank" rel="noopener">Avvisami quando esce</a>' +
      '<a class="btn btn-vuoto" href="mailto:' + esc(EMAIL) + '?subject=' + encodeURIComponent("Avvisami quando esce " + L.titolo) + '">Per email</a></div></div></section>';
  }
  function s_chiave(L){ for (var k in LIBRI) if (LIBRI[k] === L) return k; return ""; }
  // La copertina, con le sue proporzioni vere: se le dichiara sbagliate la
  // pagina fa un salto quando l'immagine arriva. Chi non le dichiara ha le
  // proporzioni delle prime tre (700x1120, come 600x960). Senza copertina
  // non si stampa un'immagine rotta: non si stampa niente.
  function immagineCover(L, classe){
    if (!L.cover) return "";
    return '<img' + (classe ? ' class="' + classe + '"' : '') + ' src="' + esc(L.cover) +
      '" alt="La copertina di ' + esc(L.titolo) + '" width="' + (L.coverL || 600) +
      '" height="' + (L.coverA || 960) + '" loading="lazy">';
  }
  function blocco3(s){   // la parte 3 della formula: compra o regala
    var L = libroDi(s);
    if (L.inLavorazione) return bloccoLavorazione(L);
    var h = '<section class="sez"><div class="testata"><p class="lbl">Il libro</p><h2>' + esc(L.titolo) + '</h2><p class="sotto">' + esc(L.sotto) + '</p></div>' +
      '<div class="regalo">' + immagineCover(L, "cover-piccola") + '<div>' +
      '<p class="lbl" style="margin-bottom:.6rem">Per te</p>' + bottoniLibro(L) + '</div></div>' +
      '<div class="prosa"><p class="lbl">Per qualcuno a cui non sai come dirlo</p>' +
      '<p>Si regala bene: molto bianco, righe corte, si apre a caso. Oppure mandagli solo questo capitolo, gratis, e lascia che sia lui a decidere.</p>' +
      '<div class="azioni">' +
      (L.cartaceo ? '<a class="btn btn-vuoto" href="' + esc(L.cartaceo) + '" target="_blank" rel="noopener">Regala il cartaceo</a>' : "") +
      // La pagina del regalo sul sito (02/12/2026): a chi si regala, e le righe da scrivere sulla prima pagina.
      '<a class="btn btn-vuoto" href="' + BASE_SITO + 'regala.html">Le righe per chi regala</a>' +
      (s.capitolo_pdf ? '<button class="btn btn-vuoto" type="button" data-condividi="capitolo" data-inizio="' + (s.inizio || "") + '" data-id="' + (s.id || "") + '">Mandagli il capitolo, gratis</button>' : "") +
      '</div></div></section>';
    return h;
  }

  /* ---------- viste ---------- */
  function vistaOggi(){
    var s = settimanaCorrente(), d = oggi(), n = indiceGiorno(d);
    var etich = d.toLocaleDateString("it-IT", {weekday:"long", day:"numeric", month:"long"});
    return '<section class="sez">' +
      '<div class="testata"><p class="lbl">' + esc(etich) + '</p><h1>' + esc(s.titolo) + '</h1><p class="sotto">La settimana, dal libro «' + esc(libroDi(s).titolo) + '», ' + esc(capBreve(s)) + '.</p></div>' +
      cartaPost(s, n, {etichetta:"La riga di oggi", linkPagina:true}) +
      '</section>' +
      '<section class="sez"><p class="prosa muted piccolo">Una riga al giorno, una pagina a settimana. Niente da fare, niente da imparare: se una riga ti somiglia, passala a chi ne ha bisogno.</p></section>' +
      invitoPratica(null) + sezioneEmail("oggi") + piede();
  }

  function vistaSettimana(inizio){
    var s = inizio ? trovaSettimana(inizio) : settimanaCorrente();
    if (!s) return nonTrovato();
    var L = libroDi(s), d = oggi(), nOggi = (iso(d) >= s.inizio && settimanaCorrente() === s) ? indiceGiorno(d) : -1;
    var h = '<section class="sez"><div class="testata"><p class="lbl">Settimana dal ' + esc(dataItaliana(s.inizio)) + '</p><h1>' + esc(s.titolo) + '</h1>' +
      '<p class="sotto">Da «' + esc(L.titolo) + '», capitolo ' + esc(s.capitolo) + '.</p></div>' +
      '<div class="prosa">' + s.problema.map(function(p){ return "<p>" + esc(p) + "</p>"; }).join("") + '</div>' +
      SOGLIA +
      '<div class="pagina"><p class="lbl" style="margin-bottom:1rem">La pagina</p><p class="versi">' + versi(s.pagina) + '</p></div>' +
      '<p class="riga-via">' + esc(s.riga) + '</p>' +
      '<div class="azioni"><button class="btn btn-pieno" type="button" data-condividi="pagina" data-inizio="' + s.inizio + '">Passa la pagina a qualcuno</button></div>' +
      '</section>' +
      blocco3(s) +
      '<section class="sez"><div class="testata"><p class="lbl">Le sette righe della settimana</p></div><ul class="lista">' +
      s.post.map(function(p, i){
        return '<li><p class="lbl">' + esc(p.giorno) + (i === nOggi ? ' <span class="oggi-segno">· oggi</span>' : "") + '</p>' +
          '<p class="versi">' + versi(p.righe) + '</p>' +
          '<div class="azioni-mini"><button class="btn btn-linea" type="button" data-condividi="post" data-inizio="' + s.inizio + '" data-n="' + i + '">Passala a qualcuno</button></div></li>';
      }).join("") + '</ul></section>' + piede();
    return h;
  }

  function vistaPost(inizio, n){
    var s = trovaSettimana(inizio);
    n = +n;
    if (!s || !(n >= 0 && n < 7)) return nonTrovato();
    return '<section class="sez"><div class="testata"><p class="lbl">Davide Scuderi · ' + esc(s.titolo) + '</p></div>' +
      cartaPost(s, n, {etichetta:s.post[n].giorno, linkPagina:true}) +
      '<p class="prosa muted piccolo">Questa riga viene da un libro. La pagina intera, e da dove nasce, sono qui sopra. Ogni giorno ce n\'è una nuova.</p>' +
      '<div class="azioni"><a class="btn btn-vuoto" href="#oggi">La riga di oggi</a></div></section>' + piede();
  }

  function vistaArchivio(){
    var lista = dati.settimane.slice().reverse(), corr = settimanaCorrente();
    return '<section class="sez"><div class="testata"><p class="lbl">Archivio</p><h1>Le settimane</h1></div><ul class="lista">' +
      lista.map(function(s){
        return '<li><a class="blocco" href="#settimana/' + s.inizio + '"><p class="lbl">Dal ' + esc(dataItaliana(s.inizio)) + (s === corr ? ' <span class="oggi-segno">· in corso</span>' : "") + '</p>' +
          '<p class="titolo">' + esc(s.titolo) + '</p><p class="muted piccolo"><em>' + esc(s.riga) + '</em></p></a></li>';
      }).join("") + '</ul></section>' + piede();
  }

  function vistaLibri(){
    var ordine = ["duau", "sv", "pac", "vds"];
    return '<section class="sez"><div class="testata"><p class="lbl">I libri</p><h1>I libri, in un solo posto</h1><p class="sotto">Il corpo, e quello che ha imparato a reggere per essere amato.</p>' +
      // Il regalo, in testa (Davide, 02/12/2026: «dall'app dove lo trovo?»): la pagina del sito con le
      // cartoline da mandare nello stato e le righe da scrivere sulla prima pagina.
      '<div class="azioni"><a class="btn btn-pieno" href="' + BASE_SITO + 'regala.html">Regala un libro a qualcuno</a></div>' +
      '<p class="muted piccolo">Per chi non sa come dirlo: a chi si regala, le righe per la prima pagina, e le cartoline da mettere nello stato.</p></div>' +
      ordine.map(schedaLibro).join("") +
      '<p class="muted piccolo prosa">L\'ebook comprato qui arriva subito, in PDF ed EPUB; l\'audiolibro in MP3 e M4B. Si paga in italiano, dentro l\'app, e il libro resta tuo in «I miei libri».</p>' +
      '</section>' +
      // La collana intera (14/12/2026, «carica tutto»; in elenco dal 18/12/2026): gli altri libri non
      // hanno ancora il cartaceo su Amazon, ma ebook e audiolibro si comprano già dal negozio dell'app.
      (COLLANA.length ? '<section class="sez"><div class="testata"><p class="lbl">La collana</p><h2>Gli altri libri, prima che escano su carta</h2>' +
        '<p class="sotto">Ebook a 5,99 € e audiolibro a 9,90 €, subito. Il cartaceo arriva su Amazon un libro alla volta.</p></div>' +
        COLLANA.map(schedaLibro).join("") +
        // «Tutta la biblioteca» (15/12/2026, Davide: «falla a 29,90 €»): trenta giorni per leggere e ascoltare tutto, dentro l'app.
        '<p class="muted piccolo prosa">Oppure <a href="../tessera.html">tutta la biblioteca per trenta giorni</a>, a 29,90 €: la leggi e la ascolti qui dentro, senza scaricare niente. Chi l\'ha già presa <a href="biblioteca.html">entra da qui</a>.</p>' +
        '</section>' : '') +
      sezioneCantiere() + piede();
  }
  // La scheda in elenco (18/12/2026, Davide: «ogni libro cliccabile»): copertina e titolo portano
  // alla pagina del libro, #libro/<chiave>, con riassunto, temi, perché leggerlo.
  function schedaLibro(k){
    var L = LIBRI[k], ha = !!presentazione(k);
    var dentro = '<h3>' + esc(L.titolo) + '</h3><p class="muted piccolo">' + esc(L.sotto) + '</p>';
    return '<div class="libro' + (L.cover ? '' : ' senza-cover') + '">' +
      (L.cover ? '<a href="#libro/' + esc(k) + '" aria-label="' + esc(L.titolo) + '">' + immagineCover(L, "") + '</a>' : '') +
      '<div><a class="libro-titolo" href="#libro/' + esc(k) + '">' + dentro + '</a>' + bottoniLibro(L, true) +
      '<div class="azioni-mini"><a class="btn btn-linea" href="#libro/' + esc(k) + '">' + (ha ? 'Di cosa parla' : 'Il libro') + '</a>' +
      '<button class="btn btn-linea" type="button" data-condividi="libro" data-libro="' + esc(k) + '">Passalo a qualcuno</button></div>' +
      '</div></div>';
  }
  // La pagina del regalo sul sito, col libro giusto (18/12/2026: da L'Alce portava a Da uomo a uomo).
  function urlRegala(k, L){ return BASE_SITO + "regala.html?libro=" + encodeURIComponent(k) + "&titolo=" + encodeURIComponent(L.titolo) + "#" + encodeURIComponent(k); }
  function presentazione(k){ return (dati && dati.presentazioni && dati.presentazioni[k]) || null; }
  // La pagina del libro: riassunto, temi, perché leggerlo, per chi, una riga dal libro, e i bottoni.
  function vistaLibro(k){
    var L = LIBRI[k];
    if (!L) return nonTrovato();
    var P = presentazione(k);
    function par(lista){ return (lista || []).map(function(p){ return '<p>' + esc(p) + '</p>'; }).join(""); }
    var h = '<section class="sez"><div class="testata"><p class="lbl"><a href="#libri">I libri</a> · il libro</p><h1>' + esc(L.titolo) + '</h1><p class="sotto">' + esc(L.sotto) + '</p></div>' +
      '<div class="libro-pagina">' + immagineCover(L, "libro-cover") +
      '<div>' + bottoniLibro(L, false) +
      '<p class="muted piccolo">' + (L.ebookDalSito ? 'L\'ebook arriva subito, in PDF ed EPUB' + (L.audiolibro ? '; l\'audiolibro in MP3 e M4B' : '') + '. Si paga in italiano, qui dentro.' : 'Su Amazon, per Kindle e su carta.') + '</p>' +
      '<div class="azioni-mini"><a class="btn btn-linea" href="' + urlRegala(k, L) + '">Regalalo</a>' +
      '<button class="btn btn-linea" type="button" data-condividi="libro" data-libro="' + esc(k) + '">Mandalo a qualcuno</button></div></div></div></section>';
    if (P) {
      h += '<section class="sez prosa"><p class="lbl">Di cosa parla</p>' + par(P.parla) + '</section>' +
        '<section class="sez"><p class="lbl">I temi</p><ul class="temi">' + P.temi.map(function(t){ return '<li>' + esc(t) + '</li>'; }).join("") + '</ul></section>' +
        '<section class="sez prosa"><p class="lbl">Perché leggerlo</p>' + par(P.perche) + '</section>' +
        '<section class="sez prosa"><p class="lbl">Per chi</p>' + par(P.per_chi) + '</section>' +
        (P.riga ? '<section class="sez"><div class="carta"><p class="lbl">Una riga dal libro</p><p class="versi">' + esc(P.riga) + '</p>' + (P.riga_dove ? '<p class="firma">«' + esc(L.titolo) + '», ' + esc(P.riga_dove) + '</p>' : '') + '</div></section>' : '');
    } else {
      h += '<section class="sez prosa"><p class="muted">La presentazione di questo libro arriva fra poco.</p></section>';
    }
    // Subito dopo il riassunto, le tre porte (Davide, 18/12/2026: «collega subito il fatto di
    // acquistarlo o regalarlo a qualcuno o inviarlo»): per sé, in regalo, o mandato a chi serve.
    h += '<section class="sez"><div class="testata"><p class="lbl">E adesso</p><h2>Per te, da regalare, o da mandare a qualcuno.</h2></div>' +
      '<div class="carta"><p class="lbl">Per te</p>' + bottoniLibro(L, false) + '</div>' +
      '<div class="carta"><p class="lbl">Da regalare</p><p class="muted piccolo">' + (L.cartaceo ? 'A chi non sai come dirlo: il cartaceo, con due righe sulla prima pagina; oppure l\'ebook, con un biglietto che mandi tu, senza bisogno della sua email.' : 'A chi non sai come dirlo: paghi tu e ti arriva un biglietto, un link da mandare su WhatsApp o dove vuoi. Non serve la sua email.') + '</p>' +
      '<div class="azioni">' + ('<a class="btn btn-vuoto" href="#negozio?libro=' + esc(k) + '&regalo">Regala l\'ebook' + (L.prezzoEbook ? ', ' + L.prezzoEbook : '') + '</a>' + (L.audiolibro && /^#negozio/.test(L.audiolibro) ? '<a class="btn btn-vuoto" href="#negozio?libro=' + esc(k) + '_audio&regalo">Regala l\'audiolibro</a>' : '') + '<a class="btn btn-linea" href="' + urlRegala(k, L) + '">' + (L.cartaceo ? 'Il cartaceo, e cosa scrivere' : 'Come si regala') + '</a>') + '</div></div>' +
      '<div class="carta"><p class="lbl">Da mandare</p><p class="muted piccolo">Il titolo, due righe e il link, su WhatsApp o dove vuoi. Qui non resta niente.</p>' +
      '<div class="azioni"><button class="btn btn-pieno" type="button" data-condividi="libro" data-libro="' + esc(k) + '">Mandalo a qualcuno</button></div></div></section>';
    return h + piede();
  }

  /* ---------- il negozio (09/09/2026): checkout Stripe in italiano, senza uscire dall'app ---------- */
  var SERVIZIO = "https://conversazione.davidescuderi1981.workers.dev";
  // Quale libro va con quale (18/12/2026, Davide: «un libro simile che potrebbe interessargli in base
  // all'argomento che ha scelto»): per ogni chiave, i due più vicini per argomento. Si corregge qui.
  var AFFINI = {
    duau:["alce","tengo"], sv:["lui-cambiera","confezione-anonima"], pac:["sv","tengo"],
    alce:["exnemico","coraggio"], exnemico:["alce","coraggio"], coraggio:["exnemico","alce"],
    rocco:["banana","tocchi"], banana:["rocco","tocchi"], tocchi:["modalita-in-incognito","rocco"],
    "modalita-in-incognito":["tocchi","rocco"], "confezione-anonima":["amiche","sv"], amiche:["confezione-anonima","lui-cambiera"],
    "lui-cambiera":["sv","amiche"], "mamma-moglie":["yogurt","duau"], yogurt:["mamma-moglie","tengo"],
    tengo:["smetto","yogurt"], smetto:["tengo","tocchi"], risica:["crisi-di-mezzeta","duau"], "crisi-di-mezzeta":["risica","duau"]
  };
  var NEGOZIO_TITOLI = {};   // riempito dal catalogo del worker, mano a mano che lo si legge — così «I miei libri» sa i nomi anche a freddo
  var NEGOZIO_ACCESO = null; // null = non si sa ancora; true/false lo dice il catalogo del worker (`acceso`)

  /* Si chiede al worker una volta sola, all'apertura, se il negozio è acceso: così «I libri» sa se
     mostrare il rimando al negozio, e la vista del negozio sa se aprire il modulo o mandare a Gumroad. */
  function leggiStatoNegozio(){
    return fetch(SERVIZIO + "/negozio/catalogo").then(function(r){ return r.json(); }).then(function(d){
      NEGOZIO_ACCESO = !!d.acceso;
      (d.prodotti || []).forEach(function(p){ NEGOZIO_TITOLI[p.chiave] = p.titolo; });
      return d;
    }).catch(function(){ NEGOZIO_ACCESO = false; return {acceso:false, prodotti:[]}; });
  }
  leggiStatoNegozio();

  /* Finché il negozio dell'app è spento (manca la chiave Stripe su Cloudflare, dal 10/09/2026), chi
     arriva qui non deve trovare un bottone che risponde «non è ancora acceso»: si compra su Gumroad,
     dove gli stessi titoli sono già in vendita (Davide, 13/09/2026: «finché il negozio dell'app è
     spento, si vende su Gumroad»). Il giorno che Stripe si accende questa pagina sparisce da sola,
     perché il catalogo risponde acceso:true. I link stanno in config.js → gumroad{}. */
  function scaffaleGumroad(){
    var G = C.gumroad || {}, A = C.amazon || {};
    return [
      {chiavi:["duau"],       titolo:"Da uomo a uomo",     cosa:"Ebook, PDF ed EPUB",          prezzo:"5,99 €",  link:G.duauEbook},
      {chiavi:["sv"],         titolo:"Senza veli",         cosa:"Ebook, PDF ed EPUB",          prezzo:"4,99 €",  link:G.svEbook},
      {chiavi:["pac"],        titolo:"Prenditi a carezze", cosa:G.pacEbook ? "Ebook, PDF ed EPUB" : "Ebook Kindle, su Amazon", prezzo:"4,99 €", link:G.pacEbook || A.pacEbook},
      {chiavi:["duau_audio"], titolo:"Da uomo a uomo",     cosa:"Audiolibro, i capitoli in MP3 e il file unico M4B", prezzo:"9,90 €", link:G.duauAudio},
      {chiavi:["sv_audio"],   titolo:"Senza veli",         cosa:"Audiolibro, i capitoli in MP3 e il file unico M4B", prezzo:"9,90 €", link:G.svAudio},
      {chiavi:["pac_audio"],  titolo:"Prenditi a carezze", cosa:"Audiolibro, i capitoli in MP3 e il file unico M4B", prezzo:"9,90 €", link:G.pacAudio},
    ].filter(function(v){ return !!v.link; });
  }

  function vistaNegozioChiuso(preselezionato, avviso){
    var voci = scaffaleGumroad();
    function cercata(v){ return !!preselezionato && (v.chiavi.indexOf(preselezionato) >= 0 || (v.pratiche && /^pratica_/.test(preselezionato))); }
    var prima = voci.filter(cercata), altre = voci.filter(function(v){ return !cercata(v); });
    function riga(v, inEvidenza){
      return '<div class="libro senza-cover"><div><h3>' + esc(v.titolo) + '</h3><p class="muted piccolo">' + esc(v.cosa) + '</p>' +
        '<div class="azioni"><a class="btn ' + (inEvidenza ? 'btn-pieno' : 'btn-vuoto') + '" href="' + esc(v.link) + '" target="_blank" rel="noopener">Compra, ' + esc(v.prezzo) + ' · subito</a></div></div></div>';
    }
    return '<section class="sez"><div class="testata"><p class="lbl">Negozio</p><h1>Si compra qui</h1>' +
      '<p class="sotto">' + (voci.length ? 'Il negozio dentro l\'app non è aperto in questo momento. Intanto gli stessi libri si comprano da Gumroad: paghi, e il file arriva subito via email. Nessun account da fare.' : 'Il negozio dentro l\'app non è aperto in questo momento. Riprova fra poco: intanto i libri stanno su Amazon, in «I libri».') + '</p></div>' +
      (avviso || "") +
      (prima.length ? '<p class="lbl" style="margin-bottom:.5rem">Quello che cercavi</p><div class="prosa">' + prima.map(function(v){ return riga(v, true); }).join("") + '</div>' : "") +
      (altre.length ? (prima.length ? '<p class="lbl" style="margin:1.2rem 0 .5rem">Gli altri</p>' : "") + '<div class="prosa">' + altre.map(function(v, i){ return riga(v, !prima.length && i === 0); }).join("") + '</div>' : "") +
      '<p class="muted piccolo prosa">I cartacei stanno su Amazon: li trovi in «I libri».</p>' +
      '</section>' + piede();
  }

  /* Il programma ambassador (deciso da Davide il 09/09/2026): un link con ?rif=stefania (o
     morena) dà il 20% di questa vendita a lei. Si legge una volta e si tiene nel telefono come
     la parola d'invito, così sopravvive se la persona guarda un altro libro prima di comprare;
     il worker è quello che decide se il nome è buono, qui si passa avanti senza controllare. */
  function leggiRifAmbassador(qs){
    try {
      if (qs.has("rif")) localStorage.setItem("negozio-rif", qs.get("rif").trim().toLowerCase());
      return localStorage.getItem("negozio-rif") || "";
    } catch (e) { return ""; }
  }

  function vistaNegozio(query){
    var qs = new URLSearchParams(query || "");
    leggiRifAmbassador(qs);
    if (qs.has("ritira")) return vistaNegozioAttesa(function(){ return ritiraNegozio(qs.get("ritira")); }, "Stiamo controllando il pagamento…");
    if (qs.has("apri")) return vistaNegozioAttesa(function(){ return apriMieiLibri(qs.get("apri")); }, "Un attimo, apriamo i tuoi libri…");
    var avviso = qs.has("annullato") ? '<p class="avviso">Hai annullato: non è stato addebitato niente.</p>' : "";
    // ?libro=sv (o duau, o una delle tre chiavi audio pac_audio/sv_audio/duau_audio): chi arriva
    // da un link che nomina già il prodotto (dal Bibliotecario, o dal bottone Audiolibro nei
    // libri) lo trova con la spunta già messa, invece di dover scegliere. Il confronto è con la
    // chiave del catalogo così com'è: non serve elencare le chiavi qui, vale per qualunque prodotto.
    // Più chiavi separate da virgola (?libro=duau_audio,sv_audio) arrivano tutte spuntate.
    var preselezionato = qs.get("libro") || "";
    return vistaNegozioAttesa(function(){
      // Negozio spento, o worker che non risponde: si manda a Gumroad invece di dare un errore.
      return leggiStatoNegozio().then(function(d){
        if (!d.acceso) return vistaNegozioChiuso(preselezionato, avviso);
        return vistaNegozioScelta(d.prodotti || [], avviso, preselezionato, qs.has("regalo"));
      });
    }, "Un attimo, apriamo il negozio…");
  }

  function vistaNegozioAttesa(promessa, testoAttesa){
    // Si mette il risultato solo se la persona è ancora sulla stessa pagina (negozio, regalo, …):
    // se nel frattempo ha cambiato scheda, non le si scrive sopra (18/12/2026: prima guardava solo #negozio).
    var paginaDiPartenza = location.hash || "";
    promessa().then(function(html){ if ((location.hash || "") === paginaDiPartenza) { vista.innerHTML = html; window.scrollTo(0,0); } });
    return '<section class="sez"><div class="testata"><p class="lbl">Negozio</p><h1>Negozio</h1></div><p class="attesa muted">' + esc(testoAttesa) + '</p></section>';
  }

  function vistaNegozioScelta(prodotti, avviso, preselezionato, regalo){
    var disponibili = prodotti.filter(function(p){ return p.pronto !== false; });
    var inArrivo = prodotti.filter(function(p){ return p.pronto === false; });
    // Una riga del negozio: copertina del libro, spunta, titolo e prezzo. `nota` è la riga piccola
    // sopra («Aggiungi anche…», «Va spesso insieme a…»).
    function prezzo(p){ return typeof p.prezzo === "number" ? (p.prezzo / 100).toFixed(2).replace(".", ",") + " €" : ""; }
    function riga(p, spuntato, nota){
      var L = LIBRI[p.chiave] || {};
      var Lc = LIBRI[String(p.chiave).replace(/_audio$/, "")] || L;
      return '<label class="libro' + (Lc.cover ? '' : ' senza-cover') + '" style="cursor:pointer">' + immagineCover(Lc, "") +
        '<div>' + (nota ? '<p class="lbl">' + esc(nota) + '</p>' : '') +
        '<h3><input type="checkbox" name="prodotto" value="' + esc(p.chiave) + '" style="margin-right:.5rem"' + (spuntato ? ' checked' : '') + '>' + esc(p.titolo) + (prezzo(p) ? ' <span class="muted piccolo" style="font-weight:400">· ' + esc(prezzo(p)) + '</span>' : '') + '</h3><p class="muted piccolo">' + esc(p.sotto || L.sotto || "") + '</p></div></label>';
    }
    var scelti = preselezionato ? preselezionato.split(",") : [];
    var perChiave = {}; disponibili.forEach(function(p){ perChiave[p.chiave] = p; });
    var base = scelti.length ? scelti[0].replace(/_audio$/, "") : "";
    var righe, titolo = "Scegli e compra", sotto = "Pagamento in italiano, il libro arriva via email, e resta sempre tuo in «I miei libri».";
    if (base && (perChiave[base] || perChiave[base + "_audio"])) {
      // Chi arriva da un libro (18/12/2026, Davide: «non può avere la lista di tutti quanti gli altri,
      // diventa lungo e noioso»): il suo libro, l'audiolibro accanto, il pagamento subito. Sotto, se
      // vuole, due libri affini all'argomento e le pratiche; tutto il resto chiuso in «Gli altri».
      var presi = {};
      var carrello = [base, base + "_audio"].filter(function(k){ return perChiave[k]; }).map(function(k){
        presi[k] = true; var e = perChiave[k], scelto = scelti.indexOf(k) >= 0;
        return riga(e, scelto, scelto ? "" : (/_audio$/.test(k) ? "Aggiungi anche l'audiolibro, se vuoi" : "Aggiungi anche l'ebook, se vuoi"));
      });
      var proposte = (AFFINI[base] || []).filter(function(k){ return perChiave[k] && !presi[k]; }).slice(0, 2).map(function(k){
        presi[k] = true; return riga(perChiave[k], scelti.indexOf(k) >= 0, "Sullo stesso argomento");
      });
      if (perChiave.pratiche_tutte && base !== "pratiche_tutte") { presi.pratiche_tutte = true; proposte.push(riga(perChiave.pratiche_tutte, scelti.indexOf("pratiche_tutte") >= 0, "Le pratiche di un minuto, tutte")); }
      var altri = disponibili.filter(function(p){ return !presi[p.chiave] && scelti.indexOf(p.chiave) < 0; });
      var altriScelti = disponibili.filter(function(p){ return !presi[p.chiave] && scelti.indexOf(p.chiave) >= 0; });
      titolo = regalo ? "Un regalo" : (/_audio$/.test(scelti[0]) ? "Il tuo audiolibro" : "Il tuo libro");
      // In regalo (18/12/2026): si paga qui, e l'email è quella di chi lo riceve. Il worker non fa
      // differenza: consegna all'indirizzo che gli arriva, e la ricevuta di Stripe va a chi paga.
      sotto = regalo ? "Paghi tu, e ti arriva un biglietto: un link da mandare a chi vuoi, su WhatsApp o dove preferisci. Chi lo apre scarica il libro subito, senza lasciare niente. Non serve la sua email." : "Paghi in italiano, arriva via email, e resta sempre tuo in «I miei libri».";
      righe = '<p class="lbl">Nel carrello</p><div class="prosa">' + carrello.join("") + altriScelti.map(function(p){ return riga(p, true, ""); }).join("") + '</div>' +
        (proposte.length ? '<p class="lbl" style="margin-top:1.4rem">Prima di pagare, se vuoi</p><div class="prosa">' + proposte.join("") + '</div>' : '') +
        (altri.length ? '<details class="altri-libri"><summary class="muted piccolo">Gli altri libri (' + altri.length + ')</summary><div class="prosa">' + altri.map(function(p){ return riga(p, false, ""); }).join("") + '</div></details>' : '');
    } else {
      righe = '<div class="prosa">' + disponibili.map(function(p){ return riga(p, scelti.indexOf(p.chiave) >= 0, ""); }).join("") + '</div>';
    }
    var rigaInArrivo = inArrivo.length ? '<p class="muted piccolo">In arrivo: ' + esc(inArrivo.map(function(p){ return p.titolo; }).join(", ")) + '.</p>' : "";
    return '<section class="sez"><div class="testata"><p class="lbl">Negozio</p><h1>' + esc(titolo) + '</h1>' +
      '<p class="sotto">' + esc(sotto) + '</p></div>' +
      (avviso || "") +
      '<form id="modulo-negozio" class="sez">' +
      righe + rigaInArrivo +
      '<div class="modulo-email">' + (regalo ? '<input type="text" name="da" maxlength="40" placeholder="Da parte di… (facoltativo: il tuo nome, se vuoi che lo sappia)" autocomplete="off">' : '') +
      '<input type="email" name="email" placeholder="' + (regalo ? "La tua email: qui arriva il biglietto da mandare" : "La tua email, dove arriva il libro") + '" required>' +
      '<label class="consenso"><input type="checkbox" name="informativa" required><span>Ho letto <a href="' + esc(BASE_SITO) + 'privacy.html" target="_blank" rel="noopener">l\'informativa privacy</a>: l\'email serve a consegnare il libro.</span></label>' +
      '<label class="consenso"><input type="checkbox" name="subito" required><span>Voglio il libro subito, e so che così rinuncio al diritto di recesso di 14 giorni (l\'articolo 59 del Codice del Consumo: vale per ogni contenuto digitale che parte prima).</span></label>' +
      '<div class="azioni"><button class="btn btn-pieno" type="submit">Vai al pagamento</button></div>' +
      '<p class="errore piccolo" id="negozio-errore" hidden></p></div>' +
      '</form>' +
      '<div class="carta"><p class="lbl" style="margin-bottom:.5rem">Hai già comprato?</p>' +
      '<form id="modulo-miei-libri" class="modulo-email"><input type="email" name="email" placeholder="La tua email" required>' +
      '<label class="consenso"><input type="checkbox" name="informativa" required><span>Ho letto <a href="' + esc(BASE_SITO) + 'privacy.html" target="_blank" rel="noopener">l\'informativa privacy</a>.</span></label>' +
      '<div class="azioni"><button class="btn btn-vuoto" type="submit">Ritrova i miei libri</button></div>' +
      '<p class="piccolo muted" id="miei-libri-esito"></p>' +
      '</form></div>' +
      '<p class="muted piccolo" style="margin-top:1rem">Qualcosa non torna? <a href="#aiuto">Domande e risposte</a>, e in fondo c\'è Davide.</p>' +
      '</section>' + piede();
  }

  vista.addEventListener("submit", function(ev){
    var f = ev.target.closest("#modulo-negozio");
    if (!f) return;
    ev.preventDefault();
    var prodotti = Array.prototype.map.call(f.querySelectorAll('input[name="prodotto"]:checked'), function(i){ return i.value; });
    var email = f.querySelector('input[name="email"]').value.trim();
    var campoDa = f.querySelector('input[name="da"]'), regalo = !!campoDa, da = campoDa ? campoDa.value.trim() : "";
    var subito = f.querySelector('input[name="subito"]').checked;
    var informativa = f.querySelector('input[name="informativa"]').checked;   // presa visione (studio legale, 01/11/2026)
    var erroreEl = f.querySelector("#negozio-errore");
    erroreEl.hidden = true;
    if (!prodotti.length) { erroreEl.textContent = "Scegli almeno un libro."; erroreEl.hidden = false; return; }
    if (!informativa) { erroreEl.textContent = "Prima la spunta dell'informativa privacy."; erroreEl.hidden = false; return; }
    if (!subito) { erroreEl.textContent = "Serve la spunta: il libro arriva subito, e va detto prima di pagare."; erroreEl.hidden = false; return; }
    var bottone = f.querySelector('button[type="submit"]');
    bottone.disabled = true; bottone.textContent = "Un attimo…";
    var rif = (function(){ try { return localStorage.getItem("negozio-rif") || ""; } catch (e) { return ""; } })();
    fetch(SERVIZIO + "/negozio/compra", {
      method: "POST", headers: {"content-type":"application/json"},
      body: JSON.stringify({prodotti: prodotti, email: email, subito: subito, informativa: informativa, rif: rif, regalo: regalo, da: da}),
    }).then(function(r){ return r.json().then(function(d){ return {ok:r.ok, d:d}; }); })
      .then(function(res){
        if (!res.ok || !res.d.url) throw new Error((res.d && res.d.errore) || "Errore");
        location.href = res.d.url;
      })
      .catch(function(e){
        bottone.disabled = false; bottone.textContent = "Vai al pagamento";
        erroreEl.textContent = (e && e.message) || "Qualcosa non ha funzionato. Riprova fra poco.";
        erroreEl.hidden = false;
      });
  });

  vista.addEventListener("submit", function(ev){
    var f = ev.target.closest("#modulo-miei-libri");
    if (!f) return;
    ev.preventDefault();
    var email = f.querySelector('input[name="email"]').value.trim();
    var informativa = f.querySelector('input[name="informativa"]').checked;   // presa visione (studio legale, 01/11/2026)
    var esitoEl = f.querySelector("#miei-libri-esito");
    var bottone = f.querySelector('button[type="submit"]');
    if (!informativa) { esitoEl.textContent = "Prima la spunta dell'informativa privacy."; return; }
    bottone.disabled = true;
    fetch(SERVIZIO + "/negozio/richiedi", {
      method: "POST", headers: {"content-type":"application/json"},
      body: JSON.stringify({email: email, informativa: informativa}),
    }).then(function(r){ return r.json(); })
      .then(function(d){ esitoEl.textContent = d.messaggio || "Controlla la posta."; })
      .catch(function(){ esitoEl.textContent = "Non sono riuscito a mandarlo. Riprova fra poco."; })
      .then(function(){ bottone.disabled = false; });
  });

  function caricaTitoliNegozio(){
    if (Object.keys(NEGOZIO_TITOLI).length) return Promise.resolve();
    return fetch(SERVIZIO + "/negozio/catalogo").then(function(r){ return r.json(); })
      .then(function(d){ (d.prodotti || []).forEach(function(p){ NEGOZIO_TITOLI[p.chiave] = p.titolo; }); })
      .catch(function(){});   // se il catalogo non risponde, si mostrano comunque le chiavi
  }

  function ritiraNegozio(sessione){
    // Chi arriva qui viene dal ritorno di Stripe: potrebbe non aver mai visto il catalogo
    // in questa visita, quindi NEGOZIO_TITOLI potrebbe essere ancora vuoto.
    return caricaTitoliNegozio().then(function(){
      return fetch(SERVIZIO + "/negozio/ritira?s=" + encodeURIComponent(sessione));
    }).then(function(r){ return r.json(); })
      .then(function(d){
        if (!d.pronta) return '<section class="sez"><div class="testata"><p class="lbl">Negozio</p><h1>Un momento ancora</h1></div>' +
          '<p class="sotto">Il pagamento non risulta ancora concluso. Se hai appena pagato, aspetta qualche secondo e <a href="' + esc(location.hash) + '" onclick="location.reload();return false">riprova</a>.</p></section>' + piede();
        var titoli = d.prodotti.map(function(k){ return NEGOZIO_TITOLI[k] || k; });
        if (d.regalo && d.biglietto) return vistaRegaloPronto(d.biglietto, titoli, d.da || "");
        return '<section class="sez"><div class="testata"><p class="lbl">Negozio</p><h1>Fatto</h1></div>' +
          '<p class="sotto">' + (titoli.length > 1 ? "I tuoi libri (" + esc(titoli.join(", ")) + ") sono" : "«" + esc(titoli[0]) + "» è") + ' in arrivo via email. Controlla anche la posta indesiderata.</p>' +
          '<p class="muted piccolo">L\'email porta anche il link a «I miei libri»: da lì li ritrovi quando vuoi, senza password.</p>' +
          '<div class="azioni"><a class="btn btn-vuoto" href="#negozio">Torna al negozio</a></div></section>' + piede();
      });
  }

  /* ---------- il regalo (18/12/2026): chi paga riceve un biglietto e lo manda; chi lo apre scarica ---------- */
  function testoRegalo(titoli, biglietto, da){
    var link = BASE_SITO + "app/#regalo?b=" + encodeURIComponent(biglietto);
    return "Ti ho mandato un libro: «" + titoli.join("», «") + "». Non devi leggerlo adesso, e non devi dirmi niente.\nLo apri qui: " + link + (da ? "\n— " + da : "");
  }
  function vistaRegaloPronto(biglietto, titoli, da){
    var testo = testoRegalo(titoli, biglietto, da);
    var link = BASE_SITO + "app/#regalo?b=" + encodeURIComponent(biglietto);
    return '<section class="sez"><div class="testata"><p class="lbl">Il regalo</p><h1>Il tuo regalo è pronto</h1>' +
      '<p class="sotto">Questo è il biglietto: un link. Lo mandi tu, a chi vuoi, su WhatsApp o dove preferisci. Chi lo apre trova «' + esc(titoli.join(", ")) + '» e lo scarica subito, senza lasciare niente. Vale sei mesi.</p></div>' +
      '<div class="carta"><p class="lbl">Il messaggio, già scritto</p><p id="testo-regalo" style="white-space:pre-line;line-height:1.6">' + esc(testo) + '</p>' +
      '<div class="azioni"><button class="btn btn-pieno" type="button" data-manda-regalo="' + esc(biglietto) + '" data-titoli="' + esc(titoli.join("|")) + '" data-da="' + esc(da) + '">Mandalo</button>' +
      '<a class="btn btn-vuoto" href="https://wa.me/?text=' + encodeURIComponent(testo) + '" target="_blank" rel="noopener">Su WhatsApp</a>' +
      '<button class="btn btn-linea" type="button" data-copia-testo="' + esc(testo) + '">Copia il testo</button></div></div>' +
      '<div class="carta"><p class="lbl">Solo il link</p><p class="muted piccolo" style="word-break:break-all">' + esc(link) + '</p>' +
      '<div class="azioni"><button class="btn btn-linea" type="button" data-copia-testo="' + esc(link) + '">Copia il link</button></div></div>' +
      '<p class="muted piccolo">Lo stesso biglietto è nella tua email, con la ricevuta: puoi mandarlo anche da lì, quando vuoi. Si tiene una volta sola.</p>' +
      '<div class="azioni"><a class="btn btn-vuoto" href="#libri">Torna ai libri</a></div></section>' + piede();
  }
  function vistaRegaloDaBiglietto(query){
    var qs = new URLSearchParams(query || ""), b = qs.get("b") || "";
    if (!b) return nonTrovato();
    return vistaNegozioAttesa(function(){
      return fetch(SERVIZIO + "/negozio/regalo?b=" + encodeURIComponent(b)).then(function(r){ return r.json().then(function(d){ return {ok: r.ok, d: d}; }); })
        .then(function(res){
          if (!res.ok) return '<section class="sez"><div class="testata"><p class="lbl">Il regalo</p><h1>Questo biglietto non vale più</h1></div><p class="sotto">' + esc((res.d && res.d.errore) || "") + '</p></section>' + piede();
          return vistaRegaloPronto(b, (res.d.prodotti || []).map(function(p){ return p.titolo; }), res.d.da || "");
        });
    }, "Un attimo…");
  }
  function vistaRegalo(query){
    var qs = new URLSearchParams(query || ""), b = qs.get("b") || "";
    if (!b) return nonTrovato();
    return vistaNegozioAttesa(function(){
      return fetch(SERVIZIO + "/negozio/regalo?b=" + encodeURIComponent(b))
        .then(function(r){ return r.json().then(function(d){ return {ok: r.ok, d: d}; }); })
        .then(function(res){
          if (!res.ok) return '<section class="sez"><div class="testata"><p class="lbl">Il regalo</p><h1>Questo biglietto non vale più</h1></div>' +
            '<p class="sotto">' + esc((res.d && res.d.errore) || "È scaduto, o il link è arrivato storto.") + ' Chiedi a chi te l\'ha mandato di rimandartelo, oppure <a href="#aiuto">scrivici</a>.</p></section>' + piede();
          var lista = res.d.prodotti || [], da = res.d.da || "";
          var righe = lista.map(function(p){
            var Lc = LIBRI[String(p.chiave).replace(/_audio$/, "")] || {};
            var base = SERVIZIO + '/negozio/regalo/scarica?b=' + encodeURIComponent(b) + '&prodotto=' + esc(p.chiave) + '&formato=';
            var bottoni = p.tipo === "audio"
              ? '<a class="btn btn-pieno" href="' + base + 'm4b">Scarica l\'audiolibro</a>'
              : '<a class="btn btn-pieno" href="' + base + 'pdf">Scarica il PDF</a><a class="btn btn-vuoto" href="' + base + 'epub">Scarica l\'EPUB</a>';
            return '<div class="libro' + (Lc.cover ? '' : ' senza-cover') + '">' + immagineCover(Lc, "") + '<div><h3>' + esc(p.titolo) + '</h3>' +
              (Lc.sotto ? '<p class="muted piccolo">' + esc(Lc.sotto) + '</p>' : '') + '<div class="azioni">' + bottoni + '</div>' +
              (Lc.pagina ? '<p class="piccolo"><a href="#libro/' + esc(String(p.chiave).replace(/_audio$/, "")) + '">Di cosa parla</a></p>' : '') + '</div></div>';
          }).join("");
          return '<section class="sez"><div class="testata"><p class="lbl">Un regalo</p><h1>' + (da ? esc(da) + ' ti ha regalato un libro' : 'Qualcuno ti ha regalato un libro') + '</h1>' +
            '<p class="sotto">Non devi fare niente: scaricalo e basta. Il PDF ha le pagine del libro di carta, l\'EPUB si adatta allo schermo; l\'audiolibro è un file con i capitoli. Qui non resta niente di tuo.</p></div>' +
            '<div class="prosa">' + righe + '</div>' +
            '<div class="carta"><p class="lbl">Se vuoi averlo anche in «I miei libri»</p><p class="muted piccolo">Facoltativo. Con la tua email lo ritrovi quando vuoi, anche da un altro telefono. Si tiene una volta sola.</p>' +
            (res.d.tenuto ? '<p class="piccolo">Questo regalo è già stato tenuto. Puoi scaricare i file da qui finché il biglietto vale.</p>' :
            '<form id="modulo-tieni-regalo" class="modulo-email" data-biglietto="' + esc(b) + '"><input type="email" name="email" placeholder="La tua email" required>' +
            '<label class="consenso"><input type="checkbox" name="informativa" required><span>Ho letto <a href="' + esc(BASE_SITO) + 'privacy.html" target="_blank" rel="noopener">l\'informativa privacy</a>: l\'email serve a ritrovare il libro.</span></label>' +
            '<div class="azioni"><button class="btn btn-vuoto" type="submit">Tienilo con la mia email</button></div><p class="piccolo muted" id="tieni-esito"></p></form>') + '</div>' +
            '<p class="muted piccolo">Gli altri libri di Davide Scuderi stanno in <a href="#libri">I libri</a>.</p></section>' + piede();
        });
    }, "Un attimo, apriamo il regalo…");
  }

  vista.addEventListener("click", function(ev){
    var m = ev.target.closest("[data-manda-regalo]"), c = ev.target.closest("[data-copia-testo]");
    if (m) {
      var testo = testoRegalo(m.getAttribute("data-titoli").split("|"), m.getAttribute("data-manda-regalo"), m.getAttribute("data-da") || "");
      if (navigator.share) { navigator.share({text: testo}).catch(function(){}); }
      else { copia(testo); m.textContent = "Copiato: incollalo dove vuoi"; }
    }
    if (c) { copia(c.getAttribute("data-copia-testo")); var prima = c.textContent; c.textContent = "Copiato"; setTimeout(function(){ c.textContent = prima; }, 1500); }
  });
  function copia(testo){ try { navigator.clipboard.writeText(testo); } catch (e) { var t = document.createElement("textarea"); t.value = testo; document.body.appendChild(t); t.select(); try { document.execCommand("copy"); } catch (e2) {} document.body.removeChild(t); } }

  vista.addEventListener("submit", function(ev){
    var f = ev.target.closest("#modulo-tieni-regalo");
    if (!f) return;
    ev.preventDefault();
    var esito = f.querySelector("#tieni-esito"), email = f.querySelector('input[name="email"]').value.trim(), informativa = f.querySelector('input[name="informativa"]').checked;
    if (!informativa) { esito.textContent = "Prima la spunta dell'informativa privacy."; return; }
    var bottone = f.querySelector("button"); bottone.disabled = true; esito.textContent = "Un attimo…";
    fetch(SERVIZIO + "/negozio/regalo/tieni", {method: "POST", headers: {"content-type": "application/json"}, body: JSON.stringify({b: f.getAttribute("data-biglietto"), email: email, informativa: true})})
      .then(function(r){ return r.json().then(function(d){ return {ok: r.ok, d: d}; }); })
      .then(function(res){ esito.textContent = (res.d && (res.d.messaggio || res.d.errore)) || (res.ok ? "Fatto." : "Qualcosa non ha funzionato."); if (!res.ok) bottone.disabled = false; })
      .catch(function(){ esito.textContent = "Qualcosa non ha funzionato. Riprova fra poco."; bottone.disabled = false; });
  });

  function apriMieiLibri(link){
    return fetch(SERVIZIO + "/negozio/apri?t=" + encodeURIComponent(link))
      .then(function(r){ return r.json().then(function(d){ return {ok:r.ok, d:d}; }); })
      .then(function(res){
        if (!res.ok) return '<section class="sez"><div class="testata"><p class="lbl">Negozio</p><h1>Link scaduto</h1></div>' +
          '<p class="sotto">' + esc((res.d && res.d.errore) || "Chiedine uno nuovo.") + '</p><div class="azioni"><a class="btn btn-pieno" href="#negozio">Vai al negozio</a></div></section>' + piede();
        var lista = res.d.prodotti || [];
        if (!lista.length) return '<section class="sez"><div class="testata"><p class="lbl">I miei libri</p><h1>Non c\'è ancora niente</h1></div>' +
          '<p class="sotto">Con questa email non risulta nessun acquisto.</p><div class="azioni"><a class="btn btn-pieno" href="#negozio">Vai al negozio</a></div></section>' + piede();
        var righe = lista.map(function(p){
          var base = SERVIZIO + '/negozio/scarica?t=' + encodeURIComponent(link) + '&prodotto=' + esc(p.chiave) + '&formato=';
          var bottoni = p.tipo === "audio"
            ? '<a class="btn btn-pieno" href="' + base + 'm4b">Scarica l\'audiolibro</a>'
            : '<a class="btn btn-pieno" href="' + base + 'pdf">Scarica il PDF</a><a class="btn btn-vuoto" href="' + base + 'epub">Scarica l\'EPUB</a>';
          return '<div class="libro senza-cover"><div><h3>' + esc(p.titolo) + '</h3><div class="azioni">' + bottoni + '</div></div></div>';
        }).join("");
        return '<section class="sez"><div class="testata"><p class="lbl">I miei libri</p><h1>Tutto quello che hai comprato</h1></div>' + righe + '</section>' + piede();
      });
  }

  function vistaDimmi(){
    return '<section class="sez"><div class="testata"><p class="lbl">Dimmi tu</p><h1>Di cosa vuoi che parli qui</h1>' +
      '<p class="sotto">Questa è una versione di prova. Quello che scrivi arriva a me, e decide le prossime settimane.</p></div>' +
      '<form id="modulo-dimmi" class="sez"><div><p class="lbl" style="margin-bottom:.7rem">Gli argomenti che ti riguardano</p><div class="scelte">' +
      TEMI_DIMMI.map(function(t){ return '<label><input type="checkbox" name="tema" value="' + esc(t) + '">' + esc(t) + '</label>'; }).join("") + '</div></div>' +
      '<div><p class="lbl" style="margin-bottom:.7rem">Se vuoi, due righe</p><textarea name="testo" placeholder="Cosa ti è rimasto addosso di quello che hai letto. O cosa non trovi. E se l\'app ti ha dato problemi a installarla, scrivimelo qui: è la cosa che mi serve di più adesso."></textarea></div>' +
      '<div class="azioni"><button class="btn btn-pieno" type="submit" data-via="whatsapp">Mandalo su WhatsApp</button><button class="btn btn-vuoto" type="submit" data-via="email">Mandalo per email</button></div>' +
      '<p class="muted piccolo">Si apre WhatsApp o la posta col messaggio già scritto: lo leggi, lo cambi, lo mandi tu. Qui dentro non resta niente.</p></form></section>' + sezioneEmail("dimmi") + piede();
  }

  function sezioneCantiere(){
    var c = dati.cantiere || [];
    if (!c.length) return "";
    var lav = c.filter(function(x){ return x.stato === "lavorazione"; }), cant = c.filter(function(x){ return x.stato === "cantiere"; });
    var h = '<section class="sez"><div class="testata"><p class="lbl">I prossimi</p><h2>Quali vuoi leggere?</h2><p class="sotto">Libri sulle scene della vita di un uomo, non sui suoi problemi. Non sono ancora scritti: li scrivo uno alla volta. Tocca quelli che vorresti leggere e mandameli col bottone in fondo: comincio da quelli.</p></div>';
    if (lav.length) h += '<div class="prosa">' + lav.map(function(x){ return '<div class="cantiere-libro"><p class="lbl">In lavorazione</p><p class="titolo">' + esc(x.titolo) + '</p><p class="muted piccolo">' + esc(x.sotto) + '</p><div class="azioni-mini"><a class="btn btn-linea" href="' + esc(urlAvvisami(x.titolo)) + '" target="_blank" rel="noopener">Avvisami quando esce</a></div></div>'; }).join("") + '</div>';
    h += '<form id="modulo-cantiere" class="sez"><div class="scelte scelte-lunghe">' +
      cant.map(function(x){ return '<label><input type="checkbox" name="libro" value="' + esc(x.titolo) + '">' + esc(x.titolo) + '</label>'; }).join("") + '</div>' +
      '<div class="azioni"><button class="btn btn-pieno" type="submit" data-via="whatsapp">Mandalo su WhatsApp</button><button class="btn btn-vuoto" type="submit" data-via="email">Per email</button></div>' +
      '<p class="muted piccolo">Si apre WhatsApp o la posta col messaggio già scritto: lo mandi tu. Qui non resta niente.</p></form></section>';
    return h;
  }
  vista.addEventListener("submit", function(ev){
    var f = ev.target.closest("#modulo-cantiere");
    if (!f) return;
    ev.preventDefault();
    var via = (ev.submitter && ev.submitter.getAttribute("data-via")) || "whatsapp";
    var libri = Array.prototype.map.call(f.querySelectorAll('input[name="libro"]:checked'), function(i){ return "«" + i.value + "»"; });
    if (!libri.length) return;
    var msg = "Ciao Davide, dei prossimi libri vorrei leggere " + libri.join(", ") + ".";
    if (via === "email") location.href = "mailto:" + EMAIL + "?subject=" + encodeURIComponent("I prossimi libri") + "&body=" + encodeURIComponent(msg);
    else window.open("https://wa.me/" + WHATSAPP + "?text=" + encodeURIComponent(msg), "_blank", "noopener");
  });

  vista.addEventListener("submit", function(ev){
    var f = ev.target.closest("#modulo-dimmi");
    if (!f) return;
    ev.preventDefault();
    var via = (ev.submitter && ev.submitter.getAttribute("data-via")) || "whatsapp";
    var temi = Array.prototype.map.call(f.querySelectorAll('input[name="tema"]:checked'), function(i){ return i.value; });
    var testo = f.querySelector('textarea[name="testo"]').value.trim();
    var msg = "Ciao Davide, ti scrivo dalla tua app." +
      (temi.length ? "\nMi riguardano: " + temi.join(", ") + "." : "") +
      (testo ? "\n\n" + testo : "");
    if (via === "email") location.href = "mailto:" + EMAIL + "?subject=" + encodeURIComponent("Dalla tua app") + "&body=" + encodeURIComponent(msg);
    else window.open("https://wa.me/" + WHATSAPP + "?text=" + encodeURIComponent(msg), "_blank", "noopener");
  });

  /* ---------- la posta del lunedì (chiesto da Davide l'08/09/2026: «nell'app non c'è la parte
     per lasciare la mail») ----------
     Stesso modulo Brevo del sito (config.js → modulo), stessa ORIGINE «pagine» della home, così
     entra nella stessa automazione: una pagina il lunedì alle sette. Da dove viene lo dice
     UTM_SOURCE = app, che in Brevo esiste già. L'email non passa da qui: va dritta a Brevo. */
  function sezioneEmail(da){
    return '<section class="sez posta"><div class="testata"><p class="lbl">Per posta</p><h2>Una pagina ogni lunedì.</h2>' +
      '<p class="sotto">Una pagina vera dai libri, ogni lunedì alle sette. Un problema, e quello che il libro ne dice. Niente altro.</p></div>' +
      '<form class="modulo-email" data-da="' + esc(da || "app") + '" novalidate>' +
      '<label class="lbl" style="position:absolute;left:-9999px">Il tuo indirizzo email</label>' +
      '<input name="EMAIL" type="email" required placeholder="la-tua-mail@esempio.it" autocomplete="email" inputmode="email">' +
      '<label class="consenso"><input type="checkbox" name="PRESA_VISIONE" required><span>Ho letto <a href="' + esc(BASE_SITO) + 'privacy.html" target="_blank" rel="noopener">l\'informativa privacy</a>.</span></label>' +
      '<label class="consenso"><input type="checkbox" name="OPT_IN" required><span>Sì, una pagina il lunedì. Posso cancellarmi con un clic. <a href="' + esc(BASE_SITO) + 'privacy.html" target="_blank" rel="noopener">Come tratto i dati</a>.</span></label>' +
      '<div class="azioni"><button class="btn btn-pieno" type="submit">Mandamela il lunedì</button></div>' +
      '<p class="esito muted piccolo" hidden>Fatto. La prima pagina arriva lunedì alle sette.</p>' +
      '<p class="errore piccolo" hidden></p>' +
      '<p class="muted piccolo">Una pagina il lunedì, e niente altro. Un clic per cancellarti, in fondo a ogni messaggio.</p></form></section>';
  }
  function vistaEmail(){ return sezioneEmail("email") + piede(); }

  vista.addEventListener("submit", function(ev){
    var f = ev.target.closest(".modulo-email");
    if (!f) return;
    ev.preventDefault();
    var campo = f.querySelector('input[type="email"]'), ok = f.querySelector('input[name="OPT_IN"]');
    var visto = f.querySelector('input[name="PRESA_VISIONE"]');   // presa visione dell'informativa (studio legale, 01/11/2026)
    var esito = f.querySelector(".esito"), errore = f.querySelector(".errore"), bottone = f.querySelector("button");
    function dico(m){ errore.textContent = m; errore.hidden = false; }
    errore.hidden = true;
    if (!campo.value || campo.validity.valid === false) { dico("Controlla l'indirizzo: manca qualcosa."); return; }
    if (visto && !visto.checked) { dico("Prima la spunta dell'informativa privacy: senza, l'indirizzo non parte."); return; }
    if (!ok.checked) { dico("Serve la spunta: senza il tuo consenso non posso scriverti."); return; }
    if (!C.modulo) { dico("Il modulo non è ancora collegato al servizio email."); return; }
    var d = new FormData();
    d.append(C.campoEmail || "EMAIL", campo.value);
    Object.keys(C.campiExtra || {}).forEach(function(k){ d.append(k, C.campiExtra[k]); });
    d.append("ORIGINE", "pagine");
    d.append("UTM_SOURCE", "app");
    d.append("UTM_CAMPAIGN", "");
    d.append("UTM_CONTENUTO", f.getAttribute("data-da") || "app");
    bottone.disabled = true; bottone.textContent = "Un attimo…";
    fetch(C.modulo, {method:"POST", body:d, mode:"no-cors"})
      .then(function(){ campo.value = ""; ok.checked = false; if (visto) visto.checked = false; bottone.hidden = true; esito.hidden = false; })
      .catch(function(){
        // se la richiesta non parte, si lascia fare al browser: Brevo mostra la sua pagina
        f.setAttribute("action", C.modulo); f.setAttribute("method", "POST");
        var h = function(n, v){ var i = document.createElement("input"); i.type = "hidden"; i.name = n; i.value = v; f.appendChild(i); };
        Object.keys(C.campiExtra || {}).forEach(function(k){ h(k, C.campiExtra[k]); });
        h("ORIGINE", "pagine"); h("UTM_SOURCE", "app"); h("UTM_CONTENUTO", f.getAttribute("data-da") || "app");
        if (visto) visto.disabled = true;   // a Brevo non serve: resta un campo della pagina
        f.submit();
      });
  });

  /* ---------- l'aiuto (18/12/2026, Davide: «uno spazio domande risposte… poi "parla con noi" con un
     bot… se non risolve, il mio numero: contattaci direttamente su WhatsApp») ---------- */
  function vistaAiuto(apri){
    var gruppi = dati.aiuto || [], wa = dati.whatsapp || {};
    var waLink = (wa.link || "https://wa.me/393481514382") + "?text=" + encodeURIComponent("Ciao Davide, ti scrivo dall'app dei libri: ");
    var h = '<section class="sez"><div class="testata"><p class="lbl">Aiuto</p><h1>Domande e risposte</h1>' +
      '<p class="sotto">Se è aperto, come si paga, come si ritrova un libro comprato, come si regala, come si legge e si ascolta, i resi. Se non trovi la tua domanda, sotto c\'è <a href="#aiuto/parla">Parla con noi</a>, e dopo c\'è Davide.</p></div>' +
      '<div class="modulo-email"><input type="search" id="cerca-faq" placeholder="Cerca una parola: email, regalo, Kindle, rimborso…" aria-label="Cerca fra le domande" autocomplete="off"></div>';
    gruppi.forEach(function(g){
      h += '<section class="faq-gruppo"><h2>' + esc(g.gruppo) + '</h2>' + g.domande.map(function(d){
        return '<details class="faq" id="' + esc(d.id) + '"' + (apri === d.id ? ' open' : '') + '><summary>' + esc(d.domanda) + '</summary><div class="faq-r">' + d.risposta + '</div></details>';
      }).join("") + '</section>';
    });
    h += '<p class="muted piccolo" id="faq-niente" hidden>Nessuna domanda con quella parola. Prova con un\'altra, o chiedi qui sotto.</p>' +
      '<div class="carta" id="parla-con-noi"><p class="lbl">Parla con noi</p><h2>Chiedi qui, in due righe.</h2>' +
      '<p class="muted piccolo">Risponde un programma, non una persona: sa quello che c\'è scritto in questa pagina e niente di più. Non scrivere email, numeri di carta o cose tue: non servono. Se non sa rispondere, ti manda da Davide.</p>' +
      '<div class="chat" id="chat-aiuto" aria-live="polite"></div>' +
      '<form id="modulo-aiuto" class="modulo-email">' +
      '<label class="consenso"><input type="checkbox" name="informativa" required><span>Ho letto <a href="' + esc(BASE_SITO) + 'privacy.html" target="_blank" rel="noopener">l\'informativa privacy</a>. Quello che scrivo qui non viene conservato.</span></label>' +
      '<div class="chat-riga"><input type="text" name="domanda" maxlength="1500" placeholder="La tua domanda" required autocomplete="off"><button class="btn btn-pieno" type="submit">Chiedi</button></div>' +
      '<p class="errore piccolo" id="aiuto-errore" hidden></p></form></div>' +
      '<div class="carta"><p class="lbl">Se non basta</p><h2>Contattaci direttamente su WhatsApp.</h2>' +
      '<p class="muted piccolo">Risponde Davide, per le cose del negozio, dei file e dei libri. Non è un servizio di emergenza e non è uno studio: da qui non si prendono appuntamenti.</p>' +
      '<div class="azioni"><a class="btn btn-pieno" href="' + esc(waLink) + '" target="_blank" rel="noopener">WhatsApp · ' + esc(wa.numero || "348 151 4382") + '</a><a class="btn btn-vuoto" href="mailto:davidescuderi1981@gmail.com">Per email</a></div></div>' +
      '</section>' + piede();
    if (apri === "parla") setTimeout(function(){ var el = document.getElementById("parla-con-noi"); if (el) el.scrollIntoView(); }, 50);
    return h;
  }

  // La ricerca fra le domande: filtra per parola, senza rete.
  vista.addEventListener("input", function(ev){
    if (!ev.target || ev.target.id !== "cerca-faq") return;
    var q = ev.target.value.trim().toLowerCase(), trovate = 0;
    Array.prototype.forEach.call(vista.querySelectorAll(".faq"), function(d){
      var ok = !q || d.textContent.toLowerCase().indexOf(q) >= 0;
      d.hidden = !ok; if (ok) trovate++;
      if (q && ok) d.open = true; else if (!q) d.open = false;
    });
    Array.prototype.forEach.call(vista.querySelectorAll(".faq-gruppo"), function(g){ g.classList.toggle("vuoto", !g.querySelector(".faq:not([hidden])")); });
    var niente = document.getElementById("faq-niente"); if (niente) niente.hidden = trovate > 0;
  });

  // «Parla con noi»: il bot del worker (POST /aiuto). Niente si conserva, né qui né là.
  var storiaAiuto = [];
  vista.addEventListener("submit", function(ev){
    var f = ev.target.closest("#modulo-aiuto");
    if (!f) return;
    ev.preventDefault();
    var chat = document.getElementById("chat-aiuto"), err = f.querySelector("#aiuto-errore");
    var campo = f.querySelector('input[name="domanda"]'), domanda = campo.value.trim();
    err.hidden = true;
    if (!domanda) return;
    if (!f.querySelector('input[name="informativa"]').checked) { err.textContent = "Prima la spunta dell'informativa privacy."; err.hidden = false; return; }
    var wa = dati.whatsapp || {}, waLink = (wa.link || "https://wa.me/393481514382") + "?text=" + encodeURIComponent("Ciao Davide, ti scrivo dall'app dei libri: ");
    function bolla(classe, testo, whatsapp){
      var d = document.createElement("div"); d.className = classe;
      d.innerHTML = esc(testo).replace(/\n/g, "<br>") + (whatsapp ? '<br><a class="btn btn-pieno" href="' + esc(waLink) + '" target="_blank" rel="noopener">Scrivi a Davide su WhatsApp</a>' : "");
      chat.appendChild(d); d.scrollIntoView({block: "nearest"});
      return d;
    }
    bolla("tu", domanda); campo.value = "";
    var attesa = bolla("bot", "Un attimo…"), bottone = f.querySelector("button"); bottone.disabled = true;
    fetch(SERVIZIO + "/aiuto", {method: "POST", headers: {"content-type": "application/json"}, body: JSON.stringify({domanda: domanda, storia: storiaAiuto.slice(-6), informativa: true})})
      .then(function(r){ return r.json().then(function(d){ return {ok: r.ok, d: d}; }); })
      .then(function(res){
        attesa.remove();
        if (!res.ok) throw new Error((res.d && res.d.errore) || "Errore");
        bolla("bot", res.d.risposta, !!res.d.whatsapp);
        storiaAiuto.push({role: "user", content: domanda}, {role: "assistant", content: res.d.risposta});
      })
      .catch(function(){ attesa.remove(); bolla("bot", "Non riesco a rispondere adesso. Scrivi direttamente a Davide.", true); })
      .then(function(){ bottone.disabled = false; });
  });

  function vistaInstalla(){
    var ua = navigator.userAgent, ios = /iPhone|iPad|iPod/.test(ua), android = /Android/.test(ua);
    var giaInstallata = window.matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;
    var h = '<section class="sez"><div class="testata"><p class="lbl">Sul telefono</p><h1>Mettila tra le app</h1><p class="sotto">Un\'icona sulla schermata, si apre come un\'app, funziona anche senza rete.</p></div>';
    if (giaInstallata) h += '<p class="avviso">Ce l\'hai già: stai leggendo dall\'app installata.</p>';
    else {
      if (promptInstallazione) h += '<div class="azioni"><button class="btn btn-pieno" type="button" id="btn-installa-2">Installa adesso</button></div>';
      h += '<div class="prosa">' +
        (ios || !android ? '<p class="lbl">iPhone (Safari)</p><ol class="passi"><li>Tocca il pulsante <strong>Condividi</strong> in basso (il quadrato con la freccia).</li><li>Scorri e tocca <strong>Aggiungi alla schermata Home</strong>.</li><li>Tocca <strong>Aggiungi</strong>. L\'icona compare tra le app.</li></ol>' : "") +
        (android || !ios ? '<p class="lbl" style="margin-top:1rem">Android (Chrome)</p><ol class="passi"><li>Tocca i <strong>tre puntini</strong> in alto a destra.</li><li>Tocca <strong>Installa app</strong> oppure <strong>Aggiungi a schermata Home</strong>.</li><li>Conferma. L\'icona compare tra le app.</li></ol>' : "") +
        '<p class="muted piccolo">Se non trovi la voce, apri questo indirizzo in Safari (iPhone) o Chrome (Android), non dentro WhatsApp o Facebook: da lì non si può installare.</p></div>';
    }
    return h + '</section>' + piede();
  }

  function nonTrovato(){
    return '<section class="sez"><div class="testata"><h1>Questa pagina non c\'è.</h1></div><div class="azioni"><a class="btn btn-vuoto" href="#oggi">La riga di oggi</a></div></section>' + piede();
  }

  /* ---------- installazione ---------- */
  var promptInstallazione = null;
  var btnInstalla = document.getElementById("btn-installa");
  function installa(){
    if (!promptInstallazione) { location.hash = "#installa"; return; }
    promptInstallazione.prompt();
    promptInstallazione.userChoice.then(function(){ promptInstallazione = null; btnInstalla.hidden = true; });
  }
  window.addEventListener("beforeinstallprompt", function(e){ e.preventDefault(); promptInstallazione = e; btnInstalla.hidden = false; });
  window.addEventListener("appinstalled", function(){ promptInstallazione = null; btnInstalla.hidden = true; });
  btnInstalla.addEventListener("click", installa);
  vista.addEventListener("click", function(ev){ if (ev.target.id === "btn-installa-2") installa(); });
  (function(){
    var standalone = window.matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;
    if (!standalone && /iPhone|iPad|iPod/.test(navigator.userAgent)) btnInstalla.hidden = false;   // su iPhone il bottone spiega come si fa
  })();

  /* ---------- trova la pagina (quello che gira sotto) ----------
     Ogni pagina porta le situazioni che racconta e i segni del corpo che nomina.
     Punteggio: 3 se ha la situazione scelta (+1 se è la sua situazione principale),
     +1 per ogni segno del corpo in comune. Nessun modello, nessuna rete: solo questo. */
  function trovaPagina(id){
    for (var i = 0; i < (dati.pagine || []).length; i++) if (dati.pagine[i].id === id) return dati.pagine[i];
    return null;
  }
  function voceSituazione(k){ for (var i = 0; i < dati.situazioni.length; i++) if (dati.situazioni[i].chiave === k) return dati.situazioni[i].voce; return k; }
  function voceCorpo(k){ for (var i = 0; i < dati.corpo.length; i++) if (dati.corpo[i].chiave === k) return dati.corpo[i].voce; return k; }
  function trovaArea(k){ for (var i = 0; i < (dati.aree || []).length; i++) if (dati.aree[i].chiave === k) return dati.aree[i]; return null; }
  function pagineDi(situazione){
    return (dati.pagine || []).filter(function(pg){ return pg.situazioni.indexOf(situazione) >= 0; })
      .sort(function(a, b){
        var pa = (a.situazioni[0] === situazione ? 0 : 1) + (libroDi(a).inLavorazione ? 0.5 : 0);
        var pb = (b.situazioni[0] === situazione ? 0 : 1) + (libroDi(b).inLavorazione ? 0.5 : 0);
        return pa - pb;
      });
  }
  function scale(passi){   // le briciole: dove sei, e come si torna indietro
    return '<p class="perche scala">' + passi.map(function(p, i){
      return (i ? " › " : "") + (p.href ? '<a href="' + esc(p.href) + '">' + esc(p.voce) + '</a>' : esc(p.voce));
    }).join("") + '</p>';
  }

  function vistaTrova(a1, a2){
    if (!dati.pagine || !dati.pagine.length) return '<section class="sez"><div class="testata"><p class="lbl">Il bibliotecario</p><h1>Le pagine stanno arrivando.</h1></div></section>' + piede();

    // primo livello: le aree
    if (!a1) {
      // Davanti la conversazione (se la porta è aperta per questa persona), sotto l'albero da toccare.
      // Due strade sole (Davide, 13/09/2026: «vedo due cose simili… non è una ripetizione?»): la
      // conversazione, se la porta è aperta, e il bibliotecario a bivi. L'elenco vecchio delle aree
      // non c'è più: le sue pagine si raggiungono dal bibliotecario a bivi («Leggi la pagina, adesso»)
      // e dai vecchi indirizzi #trova/area/situazione, che restano validi.
      var testata = '<div class="testata"><p class="lbl">Il bibliotecario</p><h1>Cosa ti sta succedendo?</h1>' +
        '<p class="sotto">Qui c\'è un bibliotecario che conosce a memoria i libri di Davide. Non dà risposte: ti porta al capitolo in cui la tua cosa è già scritta, e lì si fa da parte.</p></div>';
      var bivi = '<div class="testata" style="margin-top:1.2rem"><p class="lbl">Un tocco alla volta, senza scrivere</p>' +
        '<p class="sotto">Scegli come lo diresti tu, fra le frasi che la gente dice davvero, e arrivi al capitolo: su tutti i libri della casa, anche quelli che escono più avanti.</p></div>' +
        '<div class="azioni"><a class="btn btn-pieno" href="bibliotecario.html">Dimmi come lo diresti</a></div>';
      var parla = conversazioneAperta()
        ? '<div class="testata" style="margin-top:1.2rem"><p class="lbl">Oppure raccontalo</p>' +
          '<p class="sotto">Scrivilo come viene. Ti fa qualche domanda sui fatti e ti porta alla pagina. È un programma, non una persona.</p></div>' +
          '<div class="azioni"><a class="btn btn-vuoto" href="#parla">Raccontamelo</a></div>'
        : '';
      return '<section class="sez">' + testata + bivi + parla + '</section>' + piede();
    }

    var area = trovaArea(a1);
    if (!area) return nonTrovato();

    // secondo livello: le situazioni dell'area
    if (!a2) {
      return '<section class="sez">' + scale([{voce:"Il bibliotecario", href:"#trova"}, {voce:area.voce}]) +
        '<div class="testata"><p class="lbl">' + esc(area.voce) + '</p><h1>Più preciso.</h1><p class="sotto">Tocca la cosa che ti somiglia di più. Se nessuna è esatta, prendi quella vicina.</p></div>' +
        '<ul class="lista">' + area.situazioni.map(function(k){
          var n = pagineDi(k).length;
          return '<li><a class="blocco" href="#trova/' + esc(area.chiave) + '/' + esc(k) + '"><p class="titolo">' + esc(voceSituazione(k)) + '</p>' +
            '<p class="muted piccolo">' + n + (n === 1 ? " pagina" : " pagine") + '</p></a></li>';
        }).join("") + '</ul>' +
        '<div class="azioni"><a class="btn btn-linea" href="#trova">Un altro argomento</a></div></section>' + piede();
    }

    var pagine = pagineDi(a2);
    if (!pagine.length) {
      return '<section class="sez">' + scale([{voce:"Il bibliotecario", href:"#trova"}, {voce:area.voce, href:"#trova/" + area.chiave}, {voce:voceSituazione(a2)}]) +
        '<div class="testata"><h1>Per questo non ho una pagina.</h1><p class="sotto">Non voglio darti una frase per riempire il vuoto. Se vuoi, c\'è la pagina della settimana; e il WhatsApp di Davide legge tutto.</p></div>' +
        '<div class="azioni">' + (conversazioneAperta() ? '<a class="btn btn-pieno" href="#parla">Raccontamelo</a>' : '') + '<a class="btn btn-vuoto" href="#settimana">La pagina della settimana</a><a class="btn btn-vuoto" href="https://wa.me/' + WHATSAPP + '" target="_blank" rel="noopener">Scrivi a Davide</a></div></section>' + piede();
    }

    // una sola pagina: si apre
    if (pagine.length === 1) return vistaPagina(pagine[0].id, area.chiave, a2);

    // terzo livello: il momento preciso, con le parole dei libri
    return '<section class="sez">' + scale([{voce:"Il bibliotecario", href:"#trova"}, {voce:area.voce, href:"#trova/" + area.chiave}, {voce:voceSituazione(a2)}]) +
      '<div class="testata"><p class="lbl">' + esc(voceSituazione(a2)) + '</p><h1>Qual è la tua?</h1><p class="sotto">Ogni riga è una pagina diversa. Scegli quella che ti somiglia adesso.</p></div>' +
      '<ul class="lista">' + pagine.map(function(pg){
        var L = libroDi(pg);
        return '<li><a class="blocco" href="#pagina/' + esc(pg.id) + '?da=' + esc(area.chiave) + '.' + esc(a2) + '"><p class="titolo">' + esc(pg.voce) + '</p>' +
          '<p class="muted piccolo">«' + esc(L.titolo) + '»' + (L.inLavorazione ? ", in lavorazione" : "") + ' · ' + esc(capBreve(pg)) + '</p></a></li>';
      }).join("") + '</ul>' +
      '<div class="azioni"><a class="btn btn-linea" href="#trova/' + esc(area.chiave) + '">Un\'altra cosa</a></div></section>' + piede();
  }

  /* La conversazione vive in parliamone.html, che è la stessa pagina del sito: qui entra in una
     cornice, così ogni correzione vale in tutti e due i posti. Con `dentro=1` la pagina nasconde
     la sua testata e apre i link dell'app nell'app. */
  function vistaParla(){
    if (!conversazioneAperta()) return vistaTrova();
    var src = ((dati.conversazione && dati.conversazione.pagina) || "../parliamone.html") + "?dentro=1" + (parola ? "&p=" + encodeURIComponent(parola) : "");
    return '<section class="sez parla">' + scale([{voce:"Il bibliotecario", href:"#trova"}, {voce:"Raccontamelo"}]) +
      '<iframe class="cornice" src="' + esc(src) + '" title="Cosa ti sta succedendo?" allow="web-share; clipboard-write"></iframe>' +
      (parola && !(dati.conversazione && dati.conversazione.aperta)
        ? '<p class="muted piccolo">Sei entrato con una parola d\'invito e il telefono se la ricorda. <button class="btn btn-linea" type="button" data-dimentica>Dimenticala</button></p>'
        : '') +
      '</section>';
  }

  function paginaTrovata(pg, perche){
    var L = libroDi(pg);
    return '<section class="sez"><div class="testata"><p class="lbl">La pagina per te</p><h1>' + esc(pg.voce) + '</h1>' +
      '<p class="sotto">Da «' + esc(L.titolo) + '»' + (L.inLavorazione ? ', libro in lavorazione' : '') + ', capitolo ' + esc(pg.capitolo) + '.</p></div>' +
      '<div class="pagina"><p class="versi">' + versi(pg.pagina) + '</p></div>' +
      '<div class="domanda-libro"><p class="lbl" style="margin-bottom:.7rem">La domanda del libro</p><p class="versi">' + versi(pg.domanda) + '</p></div>' +
      (perche ? '<p class="perche">' + esc(perche) + ' Nessuna intelligenza artificiale: le pagine portano scritto di cosa parlano, e io le confronto con quello che hai toccato.</p>' : "") +
      '<div class="azioni"><button class="btn btn-pieno" type="button" data-condividi="trovata" data-id="' + esc(pg.id) + '">Passala a qualcuno</button></div>' +
      '</section>' + blocco3(pg);
  }

  function blocchiPratica(pr){   // il copione è una lista di righe; la riga vuota è la pausa lunga
    if (pr.blocchi) return pr.blocchi;
    var out = [], cur = [];
    (pr.copione || []).forEach(function(r){ if (r.trim()) cur.push(r); else if (cur.length) { out.push(cur); cur = []; } });
    if (cur.length) out.push(cur);
    return out;
  }
  function trovaPratica(chiave){
    for (var i = 0; i < (dati.pratiche || []).length; i++) if (dati.pratiche[i].corpo === chiave) return dati.pratiche[i];
    return null;
  }
  /* la pratica si sceglie dal segno del corpo che la persona ha toccato; se non ne ha toccati,
     dal primo segno che la pagina nomina; se non c'è niente, non si propone niente */
  function praticaPer(segniToccati, pg){   // prima il segno toccato, poi quelli che la pagina nomina
    var liste = [segniToccati || [], (pg && pg.corpo) || []];
    for (var l = 0; l < liste.length; l++) for (var i = 0; i < liste[l].length; i++) { var pr = trovaPratica(liste[l][i]); if (pr) return pr; }
    return null;
  }
  function invitoPratica(pr){
    if (!dati.pratiche || !dati.pratiche.length) return "";
    return '<section class="sez invito"><p class="lbl">Se vuoi, un minuto col corpo</p>' +
      (pr ? '<p>Una pratica di un minuto: una mano sul punto del corpo che hai toccato, e niente altro da fare. La voce di Davide ti accompagna.</p><div class="azioni"><a class="btn btn-vuoto" href="#pratica/' + esc(pr.corpo) + '">' + esc(pr.titolo) + '</a></div>'
          : '<p>Sedici pratiche di un minuto: una mano sul punto del corpo che senti tirare, e niente altro da fare. Con la voce di Davide.</p><div class="azioni"><a class="btn btn-vuoto" href="#pratica">Scegli il punto del corpo</a></div>') +
      '</section>';
  }
  function vistaPratica(chiave){
    if (!dati.pratiche || !dati.pratiche.length) return nonTrovato();
    if (!chiave) {   // la lista: prima l'ascolto intero, poi i punti
      var intero = dati.pratiche.filter(function(x){ return x.corpo === "tutto"; });
      var punti = dati.pratiche.filter(function(x){ return x.corpo !== "tutto"; });
      function riga(x){
        return '<li><a class="blocco" href="#pratica/' + esc(x.corpo) + '"><p class="titolo">' + esc(voceCorpo(x.corpo)) + '</p>' +
          '<p class="muted piccolo">' + esc(x.titolo) + (x.audio ? " · con la voce di Davide" : "") + '</p></a></li>';
      }
      return '<section class="sez"><div class="testata"><p class="lbl">Un minuto col corpo</p><h1>Da dove cominci?</h1>' +
        '<p class="sotto">Una mano dove senti, e un minuto. Non è una cura: è quello che il libro chiede di fare.</p></div>' +
        (intero.length ? '<ul class="lista">' + intero.map(riga).join("") + '</ul><p class="lbl" style="margin-top:1.6rem">Oppure un punto solo</p>' : "") +
        '<ul class="lista">' + punti.map(riga).join("") + '</ul></section>' + piede();
    }
    var pr = trovaPratica(chiave);
    if (!pr) return nonTrovato();
    var testo = pr.copione.map(function(r){ return r.trim() ? '<span>' + esc(r) + '</span>' : '<span class="pausa"></span>'; }).join("\n");
    return '<section class="sez"><div class="testata"><p class="lbl">Un minuto col corpo · ' + esc(voceCorpo(pr.corpo)) + '</p><h1>' + esc(pr.titolo) + '</h1>' +
      '<p class="sotto">' + (pr.audio ? 'Con la voce di Davide, circa ' + (pr.durata ? Math.round(pr.durata / 15) * 15 : 80) + ' secondi. Oppure leggilo tu, piano.' : 'Leggilo piano, una riga alla volta. La voce di Davide arriva più avanti.') + '</p></div>' +
      (pr.audio ? '<audio controls preload="none" src="audio/' + esc(pr.audio) + '" style="width:100%"></audio>' : "") +
      '<div class="copione">' + testo + '</div>' +
      '<p class="muted piccolo">Non è una cura e non promette niente: è un minuto di ascolto. Un dolore vero si porta dal medico.</p></section>' +
      '<section class="sez somiglia" data-pratica="1"><p class="lbl">È stata utile?</p>' +
      '<div class="azioni"><button class="btn btn-vuoto" type="button" data-somiglia="si">Sì</button><button class="btn btn-vuoto" type="button" data-somiglia="no">No</button></div>' +
      '<p class="muted piccolo" data-esito></p></section>' +
      '<section class="sez"><div class="azioni"><a class="btn btn-linea" href="#pratica">Un altro punto del corpo</a></div></section>' + piede();
  }

  /* ---------- le pratiche gratuite da 1 minuto ---------- */
  var PRATICHE_GRATUITE = [
    {corpo:"cuore", titolo:"Il cuore", audio:"cuore.mp3"},
    {corpo:"gola", titolo:"La gola", audio:"gola.mp3"},
    {corpo:"mandibola", titolo:"La mandibola", audio:"mandibola.mp3"},
    {corpo:"mani", titolo:"Le mani", audio:"mani.mp3"},
    {corpo:"respiro", titolo:"Il respiro", audio:"respiro.mp3"},
    {corpo:"schiena", titolo:"La schiena", audio:"schiena.mp3"},
    {corpo:"sonno", titolo:"Il sonno", audio:"sonno.mp3"},
    {corpo:"spalle", titolo:"Le spalle", audio:"spalle.mp3"},
    {corpo:"stanchezza", titolo:"La stanchezza", audio:"stanchezza.mp3"},
    {corpo:"stomaco", titolo:"Lo stomaco", audio:"stomaco.mp3"},
    {corpo:"vuoto", titolo:"Il vuoto", audio:"vuoto.mp3"}
  ];

  function trovaPraticaGratuita(chiave){
    for (var i = 0; i < PRATICHE_GRATUITE.length; i++) if (PRATICHE_GRATUITE[i].corpo === chiave) return PRATICHE_GRATUITE[i];
    return null;
  }

  function vistaPratiche(chiave){
    if (!chiave) {   // lista di tutte le 11 pratiche
      return '<section class="sez"><div class="testata"><p class="lbl">Pratiche gratuite</p><h1>Un minuto col corpo</h1>' +
        '<p class="sotto">Undici tecniche di un minuto: una mano dove senti, e niente altro da fare. Condividile con chi ne ha bisogno.</p></div>' +
        '<ul class="lista pratiche-lista">' +
        PRATICHE_GRATUITE.map(function(pr){
          return '<li class="pratica-item"><p class="titolo">' + esc(pr.titolo) + '</p>' +
            '<p class="muted piccolo">Circa 1 minuto · con la voce di Davide</p>' +
            '<div class="azioni-pratica">' +
            '<button class="btn btn-pieno" type="button" data-riproduci="' + esc(pr.corpo) + '">Ascolta</button>' +
            '<button class="btn btn-vuoto" type="button" data-condividi-audio="' + esc(pr.corpo) + '">Condividi</button>' +
            '</div></li>';
        }).join("") +
        '</ul><p class="muted piccolo prosa" style="text-align:center;margin-top:1.6rem">Sono gratuite. Non è una cura e non promette niente: è un minuto di ascolto. Un dolore vero si porta dal medico.</p></section>' + piede();
    }
    var pr = trovaPraticaGratuita(chiave);
    if (!pr) return nonTrovato();
    return '<section class="sez"><div class="testata"><p class="lbl">Un minuto col corpo</p><h1>' + esc(pr.titolo) + '</h1>' +
      '<p class="sotto">Con la voce di Davide, circa un minuto. Metti una mano dove senti e ascolta.</p></div>' +
      '<audio controls preload="none" src="audio/' + esc(pr.audio) + '" class="player-audio" style="width:100%;margin-block:1rem"></audio>' +
      '<p class="muted piccolo">Non è una cura e non promette niente: è un minuto di ascolto. Un dolore vero si porta dal medico.</p></section>' +
      '<section class="sez somiglia" data-pratica-gratuita="1"><p class="lbl">È stata utile?</p>' +
      '<div class="azioni"><button class="btn btn-vuoto" type="button" data-somiglia="si">Sì</button><button class="btn btn-vuoto" type="button" data-somiglia="no">No</button></div>' +
      '<p class="muted piccolo" data-esito></p></section>' +
      '<section class="sez"><div class="azioni"><a class="btn btn-linea" href="#pratiche">Un\'altra pratica</a></div></section>' + piede();
  }

  function vistaPagina(id, area, situazione){
    var pg = trovaPagina(id);
    if (!pg) return nonTrovato();
    var da = (location.hash.split("?da=")[1] || "").split("&")[0];
    if (!area && da) { area = da.split(".")[0]; situazione = da.split(".")[1]; }
    var ar = trovaArea(area);
    var briciole = ar ? scale([{voce:"Il bibliotecario", href:"#trova"}, {voce:ar.voce, href:"#trova/" + ar.chiave},
      {voce:voceSituazione(situazione), href:"#trova/" + ar.chiave + "/" + situazione}]) : "";
    var altre = situazione ? pagineDi(situazione).filter(function(x){ return x.id !== pg.id; }) : [];
    return briciole + paginaTrovata(pg, "") +
      invitoPratica(praticaPer([], pg)) +
      '<section class="sez somiglia" data-altra="' + (altre.length ? altre[0].id : "") + '"><p class="lbl">Era la tua pagina?</p>' +
      '<div class="azioni"><button class="btn btn-vuoto" type="button" data-somiglia="si">Sì</button><button class="btn btn-vuoto" type="button" data-somiglia="no">No</button></div>' +
      '<p class="muted piccolo" data-esito></p></section>' +
      '<section class="sez"><div class="azioni"><a class="btn btn-linea" href="' + (ar ? "#trova/" + ar.chiave + (situazione ? "/" + situazione : "") : "#trova") + '">Un\'altra pagina</a></div></section>' + piede();
  }

  vista.addEventListener("click", function(ev){
    var b = ev.target.closest("[data-somiglia]");
    if (!b) return;
    var sez = b.closest(".somiglia"), esito = sez.querySelector("[data-esito]"), altra = sez.getAttribute("data-altra");
    sez.querySelectorAll("[data-somiglia]").forEach(function(x){ x.disabled = true; x.style.opacity = ".5"; });
    var si = b.getAttribute("data-somiglia") === "si";
    if (sez.getAttribute("data-pratica")) {
      esito.innerHTML = si ? "Bene. La trovi sempre qui, quando serve."
        : 'Va bene lo stesso: non tutte funzionano per tutti. <a href="#pratica">Provane un\'altra</a>, o <a href="#dimmi">dimmi cosa non ha funzionato</a>.';
    } else if (sez.getAttribute("data-pratica-gratuita")) {
      esito.innerHTML = si ? "Bene. La trovi sempre qui, quando serve."
        : 'Va bene lo stesso: non tutte funzionano per tutti. <a href="#pratiche">Provane un\'altra</a>, o <a href="#dimmi">dimmi cosa non ha funzionato</a>.';
    } else if (si) esito.textContent = "Allora è tua. Se ti va, passala a qualcuno a cui somiglia.";
    else if (altra) esito.innerHTML = 'Allora non era quella. <a href="#pagina/' + esc(altra) + '">Prova l\'altra pagina</a>, oppure <a href="#trova">ricomincia</a>.';
    else esito.innerHTML = 'Allora non era quella. <a href="#trova">Ricomincia</a>, oppure <a href="#dimmi">dimmi cosa cercavi</a>.';
  });

  /* ---------- pratiche gratuite ---------- */
  vista.addEventListener("click", function(ev){
    var b = ev.target.closest("[data-riproduci]");
    if (!b) return;
    location.hash = "#pratiche/" + b.getAttribute("data-riproduci");
  });

  vista.addEventListener("click", function(ev){
    var b = ev.target.closest("[data-condividi-audio]");
    if (!b) return;
    ev.preventDefault();
    var corpo = b.getAttribute("data-condividi-audio");
    var pr = trovaPraticaGratuita(corpo);
    if (!pr) return;
    var testo = "Un minuto per " + pr.titolo.toLowerCase() + ": la voce di Davide ti accompagna. Provalo quando hai un minuto.";
    var url = URL_APP + "#pratiche/" + corpo;
    condividi("Un minuto col corpo — " + pr.titolo, testo, url, "Condividi questa pratica");
  });

  /* ---------- rotte ---------- */
  function mostra(){
    if (!dati) return;
    var h = (location.hash || "#oggi").slice(1).split("/");
    var sez = (h[0] || "oggi").split("?")[0], html;
    switch (sez) {
      case "oggi": html = vistaOggi(); break;
      case "settimana": html = vistaSettimana(h[1]); break;
      case "post": html = vistaPost(h[1], h[2]); break;
      case "archivio": html = vistaArchivio(); break;
      case "trova": html = vistaTrova(h[1], h[2]); break;
      case "pagina": html = vistaPagina((h[1] || "").split("?")[0]); break;
      // (15/12/2026) la chiave senza l'eventuale coda «?utm_…» che parliamone.html attacca ai link.
      case "pratica": html = vistaPratica((h[1] || "").split("?")[0]); break;
      case "pratiche": html = vistaPratiche((h[1] || "").split("?")[0]); break;
      case "parla": html = vistaParla(); break;
      case "libri": html = vistaLibri(); break;
      case "libro": html = vistaLibro((h[1] || "").split("?")[0]); break;
      case "negozio": html = vistaNegozio(((h[0] || "").split("?")[1] || "")); break;
      case "dimmi": html = vistaDimmi(); break;
      case "email": html = vistaEmail(); break;
      case "installa": html = vistaInstalla(); break;
      case "aiuto": html = vistaAiuto((h[1] || "").split("?")[0]); break;
      case "regalo": html = (h[1] || "").split("?")[0] === "pronto" ? vistaRegaloDaBiglietto(((h[1] || "").split("?")[1] || "")) : vistaRegalo(((h[0] || "").split("?")[1] || "")); break;
      default: html = nonTrovato();
    }
    vista.innerHTML = html;
    document.querySelectorAll(".barra a").forEach(function(a){
      var mia = a.getAttribute("data-sez");
      var attiva = mia === sez || (mia === "libri" && sez === "libro") || (mia === "settimana" && (sez === "post" || sez === "archivio")) || (mia === "trova" && (sez === "pagina" || sez === "pratica" || sez === "parla"));
      if (attiva) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current");
    });
    window.scrollTo(0, 0);
  }
  window.addEventListener("hashchange", mostra);

  fetch("contenuti.json", {cache:"no-cache"}).then(function(r){ if (!r.ok) throw new Error(r.status); return r.json(); })
    .then(function(d){
      if (!d.settimane || !d.settimane.length) throw new Error("vuoto");
      dati = d; caricaCollana(); mostra();
    })
    .catch(function(){
      vista.innerHTML = '<section class="sez"><div class="testata"><h1>Non riesco a leggere le pagine.</h1><p class="sotto">Controlla la rete e riprova tra un momento.</p></div><div class="azioni"><button class="btn btn-vuoto" type="button" onclick="location.reload()">Riprova</button></div></section>';
    });

  /* L'aggiornamento da solo (Davide, 13/09/2026: «ma l'app non si aggiorna in automatico?»).
     I file arrivano sempre dalla rete, quindi ogni apertura è già aggiornata. Qui si copre il caso
     dell'app lasciata aperta sul telefono: quando torna in primo piano dopo più di dieci minuti si
     ricarica da sola, e quando si installa un guscio nuovo (VERSIONE in sw.js) si ricarica subito. */
  if ("serviceWorker" in navigator) {
    navigator.serviceWorker.register("sw.js").then(function(reg){
      document.addEventListener("visibilitychange", function(){ if (!document.hidden && reg.update) reg.update().catch(function(){}); });
    }).catch(function(){});
    // Alla prima installazione il worker prende il controllo subito (clients.claim) e «controllerchange»
    // scatta lo stesso: si ricarica solo se la pagina era già controllata da un worker precedente,
    // altrimenti la prima apertura si ricaricava a metà caricamento (visto il 14/09/2026).
    var avevaControllo = !!navigator.serviceWorker.controller, giaRicaricata = false;
    navigator.serviceWorker.addEventListener("controllerchange", function(){
      if (giaRicaricata || !avevaControllo || !navigator.serviceWorker.controller) return;
      giaRicaricata = true; location.reload();
    });
  }
  var nascostaDa = 0;
  document.addEventListener("visibilitychange", function(){
    if (document.hidden) { nascostaDa = Date.now(); return; }
    if (nascostaDa && Date.now() - nascostaDa > 10 * 60 * 1000) location.reload();
  });
})();
