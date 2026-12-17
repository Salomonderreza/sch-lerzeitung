/* =====================================================================
   KLAUSUR-MODUS (nur klausur.html)
   Dieselbe Windows- und Word-Umgebung wie die Module, aber:
   90 Minuten Countdown, Start mit Lehrkraft-Code, Häkchen ohne Hinweise,
   kein erzwungenes Nachmachen, KI-Teil mit Prompt, Note
   60 % Aufgaben + 25 % Arbeitsweise + 15 % KI-Nutzung.
   Eigener Speicher: Klausur-Profile mischen sich nicht mit den Modulen.
   ===================================================================== */
window.KL = window.KL || {};
KL.KLAUSUR = {
  minuten: 90,
  anteilAufgaben: 60,
  anteilAW: 25,
  anteilKI: 15,
};
KL.CONFIG.SPEICHER_SCHLUESSEL = KL.CONFIG.SPEICHER_SCHLUESSEL + "-klausur";
KL.CONFIG.BONUS_PROZENT = 0;
KL.SITZUNGEN = [KL.KLAUSUR_DEF];
