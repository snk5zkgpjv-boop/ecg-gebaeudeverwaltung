# ECG – schrittweise Aufteilung des zentralen JSONB-Dokuments

Stand: 16.11.2026. Produktiver Schattenschnappschuss verifiziert, aber **kein** produktiver Datenmodellwechsel.

## Nachgewiesener Stand vom 16.11.2026

- Ein manueller Neon-Snapshot wurde vor den ausschließlich additiven Änderungen erstellt. Er hat eine begrenzte Aufbewahrung und ersetzt keinen externen, vollständig getesteten Backup-/Restore-Prozess.
- Die zusätzlichen Tabellen und der SQL-Schnappschuss wurden transaktional in der produktiven Datenbank angelegt; sämtliche vier JSONB-Fachbereiche wurden nach dem Kopieren im SQL-Inhaltsvergleich unverändert wiederhergestellt.
- Die Quelle und der Schattenbestand entsprachen zum Prüfzeitpunkt derselben Revision. Die ursprünglichen JSONB-Felder wurden weder gelöscht noch geändert.
- **Jede nachfolgende Änderung in der laufenden WebApp kann den Schattenbestand veralten lassen.** Vor einer Umschaltung ist die Kopie daher erneut synchron und mit Schreibstopp zu erstellen; das vorhandene Snapshotskript verweigert absichtlich das Überschreiben nichtleerer Tabellen.
- API-Reads/Writes und Berechtigungen verwenden vorläufig unverändert die zentrale JSONB-Quelle. Das separate Nachladen von Mängelfotos ist ein eigenständiger HTTP-Performance-Schritt; kein abgeschlossener Datenbank-Cutover.

## Ausgangszustand

Die produktive `app_state`-Zeile enthält ein umfangreiches JSONB-Dokument. Eine rein lesende Bestandsaufnahme zeigte zuletzt 11 Mängelmeldungen, 36 Räume, 56 Zeiteinträge und 8 Küchenfotos. Die große Datenmenge stammt überwiegend von den in Mängelmeldungen eingebetteten Fotos; reine Datensatzanzahl ist nicht das Hauptproblem. Es wurden keine Inhalte veröffentlicht.

## Neue Zieltabellen

| Tabelle | Zweck |
| --- | --- |
| `ecg_issue_records` | Mängelmetadaten und übrige JSON-Felder ohne große Foto-Strings |
| `ecg_issue_photos` | Foto-Payload je Mangel, separat geschützt |
| `ecg_room_records` | Raum-/Aufgabenobjekte in stabiler Reihenfolge |
| `ecg_time_records` | Zeiteinträge mit Eigentümer und Zeitindizes |
| `ecg_kitchen_photos` | Küchenbilder als eigene Datensätze |
| `ecg_split_migration_checks` | Schnappschussrevision und Prüfzähler |

Die Tabellen verwenden bewusst zunächst einzelne JSONB-Payloads je Fachdatensatz, um vorhandene Objekte ohne den Verlust unmodellierter Felder zu sichern. Die relationale Aufteilung und Indizierung schafft eine spätere Grundlage für unabhängige Abfragen und Sperren.

## Phase A: Nicht-destruktive Kopie

1. **Voraussetzung:** Backup und isolierter Restore vollständig erfolgreich, Datenbankziel bestätigt, Schreibzugriffe während der Aufnahme kontrolliert.
2. `scripts/schema.sql` erstellt die zusätzlichen Tabellen.
3. `scripts/split-state-snapshot.sql` kopiert die vier Fachbereiche aus `app_state` innerhalb einer Transaktion, ohne das Original zu ändern. Eine wiederholte Kopie in nichtleere Tabellen wird verweigert.
4. Die SQL-Prüfung rekonstruiert alle kopierten JSON-Daten samt Fotos und vergleicht sie mit der Quelle. Bei Abweichung wird die Transaktion abgebrochen.
5. `tests/split-state-snapshot.mjs` führt den Ablauf mit ausschließlich fiktiven Daten in einer isolierten PGlite-Datenbank durch.

**Wichtig:** Die Kopie bleibt ein historischer Schnappschuss. Solange die bisherige WebApp weiterschreibt, werden Änderungen nur im bisherigen JSONB-Dokument vorgenommen. Die neuen Tabellen dürfen ohne nachfolgende Synchronisierung noch nicht als Quelle der Wahrheit genutzt werden.

