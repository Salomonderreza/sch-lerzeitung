/* =====================================================================
   KLAUSUR-MODUS (nur klausur.html)
   Dieselbe Windows- und Word-Umgebung wie die Module, aber:
   ohne Zeitbegrenzung (Zeit wird protokolliert), Start mit Lehrkraft-Code, Häkchen ohne Hinweise,
   kein erzwungenes Nachmachen, KI-Teil mit Prompt, Note
   55 % Aufgaben + 25 % Arbeitsweise + 20 % KI-Nutzung.
   Eigener Speicher: Klausur-Profile mischen sich nicht mit den Modulen.
   ===================================================================== */
window.KL = window.KL || {};
KL.KLAUSUR = {
  minuten: 0, // 0 = keine Zeitbegrenzung (Bearbeitungszeit wird nur protokolliert); z. B. 90 = Countdown mit automatischer Abgabe
  empfohlen: 90, // Richtwert für die SuS
  anteilAufgaben: 55,
  anteilAW: 25,
  anteilKI: 20,
};
KL.CONFIG.SPEICHER_SCHLUESSEL = KL.CONFIG.SPEICHER_SCHLUESSEL + "-klausur";
KL.CONFIG.BONUS_PROZENT = 0;
KL.SITZUNGEN = [KL.KLAUSUR_DEF];
