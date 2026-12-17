/* =====================================================================
   SITZUNGEN — Startzustand des Redaktions-PCs, Themenliste, Textanalyse
   und die Aufgaben je Sitzung (zunächst Sitzung 1 als Beispiel).
   ===================================================================== */
window.KL = window.KL || {};

(() => {
  "use strict";
  const esc = (s) => KL.util.esc(s);

  // ---------- Themenliste (liegt als Word-Datei im Ordner Redaktion) ----------
  const THEMEN = [
    [1, "Eine Meldung aus meiner Stadt", "Kurzmeldung", "Meine Stadt", "Meldung_Stadt.docx"],
    [2, "Top 5: Musik, die mich begleitet", "Rangliste", "Top 5 Musik", "Top5_Musik.docx"],
    [3, "Mein Traumberuf", "Porträt", "Traumberuf", "Traumberuf.docx"],
    [4, "Meine 3 Lieblingskanäle auf Social Media", "Vergleich mit Tabelle", "Social Media", "Lieblingskanaele.docx"],
    [5, "Reportage: KI in meinem Alltag", "Reportage mit Bild", "05_KI", "Reportage_KI.docx"],
    [6, "Rezension: Ein Film oder eine Serie", "Rezension", "06_Film_Serie", "Rezension_Film.docx"],
    [7, "App-Test: Zwei Apps im Vergleich", "Vergleich", "07_App_Test", "App_Test.docx"],
    [8, "Ein Interview mit einer Dozentin oder einem Dozenten", "Interview", "08_Interview", "Interview_Dozent.docx"],
    [9, "Umfrage in unserer Klasse", "Umfrage", "09_Umfrage", "Umfrage_Klasse.docx"],
  ];
  KL.THEMEN = THEMEN;

  const THEMENLISTE_HTML =
    `<p><b><span style="font-size: 20pt;">Themenliste der Schülerzeitung</span></b></p>` +
    `<p>In jeder Sitzung schreibst du einen Artikel zu einem Thema. Lege für jedes Thema einen eigenen Ordner an.</p>` +
    THEMEN.map(([nr, t, art, ordner, datei]) => `<p><b>Sitzung ${nr}: ${esc(t)}</b><br>Textsorte: ${esc(art)} · Ordner: ${esc(ordner)} · Datei: ${esc(datei)}</p>`).join("") +
    `<p><b>Bonus-Thema:</b> Klimatipps für den Alltag</p><p><b>Sitzung 10:</b> Die Zeitung geht online!</p>`;

  const LESERBRIEFE = {
    "Leserbrief_Bauer.docx": "Liebe Redaktion, ich freue mich sehr auf die erste Ausgabe. Schreibt bitte auch über Sport in unserer Stadt!",
    "Leserbrief_Demir.docx": "Hallo zusammen, könnt ihr einen Artikel über günstige Freizeitangebote schreiben?",
    "Leserbrief_Fischer.docx": "Guten Tag, ich wünsche mir mehr Berichte über Menschen aus unserer Schule.",
    "Leserbrief_Kowalski.docx": "Liebe Redaktion, bitte denkt an eine Rubrik mit Rezepten aus verschiedenen Ländern.",
    "Leserbrief_Nguyen.docx": "Hallo, ich finde die Idee super. Wann erscheint die Zeitung online?",
    "Leserbrief_Schmidt.docx": "Sehr geehrte Redaktion, ich hätte gerne Tipps zum Lernen für die Abschlussprüfung.",
  };

  // Startzustand des virtuellen PCs (Ordner „Schülerzeitung“ auf dem Desktop)
  KL.startPC = function () {
    const D = KL.fs.datei;
    const fsState = KL.fs.build({
      desktop: {
        "Schülerzeitung": {
          Redaktion: {
            "Themenliste.docx": D(18, "02.11.2026 09:12"),
            Leserbriefe: Object.fromEntries(Object.keys(LESERBRIEFE).map((n, i) => [n, D(13 + i, `0${3 + i}.11.2026 1${i}:2${i}`)])),
          },
        },
      },
      dokumente: { "Bewerbung_Entwurf.docx": D(24, "12.10.2026 18:40"), "Einkaufsliste.txt": D(1, "28.10.2026 07:55") },
      downloads: { "Stundenplan.pdf": D(212, "01.09.2026 08:30") },
      bilder: { "Urlaub_2025.jpg": null },
      musik: {},
      start: "Desktop",
    });
    const setze = (pfad, html) => { const n = KL.fs.findPath(fsState, pfad); if (n) n.inhalt = html; };
    setze("Desktop/Schülerzeitung/Redaktion/Themenliste.docx", THEMENLISTE_HTML);
    Object.entries(LESERBRIEFE).forEach(([n, t]) => setze(`Desktop/Schülerzeitung/Redaktion/Leserbriefe/${n}`, `<p>${esc(t)}</p>`));
    setze("Dokumente/Bewerbung_Entwurf.docx", "<p>Sehr geehrte Damen und Herren,</p><p>hiermit bewerbe ich mich …</p>");
    setze("Dokumente/Einkaufsliste.txt", "<p>Milch, Brot, Äpfel</p>");
    return fsState;
  };

  // ---------- Textanalyse eines Word-Dokuments (HTML) ----------
  const FONT_SIZE = { 1: 8, 2: 10, 3: 12, 4: 14, 5: 18, 6: 24, 7: 36 };
  function stil(textNode, block) {
    let fett = null, pt = null, kursiv = null, unter = null;
    for (let el = textNode.parentElement; el && el !== block.parentElement; el = el.parentElement) {
      const tag = el.tagName;
      if (fett === null) {
        const w = el.style && el.style.fontWeight;
        if (w) fett = w === "bold" || w === "bolder" || +w >= 600;
        else if (tag === "B" || tag === "STRONG") fett = true;
      }
      if (kursiv === null) {
        const s = el.style && el.style.fontStyle;
        if (s) kursiv = s === "italic";
        else if (tag === "I" || tag === "EM") kursiv = true;
      }
      if (unter === null) {
        const d = el.style && (el.style.textDecorationLine || el.style.textDecoration);
        if (d && /underline/.test(d)) unter = true;
        else if (tag === "U") unter = true;
      }
      if (pt === null) {
        const fs = el.style && el.style.fontSize;
        if (fs) {
          const m = /([\d.]+)(pt|px)/.exec(fs);
          if (m) pt = m[2] === "pt" ? +m[1] : +m[1] * 0.75;
        } else if (tag === "FONT" && el.getAttribute("size")) pt = FONT_SIZE[el.getAttribute("size")] || 11;
      }
      if (el === block) break;
    }
    return { fett: !!fett, kursiv: !!kursiv, unter: !!unter, pt: pt || 11 };
  }
  function bloecke(box) {
    const out = [];
    let lose = null;
    box.childNodes.forEach((n) => {
      if (n.nodeType === 3 || (n.nodeType === 1 && !/^(P|DIV|H\d|UL|OL|LI|TABLE|CENTER)$/.test(n.tagName))) {
        if (!lose) {
          lose = document.createElement("p");
          const ausr = ausrichtungVon(box);
          if (ausr !== "left") lose.style.textAlign = ausr;
          out.push({ el: lose, virtuell: true, nodes: [] });
        }
        out[out.length - 1].nodes.push(n);
      } else if (n.nodeType === 1) {
        lose = null;
        // Hülle um Absätze (z. B. <div align="center"><p>…</p></div>): hineinschauen
        if (/^(DIV|SECTION|BLOCKQUOTE|CENTER)$/.test(n.tagName) && n.querySelector(":scope > p, :scope > div, :scope > h1, :scope > h2, :scope > h3, :scope > ol, :scope > ul")) {
          bloecke(n).forEach((el) => out.push({ el }));
        } else if (/^(OL|UL)$/.test(n.tagName)) {
          // Listen: jeder Listenpunkt ist ein eigener Block
          [...n.children].filter((li) => li.tagName === "LI").forEach((li) => out.push({ el: li }));
        } else out.push({ el: n });
      }
    });
    // lose Knoten in einen echten Block legen (nur für die Analyse)
    out.forEach((b) => { if (b.virtuell) b.nodes.forEach((n) => b.el.appendChild(n.cloneNode(true))); });
    return out.flatMap((b) => (b.el.tagName === "TABLE" ? [b.el] : zeilenTeilen(b.el)));
  }
  // Ein Absatz mit Zeilenumbrüchen (<br>, z. B. durch Einfügen oder
  // Umschalt+Enter) wird in einzelne Zeilen geteilt – sonst würde eine
  // Zwischenüberschrift mit dem Text darunter zu einem Block verschmelzen.
  function zeilenTeilen(el) {
    const brs = [...el.querySelectorAll("br")].filter((br) => {
      const vor = document.createRange(); vor.setStart(el, 0); vor.setEndBefore(br);
      const nach = document.createRange(); nach.setStartAfter(br); nach.setEnd(el, el.childNodes.length);
      return vor.toString().trim() && nach.toString().trim();
    });
    if (!brs.length) return [el];
    const ausr = ausrichtungVon(el);
    const grenzen = [[el, 0], ...brs.map((br) => br), [el, el.childNodes.length]];
    const teile = [];
    for (let i = 0; i < grenzen.length - 1; i++) {
      const r = document.createRange();
      const a = grenzen[i], b = grenzen[i + 1];
      if (Array.isArray(a)) r.setStart(a[0], a[1]); else r.setStartAfter(a);
      if (Array.isArray(b)) r.setEnd(b[0], b[1]); else r.setEndBefore(b);
      const p = document.createElement("p");
      if (ausr !== "left") p.style.textAlign = ausr;
      p.appendChild(r.cloneContents());
      p.querySelectorAll("br").forEach((x) => x.remove());
      teile.push(p);
    }
    return teile;
  }
  const SATZ = (t) => KL.util.norm(t).split(/(?<=[.!?…])\s+/).map((x) => x.trim()).filter((x) => x.split(/\s+/).filter((w) => /\p{L}/u.test(w)).length >= 3);
  // Ausrichtung: CSS (Chrome) oder align-Attribut (Firefox), auch von Hüllen
  function ausrichtungVon(b) {
    for (let el = b; el && el.nodeType === 1; el = el.parentElement) {
      const a = (el.style && el.style.textAlign) || (el.getAttribute && el.getAttribute("align")) || (el.tagName === "CENTER" ? "center" : "");
      if (a) return a.toLowerCase() === "middle" ? "center" : a.toLowerCase();
    }
    return "left";
  }
  // Tabelle: ein eigener Block mit Zeilen/Zellen (Text und Fett je Zelle)
  function tabellenInfo(t) {
    const zeilen = [...t.querySelectorAll("tr")].filter((tr) => tr.closest("table") === t).map((tr) => [...tr.children].filter((c) => /^(TD|TH)$/.test(c.tagName)).map((c) => {
      const tn = []; const w = document.createTreeWalker(c, NodeFilter.SHOW_TEXT); let n;
      while ((n = w.nextNode())) if (n.data.trim()) tn.push(n);
      const st = tn.map((x) => stil(x, c));
      return { text: KL.util.norm(c.textContent).trim(), fett: st.length > 0 && st.every((x) => x.fett) };
    }));
    const text = zeilen.map((z) => z.map((c) => c.text).join(" · ")).join(" / ");
    return { text, tabelle: zeilen, liste: null, nummer: 0, fettTeil: false, kursivTeil: false, fett: false, unterstrichen: false, pt: 11, ausrichtung: "left",
      woerter: zeilen.flat().reduce((a, c) => a + c.text.split(/\s+/).filter((x) => /[\p{L}\d]/u.test(x)).length, 0), saetze: 0 };
  }
  function blockInfo(b) {
    if (b.tagName === "TABLE") return tabellenInfo(b);
    const tn = [];
    const w = document.createTreeWalker(b, NodeFilter.SHOW_TEXT);
    let n; while ((n = w.nextNode())) if (n.data.trim()) tn.push(n);
    const st = tn.map((t) => stil(t, b));
    const text = KL.util.norm(b.textContent);
    const liste = b.tagName === "LI" ? (b.parentElement && b.parentElement.tagName === "UL" ? "ul" : "ol") : null;
    return {
      text,
      liste,
      nummer: liste === "ol" ? [...b.parentElement.children].filter((x) => x.tagName === "LI").indexOf(b) + 1 : 0,
      fettTeil: st.some((x) => x.fett),
      kursivTeil: st.some((x) => x.kursiv),
      fett: st.length > 0 && st.every((x) => x.fett),
      unterstrichen: st.length > 0 && st.every((x) => x.unter),
      pt: st.length ? Math.min(...st.map((x) => x.pt)) : 11,
      ausrichtung: ausrichtungVon(b),
      woerter: text.split(/\s+/).filter((x) => /[\p{L}\d]/u.test(x)).length,
      saetze: SATZ(text).length,
    };
  }
  KL.textAnalyse = function (html) {
    const box = document.createElement("div");
    box.innerHTML = html || "";
    const bl = bloecke(box).filter((b) => KL.util.norm(b.textContent)).map(blockInfo);
    const res = { ueberschrift: null, bloecke: bl, meldungen: [], tabellen: [], saetze: 0, woerter: 0, zeichen: 0, zeilen: 0, saetzeGross: 0, doppelLeer: 0, absaetze: bl.length };
    if (!bl.length) return res;
    res.ueberschrift = bl[0];
    // Meldungen: jede beginnt mit einer Zwischenüberschrift (ganz fett, kurz)
    let akt = null;
    bl.slice(1).forEach((b) => {
      if (!b.tabelle && b.fett && b.woerter <= 12 && b.saetze <= 1) { akt = { kopf: b, saetze: 0, woerter: 0, texte: [] }; res.meldungen.push(akt); }
      else if (akt) { akt.saetze += b.saetze; akt.woerter += b.woerter; akt.texte.push(b.text); }
    });
    res.tabellen = bl.filter((b) => b.tabelle);
    const rumpf = bl.slice(1).filter((b) => !b.tabelle).map((b) => b.text).join(" ");
    const saetze = SATZ(rumpf);
    res.saetze = saetze.length;
    res.saetzeGross = saetze.filter((x) => /^[„"»(]?\p{Lu}/u.test(x)).length;
    const alle = bl.map((b) => (b.tabelle ? b.tabelle.flat().map((c) => c.text).join(" ") : b.text)).join(" ");
    res.woerter = bl.reduce((a, b) => a + b.woerter, 0);
    res.zeichen = alle.length;
    res.zeilenInfo = KL.zeilenInfo(html);
    res.zeilen = res.zeilenInfo.zeilen;
    return res;
  };

  // ---------- Zeilen zählen (wie auf der Word-Seite) ----------
  // Der Text wird unsichtbar in eine Seite mit derselben Breite und Schrift
  // gesetzt wie im Word-Fenster; gezählt werden Zeilen, in denen Text steht.
  let messHost = null;
  const zeilenCache = new Map();
  // Gezählt werden nur Zeilen aus echtem Text (Schummelschutz):
  // - alles in Standardgröße gemessen, nur die Hauptüberschrift darf größer sein
  // - Absätze mit weniger als 4 Wörtern und ohne Satzzeichen zählen nicht
  //   (außer Hauptüberschrift, fette Zwischenüberschriften, Listen, Tabellen)
  // - höchstens so viele Zeilen, wie Wörter für 6 pro Zeile da sind
  KL.LAENGE = { minWoerterAbsatz: 4, woerterProZeile: 6 };
  const zeilenEines = (b) => {
    const rects = [];
    const w = document.createTreeWalker(b, NodeFilter.SHOW_TEXT);
    let t, n = 0;
    while ((t = w.nextNode())) {
      if (!t.data.trim()) continue;
      const r = document.createRange(); r.selectNodeContents(t);
      [...r.getClientRects()].forEach((x) => { if (x.width > 0.5 && x.height > 0) rects.push(x); });
    }
    rects.sort((a, c) => a.top - c.top);
    let unten = -Infinity;
    rects.forEach((x) => { if (x.top >= unten - 2) { n++; unten = x.bottom; } else unten = Math.max(unten, x.bottom); });
    return n;
  };
  const wortZahl = (t) => t.split(/\s+/).filter((x) => /[\p{L}\d]/u.test(x)).length;
  KL.zeilenInfo = function (html) {
    html = html || "";
    if (zeilenCache.has(html)) return zeilenCache.get(html);
    if (!messHost) {
      messHost = document.createElement("div");
      messHost.className = "wr sz-mess";
      messHost.setAttribute("aria-hidden", "true");
      messHost.innerHTML = `<div class="wd-page"><div class="wr-editor"></div></div>`;
      document.body.appendChild(messHost);
    }
    const ed = messHost.querySelector(".wr-editor");
    ed.innerHTML = html;
    // Standardgröße (außer im ersten Block = Hauptüberschrift)
    const erster = [...ed.children].find((el) => el.textContent.trim());
    ed.querySelectorAll("[style], font[size]").forEach((el) => {
      if (erster && (el === erster || erster.contains(el))) return;
      if (el.style && el.style.fontSize) el.style.fontSize = "";
      if (el.tagName === "FONT") el.removeAttribute("size");
    });
    // Absätze an Zeilenumbrüchen (Umschalt+Enter) teilen
    [...ed.children].forEach((el) => { if (/^(P|DIV|H\d)$/.test(el.tagName) && el.querySelector("br")) { const t = zeilenTeilen(el); if (t.length > 1) el.replaceWith(...t); } });
    const info = { zeilen: 0, gemessen: 0, gezaehlt: 0, einzel: 0, woerter: 0, durchWoerter: false };
    let ersterText = true;
    [...ed.children].forEach((b) => {
      const text = b.textContent.replace(/\s+/g, " ").trim();
      if (!text) return;
      const n = zeilenEines(b);
      const w = wortZahl(text);
      info.gemessen += n;
      let fett = false;
      if (!/^(OL|UL|TABLE)$/.test(b.tagName)) {
        const tn = []; const tw = document.createTreeWalker(b, NodeFilter.SHOW_TEXT); let x;
        while ((x = tw.nextNode())) if (x.data.trim()) tn.push(x);
        fett = tn.length > 0 && tn.every((t) => stil(t, b).fett);
      }
      const echt = ersterText || /^(OL|UL|TABLE)$/.test(b.tagName) || fett || w >= KL.LAENGE.minWoerterAbsatz || /[.!?:]/.test(text);
      ersterText = false;
      if (echt) { info.gezaehlt += n; info.woerter += w; } else info.einzel += n;
    });
    ed.innerHTML = "";
    const grenze = Math.floor(info.woerter / KL.LAENGE.woerterProZeile);
    info.zeilen = Math.min(info.gezaehlt, grenze);
    info.durchWoerter = grenze < info.gezaehlt;
    if (zeilenCache.size > 60) zeilenCache.delete(zeilenCache.keys().next().value);
    zeilenCache.set(html, info);
    return info;
  };
  KL.zeilenZaehlen = (html) => KL.zeilenInfo(html).zeilen;
  // Hinweis zur Länge (für alle Sitzungen)
  KL.laengeHinweis = (info, soll) => {
    if (!info) return "";
    const teile = [];
    if (info.einzel) teile.push(`${info.einzel} ${info.einzel === 1 ? "Zeile" : "Zeilen"} mit einzelnen Wörtern ${info.einzel === 1 ? "zählt" : "zählen"} nicht.`);
    if (info.woerter < soll * KL.LAENGE.woerterProZeile && (info.durchWoerter || info.zeilen < soll)) teile.push(`Für ${soll} Zeilen brauchst du mindestens ${soll * KL.LAENGE.woerterProZeile} Wörter – bisher ${info.woerter}.`);
    return teile.join(" ");
  };

  const laengeTipp = (liste, soll) => {
    if (!liste.length) return null;
    const a = liste.reduce((x, y) => (y.zeilen > x.zeilen ? y : x));
    const i = a.zeilenInfo || {};
    if (!a.zeilen && !i.gemessen) return null;
    return `Bisher ${a.zeilen} von ${soll} Zeilen. ${KL.laengeHinweis(i, soll)}`.trim();
  };

  // ---------- Dateien finden (tolerant wie Windows) ----------
  // Windows unterscheidet nicht zwischen Groß- und Kleinschreibung und
  // ignoriert Leerzeichen am Ende. Für Hinweise suchen wir außerdem nach
  // „fast richtigen“ Namen (Meine_Stadt, meinestadt …) im ganzen PC.
  const nn = (x) => KL.util.norm(String(x || "")).trim().replace(/[\s.]+$/, "").replace(/\s+/g, " ").toLowerCase();
  const aehnlich = (x) => nn(x).replace(/\.(docx?|txt)$/, "").replace(/[\s_\-.]+/g, "");
  KL.pfadFinden = function (fsState, pfad) {
    let node = fsState.nodes.pc;
    for (const teil of pfad.split("/").filter(Boolean)) {
      if (!node || !node.kinder) return null;
      node = node.kinder.map((id) => fsState.nodes[id]).find((k) => k && nn(k.name) === nn(teil)) || null;
      if (!node) return null;
    }
    return node;
  };
  KL.gleicherPfad = (a, b) => !!a && !!b && nn(a) === nn(b);
  KL.aehnlicherName = (a, b) => !!a && !!b && aehnlich(a.split("/").pop()) === aehnlich(b.split("/").pop());
  function aehnlicheKnoten(fsState, name, typ) {
    const ziel = aehnlich(name);
    return Object.values(fsState.nodes).filter((n) => n && n.name && aehnlich(n.name) === ziel && (typ === "ordner" ? !!n.kinder : !n.kinder));
  }
  // Hinweis, warum ein Ordner/eine Datei nicht gefunden wird
  function wo(P, pfad, typ) {
    if (KL.pfadFinden(P.fs, pfad)) return null;
    const teile = pfad.split("/");
    // fehlt schon ein übergeordneter Ordner? → Hinweis für den Ordner
    for (let i = teile.length - 1; i > 2; i--) {
      const oben = teile.slice(0, i).join("/");
      if (!KL.pfadFinden(P.fs, oben)) return wo(P, oben, "ordner");
    }
    const name = teile[teile.length - 1], eltern = teile[teile.length - 2];
    const was = typ === "ordner" ? "Der Ordner" : "Die Datei";
    const treffer = aehnlicheKnoten(P.fs, name, typ).map((n) => ({ n, pfad: KL.fs.pfadVon(P.fs, n.id) }));
    if (!treffer.length) return null;
    const t = treffer.find((x) => !x.pfad.startsWith("Papierkorb")) || treffer[0];
    const ort = t.pfad.split("/").slice(0, -1).join(" › ");
    if (t.pfad.startsWith("Papierkorb")) return `${was} „${t.n.name}“ liegt im Papierkorb. Stelle sie wieder her.`;
    if (KL.gleicherPfad(t.pfad.split("/").slice(0, -1).join("/"), teile.slice(0, -1).join("/"))) return `Achte auf die genaue Schreibweise: Er/sie heißt bei dir „${t.n.name}“, verlangt ist „${name}“. Benenne ihn/sie um (F2).`.replace("Er/sie heißt", typ === "ordner" ? "Der Ordner heißt" : "Die Datei heißt").replace("ihn/sie", typ === "ordner" ? "ihn" : "sie");
    return `${was} „${t.n.name}“ liegt bei dir in ${ort}. Sie gehört in den Ordner „${eltern}“: Verschiebe ${typ === "ordner" ? "den Ordner" : "die Datei"} dorthin.`.replace("Sie gehört", typ === "ordner" ? "Er gehört" : "Sie gehört");
  }
  KL.woHinweis = wo;

  // ---------- Sitzungen ----------
  // Aufgabe: { id, text, pruef(P) } · mit teile: [[id, text, pruef]] · { teil: "Überschrift" } trennt Abschnitte
  // P = { fs, ev:Set, docs:[{pfad, html}], aw (Arbeitsweise), offen (Anzahl Fenster) }
  const pfadOk = (fs, pfad, typ) => { const n = KL.pfadFinden(fs, pfad); return !!n && (!typ || (typ === "ordner" ? !!n.kinder : !n.kinder)); };
  const BASIS = "Desktop/Schülerzeitung";
  const ZIEL1 = `${BASIS}/Meine Stadt/Meldung_Stadt.docx`;
  const MIN_ZEILEN1 = 30;

  // Analysen für die Schreibaufgaben: alle offenen Dokumente, die Zieldatei
  // und gleichnamige Dateien an falscher Stelle (das Schreiben zählt trotzdem;
  // den Speicherort prüfen eigene Aufgaben).
  function texte(P, ziel) {
    const k = P.docs.map((d) => d.html);
    const z = KL.pfadFinden(P.fs, ziel);
    if (z && z.inhalt) k.push(z.inhalt);
    aehnlicheKnoten(P.fs, ziel.split("/").pop(), "datei").forEach((n) => { if (n !== z && n.inhalt) k.push(n.inhalt); });
    return k.map(KL.textAnalyse);
  }
  const gespeichert = (P, ziel) => { const z = KL.pfadFinden(P.fs, ziel); return z && z.inhalt ? KL.textAnalyse(z.inhalt) : null; };
  // Prüfregeln für den Artikel von Sitzung 1
  const S1 = {
    kopf: (a) => !!a.ueberschrift && a.ueberschrift.fett && a.ueberschrift.pt >= 16 && a.ueberschrift.ausrichtung === "center",
    zwischen: (a) => a.meldungen.length >= 3 && a.meldungen.every((m) => m.kopf.pt >= 12),
    meldungenMitText: (a) => a.meldungen.filter((m) => m.saetze >= 1).length >= 3,
    laenge: (a) => a.zeilen >= MIN_ZEILEN1,
  };
  // Erklärt, welche kurzen Zeilen wie Zwischenüberschriften aussehen, aber
  // nicht als solche zählen (nicht fett oder zu klein)
  function zwischenDiagnose(a) {
    if (!a || !a.bloecke.length) return null;
    const gut = a.meldungen.filter((m) => m.kopf.pt >= 12).length;
    const probleme = [];
    a.bloecke.slice(1).forEach((b) => {
      const kurz = b.woerter >= 1 && b.woerter <= 8 && b.saetze <= 1 && !/[.,;]$/.test(b.text);
      if (!kurz) return;
      const fehlt = [!b.fett && "nicht ganz fett", b.pt < 12 && `nur ${b.pt} pt`].filter(Boolean);
      if (fehlt.length) probleme.push(`„${b.text}“ (${fehlt.join(", ")})`);
    });
    if (gut >= 3 && !probleme.length) return null;
    return `Erkannt: ${gut} von 3 Zwischenüberschriften.${probleme.length ? ` Noch nicht richtig formatiert: ${probleme.slice(0, 4).join(" · ")}.` : ""}`;
  }
  // ---------- Sitzung 2: Top 5 Musik ----------
  const ZIEL2 = `${BASIS}/Top 5 Musik/Top5_Musik.docx`;
  const RECHERCHE2 = `${BASIS}/Top 5 Musik/Recherche`;
  const POST = `${BASIS}/Redaktion/Posteingang`;
  const MIN_ZEILEN2 = 30;
  const CHARTS_MARKE = "Notizen für die Musik-Seite";
  const POST2 = {
    "Auftrag_Chefredaktion.docx": `<p><b><span style="font-size: 14pt;">Auftrag für die zweite Ausgabe</span></b></p><p>Liebe Redaktion,</p><p>in der nächsten Ausgabe stellt jede und jeder von euch die <b>Top 5</b> der Songs vor, die sie oder ihn begleiten. Legt dafür im Ordner Schülerzeitung den Ordner <b>Top 5 Musik</b> mit einem Unterordner <b>Recherche</b> an.</p><p>Die Datei <b>charts_entwurf.docx</b> hier im Posteingang gehört in euren Recherche-Ordner. Bitte benennt sie dort in <b>Charts_Recherche.docx</b> um. Die alte Anzeige <b>werbung_alt.docx</b> brauchen wir nicht mehr: bitte löschen.</p><p>Viele Grüße<br>eure Chefredaktion</p>`,
    "charts_entwurf.docx": `<p><b>${CHARTS_MARKE}</b></p><p>Was hören die Leute gerade? Fragt in der Familie und im Freundeskreis nach. Notiert Titel, Interpret und warum der Song gefällt.</p>`,
    "werbung_alt.docx": "<p>Anzeige: Sommerfest-Rabatt bei Pizzeria Luigi – gültig bis 31.08.2025.</p>",
  };
  // Ordner/Datei in einem bestehenden Stand anlegen (falls noch nicht da)
  function knoten(fsState, elternPfad, name, props = {}) {
    const el = KL.pfadFinden(fsState, elternPfad);
    if (!el || !el.kinder) return null;
    const da = el.kinder.map((id) => fsState.nodes[id]).find((k) => k && k.name === name);
    if (da) return da;
    const id = "n" + fsState.seq++;
    const n = props.ordner
      ? { id, name, typ: "ordner", eltern: el.id, datum: props.datum || "16.11.2026 08:00", kinder: [] }
      : { id, name, typ: "datei", eltern: el.id, datum: props.datum || "16.11.2026 08:00", groesse: props.groesse || 14, inhalt: props.inhalt || "" };
    fsState.nodes[id] = n;
    el.kinder.push(id);
    return n;
  }
  // gibt es (irgendwo, außer im Papierkorb) eine Datei mit diesem Inhalt?
  const mitInhalt = (fsState, marke) => Object.values(fsState.nodes).filter((n) => n && !n.kinder && n.inhalt && n.inhalt.includes(marke) && !KL.fs.pfadVon(fsState, n.id).startsWith("Papierkorb"));
  const imPapierkorb = (fsState, name) => Object.values(fsState.nodes).some((n) => n && n.name === name && KL.fs.pfadVon(fsState, n.id).startsWith("Papierkorb"));
  const S2 = {
    kopf: (a) => !!a.ueberschrift && a.ueberschrift.fett && a.ueberschrift.pt >= 16 && a.ueberschrift.ausrichtung === "center",
    listenpunkte: (a) => a.bloecke.filter((b) => b.liste === "ol"),
    liste: (a) => S2.listenpunkte(a).length >= 5,
    listeFormat: (a) => S2.listenpunkte(a).filter((b) => b.kursivTeil && b.fettTeil).length >= 5,
    einleitung: (a) => { const i = a.bloecke.findIndex((b) => b.liste); return i > 1 && a.bloecke.slice(1, i).some((b) => b.saetze >= 1 && b.woerter >= 8); },
    absaetze: (a) => { const i = a.bloecke.map((b) => !!b.liste).lastIndexOf(true); return i >= 0 && a.bloecke.slice(i + 1).filter((b) => !b.liste && b.saetze >= 1 && b.woerter >= 8).length >= 5; },
    laenge: (a) => a.zeilen >= MIN_ZEILEN2,
  };
  function listenDiagnose(a) {
    if (!a) return null;
    const lp = S2.listenpunkte(a);
    const getippt = a.bloecke.filter((b) => !b.liste && /^\d+[.)]\s*\S/.test(b.text)).length;
    if (!lp.length) return getippt ? `Du hast ${getippt} Nummern selbst getippt. Nutze die Nummerierung: Start › Absatz › Nummerierung oder „1.“ + Leertaste am Zeilenanfang.` : "Noch keine nummerierte Liste gefunden.";
    const ohne = lp.filter((b) => !(b.kursivTeil && b.fettTeil));
    return `Erkannt: ${lp.length} Listenpunkte${ohne.length ? `. Noch ohne kursiven Titel und fetten Interpreten: ${ohne.slice(0, 3).map((b) => `„${b.text.slice(0, 30)}“`).join(" · ")}` : ""}.`;
  }

  // ---------- Sitzung 3: Mein Traumberuf ----------
  const ZIEL3 = `${BASIS}/Traumberuf/Traumberuf.docx`;
  const RECHERCHE3 = `${BASIS}/Traumberuf/Recherche`;
  const ARCHIV = `${BASIS}/Redaktion/Archiv`;
  const MIN_ZEILEN3 = 30;
  const BERUFE_MARKE = "Berufe von A bis Z";
  const VERSTECK3 = "Dokumente/Schule/Berufsorientierung/Berufsmesse 2026";
  const BERUFE_HTML = `<p><b><span style="font-size: 14pt;">${BERUFE_MARKE}</span></b></p><p>Material von der Berufsmesse: Altenpfleger/in, Bäcker/in, Elektroniker/in, Erzieher/in, Fachinformatiker/in, Friseur/in, Kfz-Mechatroniker/in, Kaufmann/Kauffrau im Einzelhandel, Medizinische/r Fachangestellte/r, Polizist/in, Tischler/in, Zahnmedizinische/r Fachangestellte/r.</p><p>Zu jedem Beruf: Was macht man? Wie lange dauert die Ausbildung? Welche Schule braucht man?</p>`;
  const AUFTRAG3 = `<p><b><span style="font-size: 14pt;">Auftrag für die dritte Ausgabe</span></b></p><p>Liebe Redaktion,</p><p>diesmal stellt ihr euren <b>Traumberuf</b> vor – als Porträt mit Zwischenüberschriften und einer Aufzählung, was man für den Beruf können sollte. Legt dafür den Ordner <b>Traumberuf</b> mit einem Unterordner <b>Recherche</b> an.</p><p>Auf dem Computer liegt irgendwo im Ordner <b>Dokumente</b> die Datei <b>Berufe_ABC.docx</b> von der Berufsmesse. Sucht sie und legt eine <b>Kopie</b> in euren Recherche-Ordner – das Original muss bleiben, wo es ist.</p><p>Wenn euer Porträt fertig ist, legt eine Sicherungskopie im Ordner <b>Redaktion › Archiv</b> ab.</p><p>Viele Grüße<br>eure Chefredaktion</p>`;
  const S3 = {
    kopf: (a) => !!a.ueberschrift && a.ueberschrift.fett && a.ueberschrift.pt >= 16 && a.ueberschrift.ausrichtung === "center",
    istKopfZeile: (b) => !b.liste && b.woerter >= 1 && b.woerter <= 12 && b.saetze <= 1 && !/[.,;]$/.test(b.text),
    abschnitte: (a) => a.bloecke.slice(1).filter((b) => S3.istKopfZeile(b) && b.fett && b.unterstrichen).length >= 3,
    aufzaehlung: (a) => a.bloecke.filter((b) => b.liste === "ul").length >= 4,
    laenge: (a) => a.zeilen >= MIN_ZEILEN3,
  };
  function abschnittDiagnose(a) {
    if (!a) return null;
    const kz = a.bloecke.slice(1).filter(S3.istKopfZeile);
    const gut = kz.filter((b) => b.fett && b.unterstrichen).length;
    const probleme = kz.filter((b) => !(b.fett && b.unterstrichen)).map((b) => `„${b.text.slice(0, 40)}“ (${[!b.fett && "nicht fett", !b.unterstrichen && "nicht unterstrichen"].filter(Boolean).join(", ")})`);
    if (gut >= 3) return null;
    return `Erkannt: ${gut} von 3 Zwischenüberschriften.${probleme.length ? ` Noch nicht fertig formatiert: ${probleme.slice(0, 4).join(" · ")}.` : ""}`;
  }
  const berufeDateien = (fsState) => mitInhalt(fsState, BERUFE_MARKE);

  // ---------- Sitzung 4: Meine 3 Lieblingskanäle auf Social Media ----------
  const ZIEL4 = `${BASIS}/Social Media/Lieblingskanaele.docx`;
  const RECHERCHE4 = `${BASIS}/Social Media/Recherche`;
  const MIN_ZEILEN4 = 30;
  const SPALTEN4 = ["Kanal", "Plattform", "Abonnenten", "Beiträge", "Likes"];
  const NEUESTE4 = "Redaktionsnotiz_C.docx";
  const AUFTRAG4 = `<p><b><span style="font-size: 14pt;">Auftrag für die vierte Ausgabe</span></b></p><p>Liebe Redaktion,</p><p>diesmal geht es um Social Media. Stellt eure <b>drei Lieblingskanäle</b> vor: Wer steckt dahinter? Was zeigt der Kanal? Wie findet ihr die Inhalte – und wo wird Werbung gemacht? Vergleicht die drei Kanäle in einer <b>Tabelle</b> mit den Spalten <b>Kanal, Plattform, Abonnenten, Beiträge, Likes</b>. Schreibt unter die Tabelle, von wann die Zahlen sind und woher sie stammen. Am Ende steht ein <b>Fazit</b>.</p><p>Legt dafür den Ordner <b>Social Media</b> mit einem Unterordner <b>Recherche</b> an. Die alten Redaktionsnotizen im Posteingang sind erledigt: bitte löschen.</p><p><b>Regeln für diese Ausgabe:</b></p><ul><li>nur öffentliche Kanäle von bekannten Personen oder Marken – keine privaten Profile</li><li>keine Screenshots und keine Fotos – wir beschreiben in eigenen Worten</li><li>Kritik ist erlaubt, aber sachlich und begründet</li></ul><p>Viele Grüße<br>eure Chefredaktion</p>`;
  const NOTIZEN4 = [
    ["Redaktionsnotiz_A.docx", "17.11.2026 14:20", 11, "<p>Notiz: Der Drucker im Redaktionsraum ist repariert.</p>"],
    ["Redaktionsnotiz_B.docx", "09.11.2026 10:05", 13, "<p>Notiz: Bitte denkt an die Leserbriefe – Antworten bis Freitag.</p>"],
    [NEUESTE4, "30.11.2026 07:58", 19, AUFTRAG4],
    ["Redaktionsnotiz_D.docx", "24.11.2026 16:45", 22, "<p>Notiz: Die Musik-Seite ist fertig. Danke an alle!</p>"],
    ["Redaktionsnotiz_E.docx", "03.11.2026 08:30", 12, "<p>Notiz: Raum 204 ist am Montag belegt. Wir treffen uns in Raum 112.</p>"],
    ["Redaktionsnotiz_F.docx", "26.11.2026 12:10", 14, "<p>Notiz: Wer hat den USB-Stick der Redaktion? Bitte zurücklegen.</p>"],
  ];
  const ALTE4 = NOTIZEN4.map((x) => x[0]).filter((n) => n !== NEUESTE4);
  const nnZelle = (t) => KL.util.norm(t || "").trim().replace(/[:.]$/, "").toLowerCase();
  const S4 = {
    kopf: (a) => !!a.ueberschrift && a.ueberschrift.fett && a.ueberschrift.pt >= 16 && a.ueberschrift.ausrichtung === "center",
    // Abschnitte: alle Zwischenüberschriften außer dem Fazit
    kanaele: (a) => a.meldungen.filter((m) => !/fazit/i.test(m.kopf.text) && m.saetze >= 1),
    fazit: (a) => a.meldungen.some((m) => /fazit/i.test(m.kopf.text) && m.saetze >= 1),
    einleitung: (a) => { const i = a.bloecke.findIndex((b, k) => k > 0 && a.meldungen.some((m) => m.kopf === b)); return i > 1 && a.bloecke.slice(1, i).some((b) => !b.tabelle && b.saetze >= 1 && b.woerter >= 8); },
    werbung: (a) => a.meldungen.filter((m) => /werb|sponsor|anzeige|kooperation|gesponsert|partnerschaft|rabattcode|produktplatzierung/i.test(m.texte.join(" "))).length >= 3,
    // die Vergleichstabelle: Kopfzeile mit den fünf Spalten
    tabelle: (a) => a.tabellen.find((t) => t.tabelle[0] && SPALTEN4.every((s, i) => nnZelle(t.tabelle[0][i] && t.tabelle[0][i].text) === s.toLowerCase())) || null,
    datenzeilen: (t) => t.tabelle.slice(1).filter((z) => z.length >= 5 && z[0].text && z[1].text && [2, 3, 4].every((i) => /\d/.test(z[i].text))),
    kopfzeile: (a) => !!S4.tabelle(a),
    daten: (a) => { const t = S4.tabelle(a); return !!t && S4.datenzeilen(t).length >= 3; },
    kopfFett: (a) => { const t = S4.tabelle(a); return !!t && t.tabelle[0].every((c) => !c.text || c.fett); },
    stand: (a) => { const t = S4.tabelle(a); if (!t) return false; const i = a.bloecke.indexOf(t); const n = a.bloecke[i + 1]; return !!n && !n.tabelle && /stand/i.test(n.text) && /quelle/i.test(n.text) && /\d/.test(n.text); },
    laenge: (a) => a.zeilen >= MIN_ZEILEN4,
  };
  function tabellenDiagnose(a) {
    if (!a) return null;
    if (!a.tabellen.length) return "Noch keine Tabelle gefunden. Tabellen findest du in Word auf der Registerkarte „Einfügen“.";
    const t = S4.tabelle(a);
    if (!t) {
      const k = a.tabellen[0].tabelle[0] || [];
      return `Die erste Zeile deiner Tabelle lautet: ${k.map((c) => `„${c.text || "leer"}“`).join(" | ")}. Verlangt sind genau diese fünf Spalten in dieser Reihenfolge: ${SPALTEN4.join(" | ")}.`;
    }
    const d = S4.datenzeilen(t).length;
    return d < 3 ? `Bisher ${d} von 3 Kanälen vollständig: In jeder Zeile stehen Kanal und Plattform, in den Spalten Abonnenten, Beiträge und Likes jeweils eine Zahl.` : null;
  }
  const notizenGeloescht = (fsState) => ALTE4.every((n) => !KL.pfadFinden(fsState, `${POST}/${n}`));

  const leserbriefeGelesen = (P) => [...P.ev].filter((e) => e.startsWith(`word:geoeffnet:${BASIS}/Redaktion/Leserbriefe/`)).length;

  KL.SITZUNGEN = [
    {
      nr: 1, thema: THEMEN[0][1], textsorte: "Kurzmeldungen", ordner: "Meine Stadt", datei: "Meldung_Stadt.docx", minuten: 90,
      laenge: { ziel: ZIEL1, zeilen: MIN_ZEILEN1 },
      einleitung: "Willkommen in der Redaktion! Für die erste Ausgabe schreibst du drei Meldungen aus deiner Stadt: Was ist neu, was ist los, was ist kurios? Dein Artikel wird mindestens 30 Zeilen lang. Recherchieren (Google, KI) ist erlaubt, schreiben musst du selbst.",
      aufgaben: [
        { teil: "A · Die Redaktion kennenlernen" },
        { id: "redaktion", text: "Öffne auf dem Desktop den Ordner <b>Schülerzeitung</b> und darin den Ordner <b>Redaktion</b>.",
          pruef: (P) => P.ev.has(`navigiere:${BASIS}/Redaktion`) },
        { id: "themenliste", text: "Öffne die <b>Themenliste</b> mit einem Doppelklick, lies das Thema für Sitzung 1 und schließe sie wieder.",
          pruef: (P) => P.ev.has(`oeffne:${BASIS}/Redaktion/Themenliste.docx`) },
        { id: "leserbriefe", text: "Öffne den Ordner <b>Leserbriefe</b> und lies <b>mindestens drei</b> Leserbriefe. Sie verraten dir, was die Leserinnen und Leser interessiert.",
          pruef: (P) => leserbriefeGelesen(P) >= 3 },
        { id: "auswahl", text: "Übe im Ordner <b>Leserbriefe</b> die Dateiauswahl:",
          teile: [
            ["klick", "eine Datei mit einem Klick auswählen", (P) => P.ev.has("auswahl:klick:Leserbriefe")],
            ["strg", "mit <b>Strg</b> zwei Dateien auswählen, die nicht nebeneinander liegen", (P) => P.ev.has("auswahl:strg2:Leserbriefe")],
            ["umschalt", "mit <b>Umschalt</b> eine zusammenhängende Reihe auswählen", (P) => P.ev.has("auswahl:umschalt3:Leserbriefe")],
            ["alle", "mit <b>Strg+A</b> alle Dateien auswählen", (P) => P.ev.has("auswahl:alle:Leserbriefe")],
            ["leer", "mit einem Klick auf eine freie Fläche die Auswahl aufheben", (P) => P.ev.has("auswahl:leer:Leserbriefe")],
          ] },
        { id: "ordner", text: "Gehe zurück in den Ordner <b>Schülerzeitung</b> (Adressleiste oder Pfeil nach oben) und erstelle <b>dort</b> einen neuen Ordner mit dem Namen <b>Meine Stadt</b>.",
          pruef: (P) => pfadOk(P.fs, `${BASIS}/Meine Stadt`, "ordner"),
          hinweis: (P) => wo(P, `${BASIS}/Meine Stadt`, "ordner") },
        { id: "kopie", text: "Kopiere den Leserbrief, der dich am meisten anspricht, in deinen Ordner <b>Meine Stadt</b> und benenne die Kopie in <b>Leserwunsch.docx</b> um.",
          pruef: (P) => {
            const n = KL.pfadFinden(P.fs, `${BASIS}/Meine Stadt/Leserwunsch.docx`);
            return !!n && !!n.inhalt && Object.keys(LESERBRIEFE).some((k) => KL.ohneHtml(n.inhalt).includes(KL.ohneHtml(LESERBRIEFE[k]).replace(/<[^>]+>/g, "").slice(0, 25)));
          },
          hinweis: (P) => wo(P, `${BASIS}/Meine Stadt/Leserwunsch.docx`, "datei") },
        { teil: "B · Die Meldungen schreiben" },
        { id: "word", text: "Starte <b>Word über das Startmenü</b>.",
          pruef: (P) => P.ev.has("start:word") },
        { id: "kopf", text: "Schreibe in die erste Zeile eine Hauptüberschrift, z. B. <b>„Neues aus …“</b> mit dem Namen deiner Stadt. Formatiere sie <b>fett</b>, <b>mindestens 16 pt</b> und <b>zentriert</b>.",
          pruef: (P) => texte(P, ZIEL1).some(S1.kopf) },
        { id: "zwischen", text: "Schreibe <b>drei Meldungen</b>. Jede beginnt mit einer eigenen Zwischenüberschrift (eine Zeile, <b>fett</b>, <b>mindestens 12 pt</b>).",
          pruef: (P) => texte(P, ZIEL1).some(S1.zwischen),
          hinweis: (P) => { const t = texte(P, ZIEL1); if (!t.length) return null; const a = t.reduce((x, y) => (y.meldungen.length > x.meldungen.length ? y : x)); return zwischenDiagnose(a); } },
        { id: "laenge", text: `Dein Artikel ist insgesamt <b>mindestens ${MIN_ZEILEN1} Zeilen</b> lang. Die Zeilenzahl siehst du unten in der Statusleiste von Word.`,
          pruef: (P) => texte(P, ZIEL1).some(S1.laenge),
          hinweis: (P) => laengeTipp(texte(P, ZIEL1), MIN_ZEILEN1) },
        { id: "speichern", text: "Speichere frühzeitig über <b>Speichern unter</b> als <b>Meldung_Stadt.docx</b> im Ordner <b>Meine Stadt</b>.",
          pruef: (P) => pfadOk(P.fs, ZIEL1, "datei"),
          hinweis: (P) => wo(P, ZIEL1, "datei") },
        { id: "strgs", text: "Speichere danach zwischendurch immer wieder mit <b>Strg+S</b> – mindestens dreimal.",
          pruef: (P) => (P.aw.strgS || 0) >= 3 },
        { teil: "C · Korrigieren und abschließen" },
        { id: "korrektur", text: "Korrigiere alle <b style=\"text-decoration:underline wavy #e81123\">rot</b> (Rechtschreibung) und <b style=\"text-decoration:underline double #2f6fd6\">blau</b> (Grammatik) unterstrichenen Stellen. Rechtsklick auf die Stelle zeigt Vorschläge. Speichere danach.",
          pruef: (P) => {
            const z = KL.pfadFinden(P.fs, ZIEL1);
            if (!z || !z.inhalt || !KL.pruefung.istBereit()) return false;
            const f = KL.pruefung.fehler(z.inhalt);
            const a = KL.textAnalyse(z.inhalt);
            return !!f && f.rs.length === 0 && f.gr.length === 0 && a.woerter >= 40;
          },
          hinweis: (P) => {
            const z = KL.pfadFinden(P.fs, ZIEL1);
            if (!z) return wo(P, ZIEL1, "datei");
            if (!z.inhalt || !KL.pruefung.istBereit()) return null;
            const f = KL.pruefung.fehler(z.inhalt);
            const n = f.rs.length + f.gr.length;
            return n ? `In der gespeicherten Datei sind noch ${n} markierte ${n === 1 ? "Stelle" : "Stellen"}${f.rs.length ? `: ${f.rs.slice(0, 5).join(", ")}` : ""}.` : null;
          } },
        { id: "fertig", text: `Die <b>gespeicherte</b> Datei enthält alles: Hauptüberschrift, drei Meldungen mit Zwischenüberschrift und insgesamt mindestens ${MIN_ZEILEN1} Zeilen.`,
          pruef: (P) => { const a = gespeichert(P, ZIEL1); return !!a && S1.kopf(a) && S1.zwischen(a) && S1.meldungenMitText(a) && S1.laenge(a); },
          hinweis: (P) => {
            const a = gespeichert(P, ZIEL1);
            if (!a) return wo(P, ZIEL1, "datei") || "Die Datei ist noch nicht gespeichert.";
            const fehlt = [!S1.kopf(a) && "Hauptüberschrift (fett, 16 pt, zentriert)", !S1.zwischen(a) && `drei Zwischenüberschriften (fett, 12 pt) – ${zwischenDiagnose(a) || ""}`, !S1.meldungenMitText(a) && "Text unter jeder Zwischenüberschrift", !S1.laenge(a) && `${MIN_ZEILEN1} Zeilen (gespeichert sind ${a.zeilen})`].filter(Boolean);
            return fehlt.length ? `In der gespeicherten Datei fehlt noch: ${fehlt.join(" · ")}. Hast du nach den letzten Änderungen gespeichert?` : null;
          } },
        { id: "zu", text: "Schließe zum Schluss <b>alle Fenster</b> (Word und Explorer).",
          pruef: (P) => P.offen === 0 && pfadOk(P.fs, ZIEL1, "datei"),
          hinweis: (P) => wo(P, ZIEL1, "datei") },
      ],
      bonus: { id: "bonus", text: "<b>Bonus für Schnelle:</b> Beantworte deinen Leserwunsch: Schreibe eine kurze Antwort und speichere sie als <b>Antwort_Leserbrief.docx</b> im Ordner <b>Meine Stadt</b>.",
        pruef: (P) => { const a = gespeichert(P, `${BASIS}/Meine Stadt/Antwort_Leserbrief.docx`); return !!a && a.woerter + (a.ueberschrift ? a.ueberschrift.woerter : 0) >= 30; } },
    },
    {
      nr: 2, thema: THEMEN[1][1], textsorte: "Rangliste", ordner: "Top 5 Musik", datei: "Top5_Musik.docx", minuten: 90,
      laenge: { ziel: ZIEL2, zeilen: MIN_ZEILEN2 },
      einleitung: "Die Chefredaktion hat einen neuen Auftrag geschickt: Stelle die fünf Songs vor, die dich begleiten – als nummerierte Rangliste mit einer Begründung zu jedem Song. Vorher räumst du den Posteingang der Redaktion auf. Dein Artikel wird mindestens 30 Zeilen lang. Recherchieren ist erlaubt, schreiben musst du selbst.",
      vorbereiten: (fsState) => {
        knoten(fsState, `${BASIS}/Redaktion`, "Posteingang", { ordner: true });
        Object.entries(POST2).forEach(([name, html], i) => knoten(fsState, POST, name, { inhalt: html, groesse: 12 + i * 3, datum: `16.11.2026 0${8 + i}:1${i}` }));
        // Themenliste auf den aktuellen Stand bringen (Ordnername „Top 5 Musik“)
        const tl = KL.pfadFinden(fsState, `${BASIS}/Redaktion/Themenliste.docx`);
        if (tl && tl.inhalt && tl.inhalt.includes("Ordner: Musik ·")) tl.inhalt = THEMENLISTE_HTML;
      },
      aufgaben: [
        { teil: "A · Der Posteingang der Redaktion" },
        { id: "auftrag", text: "Im Ordner <b>Redaktion</b> gibt es einen neuen Ordner <b>Posteingang</b>. Lies dort den <b>Auftrag der Chefredaktion</b>.",
          pruef: (P) => P.ev.has(`oeffne:${POST}/Auftrag_Chefredaktion.docx`) || P.ev.has(`word:geoeffnet:${POST}/Auftrag_Chefredaktion.docx`) },
        { id: "ordner", text: "Lege im Ordner <b>Schülerzeitung</b> den Ordner <b>Top 5 Musik</b> an und darin den Unterordner <b>Recherche</b>.",
          teile: [
            ["haupt", "Ordner <b>Top 5 Musik</b>", (P) => pfadOk(P.fs, `${BASIS}/Top 5 Musik`, "ordner")],
            ["unter", "Unterordner <b>Recherche</b> darin", (P) => pfadOk(P.fs, RECHERCHE2, "ordner")],
          ],
          hinweis: (P) => wo(P, RECHERCHE2, "ordner") },
        { id: "verschieben", text: "<b>Verschiebe</b> die Datei <b>charts_entwurf.docx</b> aus dem Posteingang in den Ordner <b>Recherche</b> (ausschneiden und einfügen – nicht kopieren).",
          pruef: (P) => { const d = mitInhalt(P.fs, CHARTS_MARKE); return d.length === 1 && KL.gleicherPfad(KL.fs.pfadVon(P.fs, d[0].eltern) || "", RECHERCHE2); },
          hinweis: (P) => {
            const d = mitInhalt(P.fs, CHARTS_MARKE);
            if (d.length > 1) return `Die Datei gibt es ${d.length}-mal – du hast sie kopiert statt verschoben. Lösche die Kopie im Posteingang.`;
            if (d.length === 1) { const ort = KL.fs.pfadVon(P.fs, d[0].id); if (!KL.gleicherPfad(ort.split("/").slice(0, -1).join("/"), RECHERCHE2)) return `Die Datei liegt gerade in ${ort.split("/").slice(0, -1).join(" › ")}.`; }
            if (!d.length && imPapierkorb(P.fs, "charts_entwurf.docx")) return "Die Datei liegt im Papierkorb. Stelle sie wieder her.";
            return null;
          } },
        { id: "umbenennen", text: "Benenne die Datei im Ordner Recherche in <b>Charts_Recherche.docx</b> um.",
          pruef: (P) => { const n = KL.pfadFinden(P.fs, `${RECHERCHE2}/Charts_Recherche.docx`); return !!n && !!n.inhalt && n.inhalt.includes(CHARTS_MARKE); },
          hinweis: (P) => wo(P, `${RECHERCHE2}/Charts_Recherche.docx`, "datei") },
        { id: "loeschen", text: "Lösche die alte Anzeige <b>werbung_alt.docx</b> im Posteingang.",
          pruef: (P) => !KL.pfadFinden(P.fs, `${POST}/werbung_alt.docx`) && imPapierkorb(P.fs, "werbung_alt.docx") },
        { teil: "B · Deine Top 5 schreiben" },
        { id: "kopf", text: "Starte Word. Schreibe eine Hauptüberschrift, z. B. <b>„Meine Top 5: …“</b> – <b>fett</b>, <b>mindestens 16 pt</b>, <b>zentriert</b>.",
          pruef: (P) => texte(P, ZIEL2).some(S2.kopf) },
        { id: "einleitung", text: "Schreibe darunter eine <b>Einleitung</b>: Welche Rolle spielt Musik in deinem Leben?",
          pruef: (P) => texte(P, ZIEL2).some(S2.einleitung) },
        { id: "liste", text: "Schreibe deine Top 5 als <b>nummerierte Liste</b> (Start › Absatz › <b>Nummerierung</b> – oder tippe am Zeilenanfang <b>1.</b> und eine Leertaste). Ein Listenpunkt pro Song.",
          pruef: (P) => texte(P, ZIEL2).some(S2.liste),
          hinweis: (P) => { const t = texte(P, ZIEL2); return t.length ? listenDiagnose(t.reduce((x, y) => (S2.listenpunkte(y).length > S2.listenpunkte(x).length ? y : x))) : null; } },
        { id: "listeformat", text: "In jedem Listenpunkt ist der <b>Songtitel kursiv</b> und der <b>Interpret fett</b>, z. B. <i>Titel</i> von <b>Interpret</b>.",
          pruef: (P) => texte(P, ZIEL2).some(S2.listeFormat),
          hinweis: (P) => { const t = texte(P, ZIEL2); return t.length ? listenDiagnose(t.reduce((x, y) => (S2.listenpunkte(y).filter((b) => b.kursivTeil && b.fettTeil).length > S2.listenpunkte(x).filter((b) => b.kursivTeil && b.fettTeil).length ? y : x))) : null; } },
        { id: "absaetze", text: "Schreibe <b>unter der Liste</b> zu jedem Song einen eigenen Absatz: Warum gehört er in deine Top 5?",
          pruef: (P) => texte(P, ZIEL2).some(S2.absaetze) },
        { id: "laenge", text: `Dein Artikel ist insgesamt <b>mindestens ${MIN_ZEILEN2} Zeilen</b> lang.`,
          pruef: (P) => texte(P, ZIEL2).some(S2.laenge),
          hinweis: (P) => laengeTipp(texte(P, ZIEL2), MIN_ZEILEN2) },
        { id: "speichern", text: "Speichere deinen Artikel früh als <b>Top5_Musik.docx</b> im Ordner <b>Top 5 Musik</b>.",
          pruef: (P) => pfadOk(P.fs, ZIEL2, "datei"),
          hinweis: (P) => wo(P, ZIEL2, "datei") },
        { id: "strgs", text: "Speichere zwischendurch mindestens dreimal – mit der <b>Tastenkombination</b>.",
          pruef: (P) => (P.aw.strgS || 0) >= 3 },
        { teil: "C · Korrigieren und abschließen" },
        { id: "korrektur", text: "Korrigiere alle roten und blauen Stellen. <b>Namen</b> von Bands und Songs nimmst du per Rechtsklick mit <b>„Zum Wörterbuch hinzufügen“</b> oder <b>„Alle ignorieren“</b> auf. Speichere danach.",
          pruef: (P) => {
            const z = KL.pfadFinden(P.fs, ZIEL2);
            if (!z || !z.inhalt || !KL.pruefung.istBereit()) return false;
            const f = KL.pruefung.fehler(z.inhalt);
            return !!f && f.rs.length === 0 && f.gr.length === 0 && KL.textAnalyse(z.inhalt).woerter >= 40;
          },
          hinweis: (P) => {
            const z = KL.pfadFinden(P.fs, ZIEL2);
            if (!z) return wo(P, ZIEL2, "datei");
            if (!z.inhalt || !KL.pruefung.istBereit()) return null;
            const f = KL.pruefung.fehler(z.inhalt);
            const n = f.rs.length + f.gr.length;
            return n ? `In der gespeicherten Datei sind noch ${n} markierte ${n === 1 ? "Stelle" : "Stellen"}${f.rs.length ? `: ${f.rs.slice(0, 5).join(", ")}` : ""}.` : null;
          } },
        { id: "fertig", text: `Die <b>gespeicherte</b> Datei enthält alles: Hauptüberschrift, Einleitung, nummerierte Liste mit 5 Songs (Titel kursiv, Interpret fett), 5 Absätze und mindestens ${MIN_ZEILEN2} Zeilen.`,
          pruef: (P) => { const a = gespeichert(P, ZIEL2); return !!a && S2.kopf(a) && S2.einleitung(a) && S2.liste(a) && S2.listeFormat(a) && S2.absaetze(a) && S2.laenge(a); },
          hinweis: (P) => {
            const a = gespeichert(P, ZIEL2);
            if (!a) return wo(P, ZIEL2, "datei") || "Die Datei ist noch nicht gespeichert.";
            const fehlt = [!S2.kopf(a) && "Hauptüberschrift (fett, 16 pt, zentriert)", !S2.einleitung(a) && "Einleitung vor der Liste", !S2.liste(a) && "nummerierte Liste mit 5 Songs", !S2.listeFormat(a) && "Titel kursiv / Interpret fett", !S2.absaetze(a) && "5 Absätze unter der Liste", !S2.laenge(a) && `${MIN_ZEILEN2} Zeilen (gespeichert sind ${a.zeilen})`].filter(Boolean);
            return fehlt.length ? `In der gespeicherten Datei fehlt noch: ${fehlt.join(" · ")}. Hast du nach den letzten Änderungen gespeichert?` : null;
          } },
        { id: "zu", text: "Schließe zum Schluss alle Fenster.",
          pruef: (P) => P.offen === 0 && pfadOk(P.fs, ZIEL2, "datei"),
          hinweis: (P) => wo(P, ZIEL2, "datei") },
      ],
      bonus: { id: "bonus", text: "<b>Bonus für Schnelle:</b> Lege im Ordner <b>Recherche</b> die Datei <b>Playlist_Klasse.docx</b> an: eine nummerierte Liste mit mindestens 10 Songs, die in deiner Klasse beliebt sind.",
        pruef: (P) => { const a = gespeichert(P, `${RECHERCHE2}/Playlist_Klasse.docx`); return !!a && S2.listenpunkte(a).length >= 10; } },
    },
    {
      nr: 3, thema: THEMEN[2][1], textsorte: "Porträt", ordner: "Traumberuf", datei: "Traumberuf.docx", minuten: 90,
      laenge: { ziel: ZIEL3, zeilen: MIN_ZEILEN3 },
      einleitung: "Welchen Beruf möchtest du später einmal ausüben? Stelle deinen Traumberuf in einem Porträt vor: was man dort macht, wie man ihn lernt und warum er zu dir passt. Vorher suchst du auf dem Computer Material von der Berufsmesse. Dein Artikel wird mindestens 30 Zeilen lang. Recherchieren ist erlaubt, schreiben musst du selbst.",
      vorbereiten: (fsState) => {
        knoten(fsState, `${BASIS}/Redaktion`, "Posteingang", { ordner: true });
        knoten(fsState, POST, "Auftrag_Traumberuf.docx", { inhalt: AUFTRAG3, groesse: 15, datum: "23.11.2026 08:05" });
        let pfad = "Dokumente";
        VERSTECK3.split("/").slice(1).forEach((teil) => { knoten(fsState, pfad, teil, { ordner: true, datum: "12.09.2026 10:30" }); pfad += "/" + teil; });
        if (!berufeDateien(fsState).length) knoten(fsState, VERSTECK3, "Berufe_ABC.docx", { inhalt: BERUFE_HTML, groesse: 31, datum: "12.09.2026 10:42" });
      },
      aufgaben: [
        { teil: "A · Material von der Berufsmesse" },
        { id: "auftrag", text: "Lies im <b>Posteingang</b> der Redaktion den neuen Auftrag der Chefredaktion.",
          pruef: (P) => P.ev.has(`oeffne:${POST}/Auftrag_Traumberuf.docx`) || P.ev.has(`word:geoeffnet:${POST}/Auftrag_Traumberuf.docx`) },
        { id: "ordner", text: "Lege die Ordnerstruktur an: <b>Traumberuf</b> im Ordner Schülerzeitung, darin <b>Recherche</b>.",
          teile: [
            ["haupt", "Ordner <b>Traumberuf</b>", (P) => pfadOk(P.fs, `${BASIS}/Traumberuf`, "ordner")],
            ["unter", "Unterordner <b>Recherche</b> darin", (P) => pfadOk(P.fs, RECHERCHE3, "ordner")],
          ],
          hinweis: (P) => wo(P, RECHERCHE3, "ordner") },
        { id: "suchen", text: "Irgendwo im Ordner <b>Dokumente</b> liegt die Datei <b>Berufe_ABC.docx</b>. Finde sie mit dem <b>Suchfeld</b> oben rechts im Datei-Explorer und öffne sie direkt aus den Suchergebnissen.",
          pruef: (P) => [...P.ev].some((e) => e.startsWith("suchoeffne:") && /\/Berufe_ABC\.docx$/i.test(e)),
          hinweis: (P) => ([...P.ev].some((e) => /^oeffne:.*\/Berufe_ABC\.docx$/i.test(e)) ? "Du hast die Datei geöffnet, aber nicht über die Suche. Öffne Dokumente, tippe den Namen ins Suchfeld und öffne sie aus den Ergebnissen." : null) },
        { id: "kopieren", text: "<b>Kopiere</b> Berufe_ABC.docx in deinen Ordner <b>Recherche</b>. Das Original bleibt an seinem Platz.",
          pruef: (P) => { const d = berufeDateien(P.fs); return d.some((n) => KL.gleicherPfad(KL.fs.pfadVon(P.fs, n.eltern), RECHERCHE3)) && !!KL.pfadFinden(P.fs, `${VERSTECK3}/Berufe_ABC.docx`); },
          hinweis: (P) => {
            const d = berufeDateien(P.fs);
            const inRech = d.some((n) => KL.gleicherPfad(KL.fs.pfadVon(P.fs, n.eltern), RECHERCHE3));
            if (inRech && !KL.pfadFinden(P.fs, `${VERSTECK3}/Berufe_ABC.docx`)) return "Das Original fehlt jetzt an seinem alten Platz – du hast die Datei verschoben statt kopiert. Kopieren: Strg+C, dann Strg+V. Bringe das Original zurück.";
            return wo(P, RECHERCHE3, "ordner");
          } },
        { teil: "B · Dein Porträt schreiben" },
        { id: "kopf", text: "Schreibe die Hauptüberschrift <b>„Mein Traumberuf: …“</b> – <b>fett</b>, <b>mindestens 16 pt</b>, <b>zentriert</b>.",
          pruef: (P) => texte(P, ZIEL3).some(S3.kopf) },
        { id: "abschnitte", text: "Gliedere dein Porträt in mindestens <b>drei Abschnitte</b>, z. B. „Das macht man in diesem Beruf“, „So wird man …“, „Warum der Beruf zu mir passt“. Jede Zwischenüberschrift ist <b>fett</b> und <u>unterstrichen</u>.",
          pruef: (P) => texte(P, ZIEL3).some(S3.abschnitte),
          hinweis: (P) => { const t = texte(P, ZIEL3); return t.length ? abschnittDiagnose(t.reduce((x, y) => (y.bloecke.length > x.bloecke.length ? y : x))) : null; } },
        { id: "aufzaehlung", text: "Schreibe eine <b>Aufzählung mit Aufzählungszeichen</b> (•) mit mindestens 4 Punkten: Was sollte man für den Beruf können oder mitbringen?",
          pruef: (P) => texte(P, ZIEL3).some(S3.aufzaehlung),
          hinweis: (P) => { const t = texte(P, ZIEL3); if (!t.length) return null; const ul = Math.max(...t.map((a) => a.bloecke.filter((b) => b.liste === "ul").length)); const ol = Math.max(...t.map((a) => a.bloecke.filter((b) => b.liste === "ol").length)); return ol && !ul ? "Das ist eine nummerierte Liste. Gesucht sind Aufzählungszeichen (•): Start › Absatz › Aufzählungszeichen." : ul ? `Bisher ${ul} von 4 Aufzählungspunkten.` : null; } },
        { id: "laenge", text: `Dein Artikel ist insgesamt <b>mindestens ${MIN_ZEILEN3} Zeilen</b> lang.`,
          pruef: (P) => texte(P, ZIEL3).some(S3.laenge),
          hinweis: (P) => laengeTipp(texte(P, ZIEL3), MIN_ZEILEN3) },
        { id: "speichern", text: "Speichere früh als <b>Traumberuf.docx</b> im Ordner <b>Traumberuf</b>.",
          pruef: (P) => pfadOk(P.fs, ZIEL3, "datei"),
          hinweis: (P) => wo(P, ZIEL3, "datei") },
        { id: "strgs", text: "Speichere zwischendurch mindestens dreimal mit der Tastenkombination.",
          pruef: (P) => (P.aw.strgS || 0) >= 3 },
        { teil: "C · Korrigieren und sichern" },
        { id: "korrektur", text: "Korrigiere alle roten und blauen Stellen und speichere danach.",
          pruef: (P) => {
            const z = KL.pfadFinden(P.fs, ZIEL3);
            if (!z || !z.inhalt || !KL.pruefung.istBereit()) return false;
            const f = KL.pruefung.fehler(z.inhalt);
            return !!f && f.rs.length === 0 && f.gr.length === 0 && KL.textAnalyse(z.inhalt).woerter >= 40;
          },
          hinweis: (P) => {
            const z = KL.pfadFinden(P.fs, ZIEL3);
            if (!z) return wo(P, ZIEL3, "datei");
            if (!z.inhalt || !KL.pruefung.istBereit()) return null;
            const f = KL.pruefung.fehler(z.inhalt);
            const n = f.rs.length + f.gr.length;
            return n ? `In der gespeicherten Datei sind noch ${n} markierte ${n === 1 ? "Stelle" : "Stellen"}${f.rs.length ? `: ${f.rs.slice(0, 5).join(", ")}` : ""}.` : null;
          } },
        { id: "fertig", text: `Die <b>gespeicherte</b> Datei enthält alles: Hauptüberschrift, drei Abschnitte mit Zwischenüberschrift, Aufzählung und mindestens ${MIN_ZEILEN3} Zeilen.`,
          pruef: (P) => { const a = gespeichert(P, ZIEL3); return !!a && S3.kopf(a) && S3.abschnitte(a) && S3.aufzaehlung(a) && S3.laenge(a); },
          hinweis: (P) => {
            const a = gespeichert(P, ZIEL3);
            if (!a) return wo(P, ZIEL3, "datei") || "Die Datei ist noch nicht gespeichert.";
            const fehlt = [!S3.kopf(a) && "Hauptüberschrift (fett, 16 pt, zentriert)", !S3.abschnitte(a) && "drei Zwischenüberschriften (fett, unterstrichen)", !S3.aufzaehlung(a) && "Aufzählung mit 4 Punkten", !S3.laenge(a) && `${MIN_ZEILEN3} Zeilen (gespeichert sind ${a.zeilen})`].filter(Boolean);
            return fehlt.length ? `In der gespeicherten Datei fehlt noch: ${fehlt.join(" · ")}. Hast du nach den letzten Änderungen gespeichert?` : null;
          } },
        { id: "archiv", text: "Lege im Ordner <b>Redaktion</b> den Ordner <b>Archiv</b> an und kopiere deine fertige Datei als <b>Sicherungskopie</b> hinein.",
          pruef: (P) => { const k = KL.pfadFinden(P.fs, `${ARCHIV}/Traumberuf.docx`); return !!k && !!k.inhalt && pfadOk(P.fs, ZIEL3, "datei"); },
          hinweis: (P) => {
            if (KL.pfadFinden(P.fs, `${ARCHIV}/Traumberuf.docx`) && !KL.pfadFinden(P.fs, ZIEL3)) return "Die Datei fehlt jetzt im Ordner Traumberuf – du hast sie verschoben statt kopiert.";
            return wo(P, `${ARCHIV}/Traumberuf.docx`, "datei");
          } },
        { id: "zu", text: "Schließe zum Schluss alle Fenster.",
          pruef: (P) => P.offen === 0 && pfadOk(P.fs, ZIEL3, "datei"),
          hinweis: (P) => wo(P, ZIEL3, "datei") },
      ],
      bonus: { id: "bonus", text: "<b>Bonus für Schnelle:</b> Lege im Ordner <b>Recherche</b> die Datei <b>Fragen_an_Profis.docx</b> an: eine nummerierte Liste mit mindestens 5 Fragen, die du jemandem aus deinem Traumberuf stellen würdest.",
        pruef: (P) => { const a = gespeichert(P, `${RECHERCHE3}/Fragen_an_Profis.docx`); return !!a && a.bloecke.filter((b) => b.liste === "ol").length >= 5; } },
    },
    {
      nr: 4, thema: THEMEN[3][1], textsorte: "Vergleich mit Tabelle", ordner: "Social Media", datei: "Lieblingskanaele.docx", minuten: 90,
      laenge: { ziel: ZIEL4, zeilen: MIN_ZEILEN4 },
      einleitung: "Welchen Kanälen folgst du am liebsten? Stelle deine drei Lieblingskanäle vor: die Person dahinter, die Inhalte und deine Bewertung. Mit einer Tabelle vergleichst du die Zahlen der drei Kanäle. Den Auftrag findest du diesmal nur, wenn du die Dateien im Posteingang geschickt sortierst. Dein Artikel wird mindestens 30 Zeilen lang. Recherchieren ist erlaubt, schreiben musst du selbst.",
      vorbereiten: (fsState) => {
        knoten(fsState, `${BASIS}/Redaktion`, "Posteingang", { ordner: true });
        NOTIZEN4.forEach(([name, datum, groesse, html]) => knoten(fsState, POST, name, { inhalt: html, groesse, datum }));
        // Themenliste auf den aktuellen Stand bringen (Thema 4)
        const tl = KL.pfadFinden(fsState, `${BASIS}/Redaktion/Themenliste.docx`);
        if (tl && tl.inhalt && (tl.inhalt.includes("Nachricht_Social_Media") || tl.inhalt.includes("Ordner: Musik ·"))) tl.inhalt = THEMENLISTE_HTML;
      },
      aufgaben: [
        { teil: "A · Den Auftrag finden" },
        { id: "auftrag", text: "Im <b>Posteingang</b> liegen sechs Redaktionsnotizen. Nur die <b>neueste</b> enthält den Auftrag. Finde sie, ohne alle zu öffnen:",
          teile: [
            ["sortieren", "Dateien nach <b>Änderungsdatum</b> sortieren", (P) => P.ev.has("sortiert:datum")],
            ["oeffnen", "die neueste Notiz öffnen und lesen", (P) => P.ev.has(`oeffne:${POST}/${NEUESTE4}`) || P.ev.has(`word:geoeffnet:${POST}/${NEUESTE4}`)],
          ],
          hinweis: (P) => {
            const falsch = ALTE4.filter((n) => P.ev.has(`oeffne:${POST}/${n}`) || P.ev.has(`word:geoeffnet:${POST}/${n}`));
            return falsch.length && !P.ev.has(`oeffne:${POST}/${NEUESTE4}`) ? `${falsch.length === 1 ? "Diese Notiz ist" : "Diese Notizen sind"} veraltet: ${falsch.map((n) => n.replace(".docx", "")).join(", ")}. Achte auf das Änderungsdatum.` : null;
          } },
        { id: "ordner", text: "Lege die Ordnerstruktur aus dem Auftrag an.",
          teile: [
            ["haupt", "Ordner <b>Social Media</b> im Ordner Schülerzeitung", (P) => pfadOk(P.fs, `${BASIS}/Social Media`, "ordner")],
            ["unter", "Unterordner <b>Recherche</b> darin", (P) => pfadOk(P.fs, RECHERCHE4, "ordner")],
          ],
          hinweis: (P) => wo(P, RECHERCHE4, "ordner") },
        { id: "aufraeumen", text: "Lösche die <b>fünf veralteten</b> Notizen auf einmal. Die neueste Notiz bleibt im Posteingang.",
          pruef: (P) => notizenGeloescht(P.fs) && pfadOk(P.fs, `${POST}/${NEUESTE4}`, "datei"),
          hinweis: (P) => {
            if (!KL.pfadFinden(P.fs, `${POST}/${NEUESTE4}`)) return `Die neueste Notiz (${NEUESTE4.replace(".docx", "")}) fehlt – hole sie aus dem Papierkorb zurück.`;
            const rest = ALTE4.filter((n) => KL.pfadFinden(P.fs, `${POST}/${n}`)).length;
            return rest && rest < 5 ? `Noch ${rest} veraltete ${rest === 1 ? "Notiz" : "Notizen"} im Posteingang.` : null;
          } },
        { teil: "B · Deine Lieblingskanäle vorstellen" },
        { id: "kopf", text: "Hauptüberschrift im Zeitungsformat (fett, mindestens 16 pt, zentriert).",
          pruef: (P) => texte(P, ZIEL4).some(S4.kopf) },
        { id: "einleitung", text: "Eine kurze Einleitung unter der Hauptüberschrift: Warum Social Media? Wie nutzt du es?",
          pruef: (P) => texte(P, ZIEL4).some(S4.einleitung) },
        { id: "kanaele", text: "Drei Abschnitte – einer je Kanal – mit <b>fetter Zwischenüberschrift</b>: Wer steckt dahinter? Was zeigt der Kanal? Wie bewertest du die Inhalte?",
          pruef: (P) => texte(P, ZIEL4).some((a) => S4.kanaele(a).length >= 3),
          hinweis: (P) => { const t = texte(P, ZIEL4); if (!t.length) return null; const n = Math.max(...t.map((a) => S4.kanaele(a).length)); return n < 3 ? `Erkannt: ${n} von 3 Abschnitten mit fetter Zwischenüberschrift und Text darunter.` : null; } },
        { id: "werbung", text: "In jedem Kanal-Abschnitt: Wird dort <b>Werbung</b> gemacht (Sponsoring, Kooperationen, Rabattcodes)? Woran erkennst du sie?",
          pruef: (P) => texte(P, ZIEL4).some(S4.werbung) },
        { id: "tabelle", text: "Eine Vergleichstabelle mit den Spalten <b>Kanal | Plattform | Abonnenten | Beiträge | Likes</b>:",
          teile: [
            ["kopf", "Kopfzeile mit genau diesen fünf Spalten", (P) => texte(P, ZIEL4).some(S4.kopfzeile)],
            ["daten", "je Kanal eine Zeile mit Zahlen", (P) => texte(P, ZIEL4).some(S4.daten)],
            ["fett", "Kopfzeile fett", (P) => texte(P, ZIEL4).some(S4.kopfFett)],
          ],
          hinweis: (P) => { const t = texte(P, ZIEL4); return t.length ? tabellenDiagnose(t.reduce((x, y) => (y.tabellen.length > x.tabellen.length ? y : x))) : null; } },
        { id: "stand", text: "Direkt unter der Tabelle: eine Zeile mit <b>Stand</b> (Datum) und <b>Quelle</b> der Zahlen.",
          pruef: (P) => texte(P, ZIEL4).some(S4.stand) },
        { id: "fazit", text: "Ein Abschnitt <b>Fazit</b>: Was zeigen die Zahlen – und ist der größte Kanal auch dein Favorit?",
          pruef: (P) => texte(P, ZIEL4).some(S4.fazit) },
        { id: "laenge", text: `Dein Artikel ist insgesamt <b>mindestens ${MIN_ZEILEN4} Zeilen</b> lang.`,
          pruef: (P) => texte(P, ZIEL4).some(S4.laenge),
          hinweis: (P) => laengeTipp(texte(P, ZIEL4), MIN_ZEILEN4) },
        { id: "speichern", text: "Gespeichert als <b>Lieblingskanaele.docx</b> im Ordner <b>Social Media</b>.",
          pruef: (P) => pfadOk(P.fs, ZIEL4, "datei"),
          hinweis: (P) => wo(P, ZIEL4, "datei") },
        { id: "strgs", text: "Zwischendurch mindestens dreimal per Tastenkombination gespeichert.",
          pruef: (P) => (P.aw.strgS || 0) >= 3 },
        { teil: "C · Korrigieren und sichern" },
        { id: "korrektur", text: "Keine roten und blauen Stellen mehr in der gespeicherten Datei. Namen von Kanälen darfst du ins Wörterbuch aufnehmen.",
          pruef: (P) => {
            const z = KL.pfadFinden(P.fs, ZIEL4);
            if (!z || !z.inhalt || !KL.pruefung.istBereit()) return false;
            const f = KL.pruefung.fehler(z.inhalt);
            return !!f && f.rs.length === 0 && f.gr.length === 0 && KL.textAnalyse(z.inhalt).woerter >= 40;
          },
          hinweis: (P) => {
            const z = KL.pfadFinden(P.fs, ZIEL4);
            if (!z) return wo(P, ZIEL4, "datei");
            if (!z.inhalt || !KL.pruefung.istBereit()) return null;
            const f = KL.pruefung.fehler(z.inhalt);
            const n = f.rs.length + f.gr.length;
            return n ? `In der gespeicherten Datei sind noch ${n} markierte ${n === 1 ? "Stelle" : "Stellen"}${f.rs.length ? `: ${f.rs.slice(0, 5).join(", ")}` : ""}.` : null;
          } },
        { id: "fertig", text: `Die <b>gespeicherte</b> Datei ist vollständig: Hauptüberschrift, Einleitung, drei Kanäle mit Werbung, Tabelle mit Stand/Quelle, Fazit, ${MIN_ZEILEN4} Zeilen.`,
          pruef: (P) => { const a = gespeichert(P, ZIEL4); return !!a && S4.kopf(a) && S4.einleitung(a) && S4.kanaele(a).length >= 3 && S4.werbung(a) && S4.daten(a) && S4.kopfFett(a) && S4.stand(a) && S4.fazit(a) && S4.laenge(a); },
          hinweis: (P) => {
            const a = gespeichert(P, ZIEL4);
            if (!a) return wo(P, ZIEL4, "datei") || "Die Datei ist noch nicht gespeichert.";
            const fehlt = [!S4.kopf(a) && "Hauptüberschrift", !S4.einleitung(a) && "Einleitung", S4.kanaele(a).length < 3 && "drei Kanal-Abschnitte", !S4.werbung(a) && "Werbung in jedem Kanal-Abschnitt", !S4.daten(a) && "vollständige Tabelle", S4.daten(a) && !S4.kopfFett(a) && "fette Kopfzeile", !S4.stand(a) && "Stand/Quelle unter der Tabelle", !S4.fazit(a) && "Fazit", !S4.laenge(a) && `${MIN_ZEILEN4} Zeilen (gespeichert sind ${a.zeilen})`].filter(Boolean);
            return fehlt.length ? `In der gespeicherten Datei fehlt noch: ${fehlt.join(" · ")}. Hast du nach den letzten Änderungen gespeichert?` : null;
          } },
        { id: "archiv", text: "Eine <b>Sicherungskopie</b> deiner fertigen Datei liegt im Ordner <b>Redaktion › Archiv</b>.",
          pruef: (P) => { const k = KL.pfadFinden(P.fs, `${ARCHIV}/Lieblingskanaele.docx`); return !!k && !!k.inhalt && pfadOk(P.fs, ZIEL4, "datei"); },
          hinweis: (P) => {
            if (KL.pfadFinden(P.fs, `${ARCHIV}/Lieblingskanaele.docx`) && !KL.pfadFinden(P.fs, ZIEL4)) return "Die Datei fehlt jetzt im Ordner Social Media – du hast sie verschoben statt kopiert.";
            return wo(P, `${ARCHIV}/Lieblingskanaele.docx`, "datei");
          } },
        { id: "zu", text: "Alle Fenster geschlossen.",
          pruef: (P) => P.offen === 0 && pfadOk(P.fs, ZIEL4, "datei"),
          hinweis: (P) => wo(P, ZIEL4, "datei") },
      ],
      bonus: { id: "bonus", text: "<b>Bonus für Schnelle:</b> Im Ordner <b>Recherche</b> liegt <b>Werbung_Check.docx</b> mit einer Tabelle: Kanal | Werbung erkannt? | Woran? – für mindestens 5 Kanäle.",
        pruef: (P) => { const a = gespeichert(P, `${RECHERCHE4}/Werbung_Check.docx`); return !!a && a.tabellen.some((t) => t.tabelle.length >= 6 && t.tabelle[0].length >= 3 && t.tabelle.slice(1).filter((z) => z[0] && z[0].text).length >= 5); } },
    },
  ];

  // =====================================================================
  // KLAUSUR „Meine Lieblingsapps“ (klausur.html) – prüft Module 1–3
  // =====================================================================
  const ZIELK = `${BASIS}/Lieblingsapps/Lieblingsapps.docx`;
  const ENDK = `${BASIS}/Lieblingsapps/Lieblingsapps_Endfassung.docx`;
  const RECHERCHEK = `${BASIS}/Lieblingsapps/Recherche`;
  const MIN_ZEILENK = 30;
  const VERSTECKK = "Dokumente/Schule/Medienkunde/Projektwoche";
  const APPCHECK_MARKE = "App-Check: So stellst du eine App vor";
  const IDEEN_MARKE = "Ideensammlung Lieblingsapps";
  const AUFTRAGK = `<p><b><span style="font-size: 14pt;">Klausur: Meine Lieblingsapps</span></b></p><p>Liebe Redaktion,</p><p>für die nächste Ausgabe stellt ihr eure <b>Lieblingsapps</b> vor. Beginnt mit einer Einleitung: Wie nutzt ihr euer Handy? Danach kommt eure <b>Rangliste der fünf Lieblingsapps</b> – bei jeder App steht ihr Name und, wofür man sie nutzt.</p><p>Die <b>drei wichtigsten Apps</b> stellt ihr danach in eigenen Abschnitten genauer vor: Was kann die App? Was kostet sie? Gibt es Werbung? Was gefällt euch, was nicht? Zum Schluss sammelt ihr, <b>worauf ihr bei einer App achtet</b>.</p><p>Ordner: <b>Lieblingsapps</b> mit Unterordner <b>Recherche</b>. Im Ordner Dokumente liegt irgendwo der <b>App-Check</b> aus der Projektwoche – er hilft euch beim Schreiben. Von der <b>notizen_apps.docx</b> hier im Posteingang legt ihr eine Kopie mit dem Namen <b>App_Ideen.docx</b> in euren Recherche-Ordner – das Original bleibt im Posteingang. Die alte Datei <b>gewinnspiel_alt.docx</b> wird gelöscht. Am Ende liegt eine Sicherungskopie im Archiv der Redaktion.</p><p>Viel Erfolg!<br>eure Chefredaktion</p>`;
  const APPCHECK_HTML = `<p><b><span style="font-size: 14pt;">${APPCHECK_MARKE}</span></b></p><p>Name und Hersteller · Wofür nutzt man die App? · Was kostet sie (kostenlos, Abo, In-App-Käufe)? · Gibt es Werbung? · Ab welchem Alter ist sie freigegeben? · Welche Daten will sie haben? · Was ist gut, was nervt?</p>`;
  const IDEEN_HTML = `<p><b>${IDEEN_MARKE}</b></p><p>Welche Apps benutze ich jeden Tag? Welche würde ich sofort wieder installieren? Welche habe ich gelöscht – und warum?</p>`;
  const kopfKandidat = (b) => !b.tabelle && b.woerter >= 1 && b.woerter <= 12 && b.saetze <= 1 && !/[.,;]$/.test(b.text);
  const kopfUnter = (b) => kopfKandidat(b) && b.fett && b.unterstrichen;
  const SK = {
    kopf: S1.kopf,
    listenpunkte: (a) => a.bloecke.filter((b) => b.liste === "ol"),
    einleitung: (a) => { const i = a.bloecke.findIndex((b) => b.liste); return i > 1 && a.bloecke.slice(1, i).some((b) => b.saetze >= 1 && b.woerter >= 8); },
    liste: (a) => SK.listenpunkte(a).length >= 5,
    listeFormat: (a) => SK.listenpunkte(a).filter((b) => b.kursivTeil && b.fettTeil).length >= 5,
    // Abschnitte: Zwischenüberschrift fett + unterstrichen, darunter Text
    // Abschnitte: Zwischenüberschrift fett + unterstrichen, darunter Inhalt (Text oder Liste, zusammen ≥ 8 Wörter)
    abschnitte: (a) => SK.abschnittListe(a).filter((x) => x.woerter >= 8).length >= 3,
    abschnittListe: (a) => {
      const out = [];
      a.bloecke.slice(1).forEach((b) => {
        if (kopfUnter(b)) { out.push({ kopf: b.text, woerter: 0 }); return; }
        if (out.length && !b.tabelle) out[out.length - 1].woerter += b.woerter;
      });
      return out;
    },
    aufzaehlung: (a) => a.bloecke.filter((b) => b.liste === "ul").length >= 4,
    laenge: (a) => a.zeilen >= MIN_ZEILENK,
  };
  const appCheckDateien = (fsState) => mitInhalt(fsState, APPCHECK_MARKE);
  const ideenDateien = (fsState) => mitInhalt(fsState, IDEEN_MARKE);
  const imOrdner = (fsState, n, ordner) => KL.gleicherPfad(KL.fs.pfadVon(fsState, n.eltern), ordner);

  KL.KLAUSUR_DEF = {
    nr: 1, klausur: true, thema: "Meine Lieblingsapps", textsorte: "Klausur", ordner: "Lieblingsapps", datei: "Lieblingsapps.docx", minuten: 90,
    endfassung: ENDK, endDatei: "Lieblingsapps_Endfassung.docx",
    aufbau: (a) => SK.kopf(a) && SK.liste(a) && SK.abschnitte(a) && SK.aufzaehlung(a),
    // Teil 3: Endfassung mit den Ideen der KI (Prüfung über KL.endfassung, siehe auswertung.js)
    ueberEinleitung: "Überarbeite deinen Artikel mit den Ideen der KI. Öffne dein Original, speichere es unter neuem Namen als Endfassung und arbeite dann darin. Du entscheidest: übernehmen, anders formulieren oder weglassen. Die KI-Fassung siehst du unten – abtippen statt einfügen.",
    ueberAufgaben: [
      { teil: "Teil 3 · Deine Endfassung" },
      { id: "end_datei", text: "Gespeichert als <b>Lieblingsapps_Endfassung.docx</b> im Ordner <b>Lieblingsapps</b>.",
        pruef: (P) => pfadOk(P.fs, ENDK, "datei") },
      { id: "end_original", text: "Dein Original <b>Lieblingsapps.docx</b> bleibt unverändert.",
        pruef: (P) => { const e = KL.endfassung(P.ki, P.fs, KL.KLAUSUR_DEF); return !!e && e.originalUnveraendert; } },
      { id: "end_ki", text: "Vorschläge der KI eingearbeitet (mindestens 3 Wörter aus der KI-Fassung).",
        pruef: (P) => { const e = KL.endfassung(P.ki, P.fs, KL.KLAUSUR_DEF); return !!e && e.ok && e.uebernommen >= 3; } },
      { id: "end_eigen", text: "Auch <b>eigene Änderungen</b> gemacht (mindestens 3 eigene neue Wörter) – keine Abschrift der KI.",
        pruef: (P) => { const e = KL.endfassung(P.ki, P.fs, KL.KLAUSUR_DEF); return !!e && e.ok && e.eigenstaendig; } },
      { id: "end_aufbau", text: "Aufbau wie in Teil 1: Hauptüberschrift, nummerierte Liste, drei Abschnitte, Aufzählung.",
        pruef: (P) => { const e = KL.endfassung(P.ki, P.fs, KL.KLAUSUR_DEF); return !!e && e.ok && e.aufbau; } },
      { id: "end_fehler", text: "Keine roten und blauen Stellen in der Endfassung.",
        pruef: (P) => { const e = KL.endfassung(P.ki, P.fs, KL.KLAUSUR_DEF); return !!e && e.ok && e.fehlerfrei; } },
    ],
    laenge: { ziel: ZIELK, zeilen: MIN_ZEILENK },
    einleitung: "Stelle deine Lieblingsapps vor: eine Rangliste deiner fünf Lieblingsapps, die drei wichtigsten genauer und worauf du bei Apps achtest. Den Auftrag der Chefredaktion findest du im Posteingang. Recherchieren ist erlaubt, schreiben musst du selbst. Danach holst du dir Vorschläge von einer KI und schreibst daraus deine Endfassung.",
    vorbereiten: (fsState) => {
      knoten(fsState, `${BASIS}/Redaktion`, "Posteingang", { ordner: true });
      knoten(fsState, POST, "Klausurauftrag.docx", { inhalt: AUFTRAGK, groesse: 18, datum: "10.12.2026 08:00" });
      knoten(fsState, POST, "notizen_apps.docx", { inhalt: IDEEN_HTML, groesse: 11, datum: "09.12.2026 15:20" });
      knoten(fsState, POST, "gewinnspiel_alt.docx", { inhalt: "<p>Gewinnspiel: Wer findet die meisten Fehler im Heft? Einsendeschluss 30.06.2025.</p>", groesse: 9, datum: "02.06.2025 10:00" });
      let pfad = "Dokumente";
      VERSTECKK.split("/").slice(1).forEach((teil) => { knoten(fsState, pfad, teil, { ordner: true, datum: "20.10.2026 09:00" }); pfad += "/" + teil; });
      if (!appCheckDateien(fsState).length) knoten(fsState, VERSTECKK, "App-Check.docx", { inhalt: APPCHECK_HTML, groesse: 24, datum: "20.10.2026 09:15" });
    },
    aufgaben: [
      { teil: "A · Dateien und Ordner" },
      { id: "auftrag", text: "Lies den <b>Klausurauftrag</b> im Posteingang der Redaktion.",
        pruef: (P) => P.ev.has(`oeffne:${POST}/Klausurauftrag.docx`) || P.ev.has(`word:geoeffnet:${POST}/Klausurauftrag.docx`) },
      { id: "ordner", text: "Ordnerstruktur im Ordner Schülerzeitung:",
        teile: [
          ["haupt", "Ordner <b>Lieblingsapps</b>", (P) => pfadOk(P.fs, `${BASIS}/Lieblingsapps`, "ordner")],
          ["unter", "Unterordner <b>Recherche</b> darin", (P) => pfadOk(P.fs, RECHERCHEK, "ordner")],
        ] },
      { id: "suchen", text: "Die Datei <b>App-Check.docx</b> liegt irgendwo im Ordner Dokumente. Finde sie mit der <b>Suche</b> und öffne sie aus den Suchergebnissen.",
        pruef: (P) => [...P.ev].some((e) => e.startsWith("suchoeffne:") && /\/App-Check\.docx$/i.test(e)) },
      { id: "kopieren", text: "Eine <b>Kopie</b> von App-Check.docx liegt im Ordner <b>Recherche</b>; das Original bleibt an seinem Platz.",
        pruef: (P) => appCheckDateien(P.fs).some((n) => imOrdner(P.fs, n, RECHERCHEK)) && !!KL.pfadFinden(P.fs, `${VERSTECKK}/App-Check.docx`) },
      { id: "verschieben", text: "<b>notizen_apps.docx</b> aus dem Posteingang:",
        teile: [
          ["kopie", "als <b>Kopie</b> im Ordner <b>Recherche</b> – das Original bleibt im Posteingang", (P) => ideenDateien(P.fs).some((n) => imOrdner(P.fs, n, RECHERCHEK)) && !!KL.pfadFinden(P.fs, `${POST}/notizen_apps.docx`)],
          ["name", "die Kopie heißt <b>App_Ideen.docx</b>", (P) => { const n = KL.pfadFinden(P.fs, `${RECHERCHEK}/App_Ideen.docx`); return !!n && !!n.inhalt && n.inhalt.includes(IDEEN_MARKE); }],
        ],
        hinweis: (P) => !KL.pfadFinden(P.fs, `${POST}/notizen_apps.docx`) && ideenDateien(P.fs).length ? "notizen_apps.docx fehlt im Posteingang – die Datei wurde verschoben statt kopiert." : null },
      { id: "loeschen", text: "<b>gewinnspiel_alt.docx</b> ist gelöscht (Papierkorb).",
        pruef: (P) => !KL.pfadFinden(P.fs, `${POST}/gewinnspiel_alt.docx`) && imPapierkorb(P.fs, "gewinnspiel_alt.docx") },
      { teil: "B · Dein Artikel" },
      { id: "kopf", text: "Hauptüberschrift: <b>fett</b>, <b>mindestens 16 pt</b>, <b>zentriert</b>.",
        pruef: (P) => texte(P, ZIELK).some(SK.kopf) },
      { id: "einleitung", text: "Eine <b>Einleitung</b> zwischen Hauptüberschrift und Rangliste.",
        pruef: (P) => texte(P, ZIELK).some(SK.einleitung) },
      { id: "liste", text: "Deine fünf Lieblingsapps als <b>nummerierte Liste</b> (ein Listenpunkt je App).",
        pruef: (P) => texte(P, ZIELK).some(SK.liste) },
      { id: "listeformat", text: "In jedem Listenpunkt ist der <b>Name der App fett</b> und die <i>Art der App kursiv</i> (z. B. Messenger, Spiel).",
        pruef: (P) => texte(P, ZIELK).some(SK.listeFormat),
        hinweis: (P) => {
          const a = texte(P, ZIELK).sort((x, y) => SK.listenpunkte(y).length - SK.listenpunkte(x).length)[0];
          if (!a) return null;
          const lp = SK.listenpunkte(a);
          const fehlt = lp.filter((b) => !(b.fettTeil && b.kursivTeil)).map((b) => `„${b.text.slice(0, 30)}“ (${[!b.fettTeil && "nichts fett", !b.kursivTeil && "nichts kursiv"].filter(Boolean).join(", ")})`);
          return lp.length < 5 ? `Nur ${lp.length} nummerierte Listenpunkte gefunden.` : fehlt.length ? `Listenpunkte ohne Formatierung: ${fehlt.join(" · ")}` : null;
        } },
      { id: "abschnitte", text: "Drei Abschnitte zu deinen drei wichtigsten Apps, jeweils mit Zwischenüberschrift (<b>fett</b> und <u>unterstrichen</u>) und Text darunter.",
        pruef: (P) => texte(P, ZIELK).some(SK.abschnitte),
        hinweis: (P) => {
          const a = texte(P, ZIELK)[0];
          if (!a) return null;
          const ab = SK.abschnittListe(a);
          const fast = a.bloecke.slice(1).filter((b) => kopfKandidat(b) && (b.fett || b.unterstrichen) && !(b.fett && b.unterstrichen)).map((b) => `„${b.text.slice(0, 30)}“ (${b.fett ? "nicht unterstrichen" : "nicht fett"})`);
          return `Erkannt: ${ab.filter((x) => x.woerter >= 8).length} von 3 Abschnitten${ab.length ? ` (${ab.map((x) => `„${x.kopf.slice(0, 25)}“ ${x.woerter} Wörter`).join(", ")})` : ""}.${fast.length ? ` Unvollständig formatiert: ${fast.join(" · ")}.` : ""}`;
        } },
      { id: "aufzaehlung", text: "Eine <b>Aufzählung mit Aufzählungszeichen</b> (mindestens 4 Punkte): Worauf achtest du bei einer App?",
        pruef: (P) => texte(P, ZIELK).some(SK.aufzaehlung) },
      { id: "laenge", text: `Der Artikel ist <b>mindestens ${MIN_ZEILENK} Zeilen</b> lang.`,
        pruef: (P) => texte(P, ZIELK).some(SK.laenge) },
      { id: "speichern", text: "Gespeichert als <b>Lieblingsapps.docx</b> im Ordner <b>Lieblingsapps</b>.",
        pruef: (P) => pfadOk(P.fs, ZIELK, "datei") },
      { id: "strgs", text: "Mindestens dreimal mit der Tastenkombination gespeichert.",
        pruef: (P) => (P.aw.strgS || 0) >= 3 },
      { teil: "C · Korrigieren und sichern" },
      { id: "korrektur", text: "Keine roten und blauen Stellen in der gespeicherten Datei.",
        pruef: (P) => {
          const z = KL.pfadFinden(P.fs, ZIELK);
          if (!z || !z.inhalt || !KL.pruefung.istBereit()) return false;
          const f = KL.pruefung.fehler(z.inhalt);
          return !!f && f.rs.length === 0 && f.gr.length === 0 && KL.textAnalyse(z.inhalt).woerter >= 40;
        } },
      { id: "fertig", text: "Die <b>gespeicherte</b> Datei ist vollständig (alle Punkte aus Teil B).",
        pruef: (P) => { const a = gespeichert(P, ZIELK); return !!a && SK.kopf(a) && SK.einleitung(a) && SK.liste(a) && SK.listeFormat(a) && SK.abschnitte(a) && SK.aufzaehlung(a) && SK.laenge(a); } },
      { id: "archiv", text: "Eine <b>Sicherungskopie</b> der fertigen Datei liegt im Ordner <b>Redaktion › Archiv</b>.",
        pruef: (P) => { const k = KL.pfadFinden(P.fs, `${ARCHIV}/Lieblingsapps.docx`); return !!k && !!k.inhalt && pfadOk(P.fs, ZIELK, "datei"); } },
      { id: "zu", text: "Alle Fenster geschlossen.",
        pruef: (P) => P.offen === 0 && pfadOk(P.fs, ZIELK, "datei") },
    ],
  };

  KL.aufgabenListe = (def) => def.aufgaben.filter((a) => a.id);

  // Ereignisse aus dem Explorer in prüfbare Kennungen übersetzen
  KL.ereignisKennungen = function (op, x) {
    const out = [];
    if (op === "navigiere" && x.pfad) out.push(`navigiere:${x.pfad}`);
    if (op === "oeffne" && x.pfad) out.push(`oeffne:${x.pfad}`);
    if (op === "oeffne" && x.pfad && x.perSuche) out.push(`suchoeffne:${x.pfad}`);
    if (op === "sortieren" && x.key) { out.push(`sortiert:${x.key}`); out.push(`sortiert:${x.key}:${x.dir < 0 ? "ab" : "auf"}`); }
    if (op === "auswahl") {
      const ordner = (x.ordner || "").split("/").pop();
      if (x.art === "klick") out.push(`auswahl:klick:${ordner}`);
      if (x.art === "strg" && x.anzahl >= 2) out.push(`auswahl:strg2:${ordner}`);
      if (x.art === "umschalt" && x.anzahl >= 3) out.push(`auswahl:umschalt3:${ordner}`);
      if (x.art === "alle") out.push(`auswahl:alle:${ordner}`);
      if (x.art === "leer") out.push(`auswahl:leer:${x.ordnerAktuell || ordner}`);
    }
    return out;
  };
})();