## Phase B: Kompatibilitätsbetrieb (separater PR)

- Lesepfade für Mängel/Räume/Zeiten auf die separaten Tabellen umstellen, aber weiterhin dieselben Antworten und Rollenfilter liefern.
- Fotos über geschützte Einzelendpunkte laden statt in der allgemeinen Mängelliste; neue Zugriffe unbedingt serverseitig an vorhandene Rechte binden.
- Schreibpfade für `PATCH`, `PUT`, Mängel-Löschen/-Anlegen und Zeitänderungen vollständig inventarisieren und **atomar** auf die neuen Tabellen umstellen. Stale-Browser-Schutz, Aufgabenerledigungen, QR-Räume, Synchronisierung und private Zeitbuchungen müssen erhalten bleiben.
- Bis zum vollständigen Nachweis beide Quellen konsistent halten; hierzu dedizierte Übergangsstrategie und Idempotenztests.

## Phase C: Cutover (eigene Freigabe)

- Letzte Änderungen gegen die alte JSONB-Quelle stoppen, Delta-Synchronisierung durchführen, Zeilen-/Inhaltsprüfsummen und Benutzerrechte kontrollieren.
- Erst danach die großen JSONB-Felder aus `app_state` entfernen und den Lese-/Schreibbetrieb auf die Fachdatentabellen umstellen.
- Eine Wiederherstellung der alten Daten bleibt ausdrücklich möglich; der Wechsel darf nicht automatisch alte Datensätze löschen.
- Abschluss: realer Browser-/iPhone-Fachtest, Last-/Latenzmessung, Backup/Restore einschließlich Fachdatentabellen und aktualisierte Betreiber-Dokumentation.

## Grenzen

Die Phase A allein beseitigt den Leistungsengpass noch **nicht**. Der grundlegende Konflikt zwischen zwei verschiedenen Fachbereichsänderungen endet erst mit getrennten atomaren Speicheroperationen. Keine der hier vorbereiteten SQL-Dateien wird automatisch beim Vercel-Deployment auf der Produktionsdatenbank ausgeführt. Keine echten Gemeindedaten im Repository speichern.

## Verbindlicher Betriebsablauf für die separate Fotomigration (Entwurf 14.12.2026)

Die obige Schattenkopie ist historisch. Sie ist weder Quelle noch Ziel dieser Umstellung.
Keine Schatten-Skripte ausführen. Die folgenden Schritte bedürfen einer eigenen Betriebsfreigabe.

1. Verantwortliche für Schreibstopp, Prüfung und Rückweg benennen. Richtige Instanz und Schema,
   DDL-Recht für die Bereitstellung, SELECT/UPDATE auf app_state, SELECT/INSERT/UPDATE/DELETE
   auf beiden Medientabellen sowie LOCK- und PL/pgSQL-Rechte prüfen. Freien Speicher für
   Kopie, Transaktion und Rückweg prüfen. Auf einer isolierten synthetischen Instanz proben.
2. Nur die beiden CREATE TABLE für ecg_issue_media und ecg_kitchen_media aus scripts/schema.sql
   vor dem Code bereitstellen. Typen, Primärschlüssel und Zugriffsrechte prüfen. Kein pauschales
   Bootstrap auf einer bestehenden Datenbank. Beide Tabellen gemeinsam mit app_state in
   konsistente, verschlüsselte Backups und Restore-Tests aufnehmen, auch wenn sie noch leer sind.
3. Kompatible Version ausliefern. Authentifizierte Einzelabrufe beider Bildarten und Rollen prüfen.
   Alte Serverinstanzen einschließlich alternativer Deployment-URLs vom Schreibverkehr trennen.
   Bereits ab diesem Zeitpunkt können neue Bilder ausschließlich in den Tabellen stehen.
   Alte Clients ohne Änderungsprotokoll erhalten weiterhin 428. Kein öffentliches Küchen-Uploadrecht.
4. Vollständiges wiederherstellbares Backup prüfen, zusätzlich Neon-Snapshot anlegen, sofern
   Tarif und Umgebung dies erlauben. Aufbewahrungsfrist und Wiederanlauf testen. Ein Snapshot
   ersetzt keinen logisch konsistenten Rückweg mit zwischenzeitlichen Änderungen.
5. Schreibstopp für Browser, alte Versionen, Jobs, Importe und direkte DB-Schreiber durchsetzen.
   Laufende Operationen abschließen lassen, Schreibsperre tatsächlich prüfen und bis zur Abnahme
   aufrechterhalten. Ohne diese Voraussetzungen abbrechen. Revision, pg_column_size(data),
   Zahl der Referenzen und MD5 je Schlüssel geschützt für den Vergleich erfassen. Keine Bilder,
   IDs oder Einzelhashes in öffentliche Protokolle übernehmen.
6. In eigener Sitzung mit geprüfter Zielverbindung ausführen:
   `psql -X -v ON_ERROR_STOP=1 -f scripts/move-photos-out.sql`.
   Tabellenlocks sichern die Transaktion zusätzlich. Die Quelle umfasst issues, ältere private
   deletedIssues unter gesperrtem Präfix deleted: und kitchenPhotos. Bestehende gleiche Kopien
   sind erlaubt. Reine Marker erfordern eine vorhandene Zeile. Doppelte IDs, fehlende Bilder,
   unreferenzierte Zeilen oder abweichende MD5 führen zum Abbruch. Bei Fehler, Timeout oder
   fehlendem COMMIT Sitzung zurückrollen bzw. schließen, Status erneut prüfen und Stopp halten.
7. Nur bei Exit 0 und bestätigtem COMMIT fortsetzen. NOTICE-Zahlen mit Inventar und
   SELECT count(*) beider Tabellen vergleichen. MD5(image_data_url) je issue_id und
   MD5(jpeg_base64) je photo_key mit den Vorwerten abgleichen. JSON-Pfade auf reine
   hasPhoto- bzw. true-Marker prüfen. Größe und Revision erneut erfassen. Unveränderte
   Wiederholung erhöht die Revision nicht. Andere Bildfelder außerhalb dieser Domänen
   werden nicht verändert.
8. Vor Freigabe mit freigegebenen Testkonten Abrufe für Verwaltung und Koordination, Ablehnung
   für Mitglieder und Mängelfoto-Einschränkungen der Finanzrolle prüfen. Keine archivierten
   Bilder ausliefern. Schreibtests ausschließlich in isolierter Umgebung.
9. Erst nach fachlicher Abnahme und kontrolliertem Neuladen alter Tabs Schreibstopp aufheben.
10. Fehlerraten, 404/409, Laufzeit, Speicher und Backup-Vollständigkeit beobachten.
    Restore in isolierter Umgebung mit synthetischen Daten einschließlich Zuordnungen,
    Hashes, Revisionen, Rollen und Verwerfen alter Sitzungs- und Reset-Tokens prüfen.
11. Rückweg auch bei Abbruch nach Schritt 3: zuerst erneut alle Schreiber stoppen, aktuellsten
    Stand sichern, Inventar wiederholen. Unter denselben Voraussetzungen
    `psql -X -v ON_ERROR_STOP=1 -f scripts/move-photos-back.sql` ausführen. Dieses Skript
    verarbeitet nur aktuelle Referenzen und aktuelle Bildinhalte, erhält sonstige Felder,
    akzeptiert übereinstimmende Teilbestände und löscht Medien erst nach vollständiger Prüfung
    des zurückgeschriebenen JSON. Beide Richtungen erhöhen bei JSON-Änderung revision um eins
    und setzen updated_at auf now(). created_at der Medien entfällt bei Rückführung.
    Nach COMMIT Hashes und Anzahl im JSON prüfen, leere Medientabellen bestätigen, Kompatibilität
    der alten Version mit allen zwischenzeitlichen Änderungen prüfen. Erst dann alte Version
    aktivieren, neue Schreiber deaktiviert lassen, Clients neu laden und nach Rollenprüfung
    freigeben. Bei Fehler Schreibstopp halten. Keinen alten Snapshot über neuere Daten spielen.

Die vorhandene Oberfläche unterstützt keine separate Löschung eines Mängelfotos. Ein
leeres Foto beim Bearbeiten behält das bisherige Bild. Explizites Löschen des Mangels
entfernt die Medienzeile und archiviert nur Metadaten. Küchenbilder werden bisher extern
bereitgestellt. Für künftige interne Importe ist writeKitchenPhoto mit erwarteter Revision
vorgesehen. Direkte JSON-Importe müssen während der Umstellung gesperrt bleiben.
