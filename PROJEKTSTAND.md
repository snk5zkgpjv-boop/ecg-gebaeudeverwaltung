# Projektstand – ECG Gebäudeverwaltungs-App

Stand: 19.12.2026. Letzter Produktivstand unverändert vom 14.12.2026. PDF-Korrektur implementiert und nach erfolgreicher iPhone-Abnahme zur Produktivveröffentlichung freigegeben; Veröffentlichung noch zu verifizieren.

## Echte PDF-Dateien für Veranstaltungsvereinbarungen – 19.12.2026

Implementiert im separaten lokalen Fix-Branch auf Basis des produktiven Quellstands vom 14.12.2026. Kalender-Nutzungsvereinbarung und Raumbuchungen verwenden dieselbe clientseitige PDF-Erstellung aus der bereits berechtigten und versionierten gespeicherten Vereinbarung. Das gemeinsame Inhaltsmodul liefert die identischen Vereinbarungsbedingungen, Reinigungsaufgaben und Bildreferenzen; nur Hochzeiten enthalten ein Kautionsblatt. DIN A4, Briefkopf, Seitenzahlen, Unterschriftslinien und Folgeseiten. Kein neues API, keine Änderungen an Rollen, Datenbank oder gespeicherten Fassungen. Die PDF entsteht im Speicher des Browsers, wird als Datei angeboten und beim Schließen freigegeben. Keine weiteren personenbezogenen Daten an externe Dienste. Nicht unterstützte Schriftzeichen oder nicht geladene Bilder führen zu einem sichtbaren PDF-Fehler statt einer unvollständigen Datei.

PDF speichern, PDF im nativen Viewer öffnen/drucken und Datei teilen (sofern Web Share für Dateien verfügbar). Der Dialog schließt ohne eingebetteten PDF-/HTML-Frame. Zurück erhält den Entwurf; asynchrone Antworten öffnen geschlossene Vorschauen nicht erneut. Die Systemdruckfunktion des jeweiligen PDF-Viewers bleibt erforderlich; kein JavaScript-Druckaufruf im iFrame. Test-PDFs sind ausdrücklich markiert.

Prüfstand: 59/59 Node-Testdateien bestanden; reale PDF-Bytes, A4, vollständige Texte/Checklisten, private Feier mit Bildreferenzen und Hochzeit mit Kautionsblatt geprüft. Chromium bei 390 und 1280 px: Kalender- und Buchungsdialog, Datei herunterladen, vorbereitete Teilfunktion mit Test-Share-API, Rückkehr und Schließen, erneut öffnen. Die iPhone-Kennung und Touch-Einstellungen simulieren nur den Browser; kein echtes iOS. Versuch, die native PDF-Viewer-Oberfläche in Headless-Chromium zu prüfen, konnte nicht als bestanden gewertet werden. Der Gesamtlauf stoppt an einem älteren Kalender-Test (verdeckter Testtermin), der auch mit unverändertem Produktivbasisstand fehlschlägt. Separater statischer Test-Preview mit ausschließlich fiktiven Daten bereitgestellt; keine Produktionsmigration, kein Merge und kein produktives Deployment. Der Nutzer hat am 19.12.2026 auf einem echten iPhone alle Funktionen (PDF speichern, drucken, teilen, zurück und schließen) im getrennten Test-Preview erfolgreich geprüft und die Produktivveröffentlichung ausdrücklich freigegeben. Der ältere Kalender-Browsertest bleibt eine bekannte, reproduzierte Altlast. Vor dem GitHub-Abgleich wurde der lokale Basisstand mit allen 214 Quelldateien des vorherigen Vercel-Produktivdeployments per SHA-1 verglichen: alle stimmen überein. Synchronisierung des bereits veröffentlichten Basisstands und PDF-Fix in getrennten Commits erfolgt; kein neuer Datenbankeingriff.

## Testkalender – 14.12.2026

Im separaten Testbetrieb gibt es eine gefilterte Momentaufnahme des Gemeindekalenders für den Zeitraum 13.12.2026 bis 10.01.2027. Nur allgemeine Veranstaltungsbezeichnungen und Zeitgrenzen. Kein laufender Google-Zugriff. Keine Übernahme von Kontakten, Beschreibungen, Orten, externen Kennungen oder privaten Feiern. Keine Änderung der produktiven App. Die Momentaufnahme liegt getrennt von den Musterdaten in training_program der Testdatenbank. Nur über den angemeldeten Kalenderabruf mit vorhandener Kalenderberechtigung und community=1 lesbar. Fehlende Quelle führt zu HTTP 503. Nie automatisch auf Musterdaten umschalten.

Kalender und Wochenplan bieten getrennte Ansichten. PDF mit Testkennzeichnung. Änderungen im Wochenplan betreffen nur die Ausgabe. Erstellung mit python3 -B scripts/training/build.py in ein neues Verzeichnis. Browserprüfung des Kalenderwechsels und des heutigen Wochentags mit scripts/training/calendar-check.mjs bestanden. Veröffentlichter Testbetrieb geprüft. Ohne Sitzung HTTP 401, mit Sitzung elf gefilterte Einträge und PDF erfolgreich abgerufen. Nächster Schritt ist die Entscheidung über einen dauerhaft aktualisierten, gefilterten Lesezugang.

## Zeiterfassung auf einen Blick – 14.12.2026

Produktiv veröffentlicht. Alle 58 Testdateien bestanden, Live-Einstieg und drei Ressourcen bytegleich geprüft. GitHub-Hauptstand weiterhin abweichend. Persönlicher Wochenfortschritt mit Restzeit oder Mehrarbeit, Tages- und Monatssumme sowie Mehrarbeit früherer Wochen direkt beim Öffnen. Abgeschlossene eigene Buchungen in Europe/Berlin, übergreifende Zeiträume anteilig, freiwillige Dienste separat. Anzeige in vollen Minuten, genaue Dauer im Bericht. Frühere Mehrarbeit bleibt vor Abzug von Ausgleich. Kein Eingriff in Buchungen, Rechte oder Datenbankschema.

Timer, Nachtrag, Spracheingabe und Wochenberichte direkt erreichbar. Raum und Tätigkeit vor Timerstart aufklappen. Einzelbuchungen und Freigabe im Bericht aufklappbar. Chromium bei 390 und 1280 Pixeln mit synthetischen Daten geprüft, einschließlich Bericht öffnen und schließen, Timerstart, Summen, freiwilligen Diensten sowie Ausschluss fremder Zeiten. Monatswechsel und bestehende Zeittests bestanden.

## Persönliche Mehrarbeit – 14.12.2026

Die Zeiterfassung vergleicht eigene abgeschlossene Arbeitszeiten mit dem Minijob-Modell von zehn Stunden pro Berliner Kalenderwoche. Anzeige für alle mit persönlicher Zeiterfassung, keine Änderung von Vertragsdaten. Die laufende Woche erscheint separat. Summe der positiven Differenzen ab der ersten vollständigen Woche 2026 (05.01.). Keine Anrechnung freiwilliger Dienste oder freigegebener Fremdzeiten. Kürzere Wochen, frühere Entnahmen und Abwesenheiten werden nicht verrechnet. Die Summe ist kein freigegebener Saldo.

Bestehende Sitzung und Zeitdaten aus GET /api/state, Auswertung und Planungsrechner ausschließlich im Browser. Keine Änderung von Freigaben, Zeitbuchungen oder Datenbankstruktur. Kein Excel- oder Nextcloud-Abgleich. Vor verbindlicher Kontoführung Geltungsbeginn und Anfangsbestände je Person sowie Entnahmen und Abwesenheiten klären.

Produktiv veröffentlicht. 58 von 58 Testdateien bestanden. Live-Modul bytegleich, Einstieg mit neuer Version und Anmeldeschutz geprüft. Zeitberechnung, Trennung der Profile und der Wochen sowie Rechner bei 390 und 1280 Pixeln geprüft. Vergleich der Auswertung mit einer unabhängigen schreibgeschützten Datenbankabfrage erfolgreich. GitHub-Hauptstand weiterhin abweichend.

## Stundenkonto – frühere Testversion vom 14.12.2026

Nur im getrennten Testbetrieb veröffentlicht. Lokale Berechnung aus eigenen abgeschlossenen Testbuchungen je Berliner Kalenderwoche, ohne freiwillige Dienste. Testwert 10 Wochenstunden. Positive Abweichungen abgeschlossener Wochen werden summiert. Keine automatische Verrechnung kürzerer Wochen. Die Vorschau für Freizeitausgleich speichert keine Entnahme und ändert keine Buchungen. Kein Zugriff auf produktive Zeitdaten. Kein Excel- oder Nextcloud-Abgleich.

Bestehende Zeittests und Chromium-Prüfung bei 390 und 1280 Pixeln bestanden. Geprüft wurden persönliche Zuordnung, freiwillige Dienste, verfügbare Minuten und Überziehung. Ausgeliefertes Modul bytegleich geprüft. Vor Produktivbetrieb je Person Geltungsbeginn, Soll, Anfangsbestand, Abwesenheiten und Genehmigung klären. Entnahmen separat speichern. Für den Export Vorlage und Zugriffsrechte prüfen.

## Testzugang – 14.12.2026

Separater Testbetrieb aus dem aktuellen App-Stand mit eigener Herkunft, eigenem Vercel-Projekt und eigenem Neon-Projekt ohne Produktivkopie. Der Link in der Live-Anmeldung wechselt die Herkunft vor der Eingabe. Anmeldung und Änderungen laufen über die gewöhnliche Sitzung und die Testdatenbank. Keine Testrechte im Produktivsystem. Gemeinsames Testprofil mit Adminrechten, Änderungen für alle Teilnehmer sichtbar. Keine echten Daten eintragen. Anmeldedaten außerhalb des Repositorys verwalten.

Für Aktualisierungen scripts/training/build.py mit neuem Ausgabepfad außerhalb des Repositorys ausführen. Nur das Ergebnis im separaten Testprojekt bereitstellen, ausschließlich mit eigener DATABASE_URL. Niemals den Testbuild auf dem Produktivprojekt einsetzen. Die Testversion liest den Übungskalender aus der Testdatenbank und schreibt genehmigte Buchungen dorthin. Nur dort sind eigene Genehmigungen zulässig. Keine Google-, Mail-, Organisations- oder KI-Zugangsdaten. Externe Aktionen entsprechend simuliert oder nicht verfügbar.

Prüfung im veröffentlichten Testbetrieb mit erfolgreicher Anmeldung, gemeinsamer Buchung zweier Räume, Genehmigung und Kontrolle des Testkalenders. Prüftermin und Prüfsitzung entfernt. Einstieg im Browser bei 390 und 1280 Pixeln geprüft. Live-Build mit 58 von 58 Testdateien bestanden. Beide veröffentlichten Anmeldeseiten abgerufen und geprüft. Keine Vollprüfung aller Fachmodule.

## Mehrere Räume pro Buchung – 14.12.2026

Direkt aus lokalem Commit c02f861 auf Vercel produktiv bereitgestellt. Migration scripts/booking-rooms.sql produktiv ausgeführt, Bestand und gültige Ausschlussbedingung geprüft. Das Buchungsformular sendet roomIds an die bestehende sitzungsgeschützte Buchungsroute. Einzelanfragen über room bleiben kompatibel. Ein Zeitraum, eine Entscheidung und eine Nutzungsvereinbarung für die gesamte Auswahl. Die Datenbank sperrt Überschneidungen für jeden Raum gemeinsam. Konflikte beim Reservieren liefern HTTP 409. Bei unbestätigter Google-Antwort bleibt die Reservierung für die erneute Prüfung gesperrt.

Die App schreibt nach Freigabe über den bestehenden Google-Zugang einen Termin mit allen Raumnamen und privaten Raumkennungen. Beim Import ordnet die App bestätigte Buchungen über die exakte Google-Termin-ID zu und berücksichtigt alle Räume bei den Wochenkontrollen. Rollen unverändert. Verbindung eines aktiven Administrators gespeichert, BOOKING_GOOGLE_ENABLED ausschließlich in Produktion aktiviert.

58/58 Testdateien erfolgreich, Kalenderimport und Raumkontrollen nach Erweiterung erneut geprüft. Chromium bei 390 und 1280 Pixeln mit simuliertem Buchungsendpunkt bestanden. Migration zweimal auf synthetischen Altbestand angewandt, Überschneidung und angrenzenden Zeitraum geprüft. Vorschau und Produktion jeweils 58/58 Testdateien erfolgreich. Live-Adresse und vier ausgelieferte Dateien mit dem getesteten Stand abgeglichen. Buchungs- und OAuth-Endpunkt ohne Anmeldung HTTP 401. Keine realen Anfragen entschieden. Nächster Schritt ist die Kontrolle des ersten echten genehmigten Termins mit allen Räumen sowie des Google-OAuth-Veröffentlichungsstatus. GitHub-Hauptstand weiterhin abweichend, vor automatischem Deployment abgleichen.

Die folgenden Abschnitte dokumentieren frühere Zwischenstände.

## Google-Client-ID – 14.12.2026

Nach invalid_client wurde die Client-ID in der Produktionskonfiguration ohne URL-Präfix neu gesetzt. Vorheriger Wert nicht einsehbar. Unveränderte Anwendung neu bereitgestellt, 58/58 Testdateien bestanden. Live-Adresse und Anmeldeschutz geprüft. Die echte Google-Zustimmung ist noch offen. Keine Änderung an Clientschlüssel oder Schreibfreigabe.

## Veröffentlichung Raumbuchungen – 14.12.2026

Direkte Vercel-Bereitstellung aus lokalem Git-Stand f16db1a mit den Anwendungsdateien und Tests, ohne interne Übergabedokumente. Beide additiven SQL-Migrationen produktiv ausgeführt. Spalten und Ausschlussbedingung geprüft. Vorschau und Produktivbuild jeweils 58/58 Testdateien erfolgreich. Live-Portal, Buchungsseite und Module HTTP 200. Buchungs- und OAuth-Route ohne Anmeldung HTTP 401. Keine Echtbuchung. Die Browserprüfung bei 390 und 1280 Pixeln konnte mangels Chromium-Binärdatei nicht laufen.

Der GitHub-Hauptstand enthält diese Änderung noch nicht. Vor der nächsten automatischen Veröffentlichung unbedingt den freigegebenen Code abgleichen. Nächster Schritt ist die Verbindung durch den Administrator in der Live-App. Anschließend den Verbindungsstatus kontrollieren und den Schreibzugriff separat freigeben. Vorher sind Anfragen, Rückfragen und Ablehnungen möglich, keine Bestätigungen. Frühere Entwicklungsstände folgen.

## Google-Autorisierung für Raumbuchungen – 14.12.2026

Stand vor Bereitstellung. Datenbankerweiterungen sind ausschließlich additiv. Die bisherige iCal-Lesefunktion bleibt unverändert. Separate serverseitige Google-Verbindung nur für Buchungen. Die sensible Zielkalender-Variable BOOKING_GOOGLE_CALENDAR_ID und der AES-256-Schlüssel BOOKING_GOOGLE_KEY sind für die Produktionsumgebung vorbereitet. Nicht in Vorschauen übernehmen. Keine Zugangsdaten ins Repository schreiben.

Vor Inbetriebnahme im Google-Cloud-Projekt die Calendar API und einen OAuth-Webclient einrichten. Redirect ist exakt der in lib/booking-oauth.js festgelegte HTTPS-Ursprung mit /api/calendar-event?oauth=callback. BOOKING_GOOGLE_CLIENT_ID und BOOKING_GOOGLE_CLIENT_SECRET serverseitig setzen. Migrationen scripts/booking-migration.sql und scripts/booking-oauth.sql erst nach Freigabe und vor Aktivierung ausführen. Nach Anmeldung als Administrator über das Buchungsportal verbinden. Bei externem OAuth-Testmodus den begrenzten Gültigkeitszeitraum beachten.

POST start mit Sitzungs-, Herkunfts- und Profilprüfung, dann Google-Autorisierung mit PKCE und sitzungsgebundenem State. GET callback prüft den Kalenderzugriff ohne Termine zu schreiben. Der Scope calendar.events ist weiter als der Zielkalender. Die App begrenzt die Zieladresse serverseitig. Offline-Zugang verschlüsselt in eigener Tabelle, ohne Übertragung in den App-Zustand. Nur bei aktivem Adminprofil verwenden. POST disconnect entfernt das gespeicherte Token lokal. Für vollständigen Widerruf auch die Google-Freigabe entfernen. BOOKING_GOOGLE_ENABLED erst nach separater Prüfung aktivieren. Bei Fehler keine endgültige Bestätigung. Zum Abschalten die Schreibfreigabe deaktivieren und neu bereitstellen.

58 von 58 Testdateien erfolgreich. Synthetische Prüfung mit PostgreSQL und simuliertem Google-Dienst bestanden, einschließlich abgewiesenem Leserecht, ungültigem State, verschlüsselter Speicherung, Erneuerung und Trennung. Echte Google-Zustimmung und Ende-zu-Ende-Prüfung stehen aus.

## Raumbuchungen – private Feiern und Hochzeiten, 14.12.2026

Im getrennten Funktionstest veröffentlicht, kein Produktivwechsel. Private Einzelbuchungen erfassen Anlass und Personenanzahl in ecg_bookings.party, ohne Übergabe an Google. Nach Kalenderbestätigung entsteht für Genehmiger mit Kalenderrecht eine vorausgefüllte Eingabemaske. Preisprüfung und explizites Speichern schreiben die bestehende Nutzungsvereinbarung mit Terminbezug in eventUsageAgreements. Bei Hochzeiten gilt die bisherige Kaution. Keine Unterschrift oder Zahlung wird automatisch bestätigt. Bei iCal vor dem Speichern den importierten Termin zuordnen. Die neue Kalenderliste enthält nur bestätigte Buchungen im jeweiligen Sichtbereich. Testumgebung nutzt einen simulierten Kalender und eine eigene Datenbank.

57/57 Testdateien bestanden. Zusätzlich Feldwechsel, UG-Tarif, Druckskript und Auslieferung geprüft. Browserdruck und echter Kalenderabgleich bleiben offen. Vor Freigabe den kompletten Ablauf am Gerät prüfen, auch den Rückweg aus dem PDF. Das separate Druckskript bei Änderungen der Druckvorlage abgleichen.

## Raumbuchungen – erster Teststand

Unter Veranstaltungen führt der neue Eintrag zur Einzelraumanfrage. GET und POST /api/calendar-event?bookings=1 verwenden die vorhandene Sitzung, für Änderungen zusätzlich die Profil-ID. Eigentümer sehen ihre Anfragen, Administratoren und ausdrücklich mit approveBookings Berechtigte prüfen fremde Anfragen. Keine Selbstgenehmigung. PostgreSQL sperrt überschneidende Freigaben. Migration scripts/booking-migration.sql separat vor Aktivierung ausführen. Beim Rückbau Anwendung zurücksetzen und Buchungsdaten erhalten.

Die App prüft bei Genehmigung den Kalender per Dienstkonto und schreibt einen neutralen Termin mit stabiler ID. Unklare Raumzuordnung oder fehlende Bestätigung blockieren den Abschluss. Erneuter Versuch manuell, fehlgeschlagene Reservierungen bleiben gesperrt. Rückmeldung über die Statusanzeige. Kein Mailversand, keine Serien oder Mehrfachräume. Vor dem Einsatz sind Konfliktauflösung und Storno nach Freigabe, Schreibkonfiguration, isolierter Google-Test und Abnahme offen.

57/57 Testdateien erfolgreich einschließlich synthetischer SQL-Tests mit Sitzungen und simulierten Google-Antworten. Getrennter Testhost mit eigener Datenbank und simuliertem Kalender. Kein produktiver Datenbank- oder Kalenderzugriff im Test. Historie folgt.

## Persönliche Bereichsreihenfolge und Favoriten – 02.12.2026

Mit PR #88 am 02.12.2026 produktiv veröffentlicht: „Bereiche anordnen“ in „Meine Bereiche“. Die acht Hauptbereiche lassen sich am Griff per Pointer-Drag (Maus/Touch) oder mit beschrifteten Vor-/Zurück-Schaltflächen sortieren. Sterne markieren Favoriten; diese erscheinen zusätzlich oberhalb der vollständigen Bereichsliste. Alle Links behalten die vorhandene Berechtigungsfilterung. Unterbereiche bleiben in ihrer bisherigen Reihenfolge.

Speicherung: Browser → `GET/PATCH /api/state?portalPreferences=1` → vorhandene PostgreSQL-JSONB-Zeile, eigener Eintrag unter `portalPreferences` je authentifiziertem Profil. Es werden ausschließlich Bereichskennungen, Favoriten und eine Versionsnummer gespeichert. Besitzer ausschließlich aus der geprüften Sitzung; Kontoheader-Abgleich und Versionsprüfung gegen parallele Änderungen. Keine neue Tabelle, Migration oder API-Datei. Der allgemeine State-Export entfernt diese privaten Einstellungen; allgemeine State-Uploads dürfen sie nicht ändern. Die bisherige Reihenfolge bleibt bei Ladefehlern nutzbar; bei Schreibfehlern wird auf den bestätigten Stand zurückgestellt und der Fehler angezeigt. Geräteübergreifende Anzeige erfolgt beim erneuten Öffnen der Übersicht, kein Echtzeit-Push.

Prüfung: `npm test` vollständig erfolgreich (56/56 Testdateien), JavaScript-Syntaxprüfung und `git diff --check` erfolgreich. Neuer PostgreSQL-PGlite-Integrationstest mit echten Sitzungsfunktionen bestätigt Kontotrennung, Mitgliederzugriff, Konflikterkennung, Eingabeprüfung und Erhalt der Fachdaten. Browserregression für 390/1280 px in GitHub CI bestanden (Favoriten, Reihenfolge, Neuladen, Maus-Drag und Schreibfehler). Physischer iPhone-Touchtest offen. Veröffentlichung beider Änderungen nach erfolgreichen Prüfungen am 02.12.2026 ausdrücklich beauftragt. Noch keine produktiven Einstellungen oder Benutzerdaten verändert.


## Rückwege aus Dokumenten – 02.12.2026

Mit PR #88 produktiv veröffentlicht: Gemeinsame Dokumentvorschau innerhalb der App mit dauerhaft sichtbarem Zurück-Knopf. Nutzungsvereinbarungen (gespeichert und nach Speicherung), bisherige Vereinbarungen, Raum-/Abnahmechecklisten, Ausleihscheine, Küchenunterlagen, Wochenstunden, Raum-QR-Bilder und Ablaufplan-Vorschau nutzen diesen Rückweg. Der darunterliegende Dialog einschließlich ungespeicherter Eingaben bleibt bestehen. Geräte-PDFs werden weiterhin über den geschützten bestehenden Endpunkt geladen, im Speicher als Blob eingebettet und beim Schließen freigegeben; kein zusätzlicher Speicher oder öffentlicher Dokumentzugang. Ladefehler behalten den Rückweg. Geschlossene Ladeansichten einer Vereinbarung werden durch verspätete Antworten nicht wieder geöffnet.

Prüfungsumfang: Quellprüfung der Dokumentöffnungen und Bereichsnavigation; vorhandene Dialog-/Navigationsregressionen sowie neue Browserregression für 390/1280 px, bestehende Vereinbarung, Entwurfserhalt und PDF-Ladefehler. Lokaler Chromium-Start durch Laufzeitbeschränkung blockiert; der Browsernachweis wurde anschließend vollständig über GitHub CI erbracht. Keine Prüfung mit echten Gemeindedaten oder physischem iPhone. Native iOS-PDF-Darstellung, Teilen und Druckdialog bleiben praktisch zu bestätigen. Dateidownloads und externe Herstellerlinks bleiben eigenständige Browser-/Systemaktionen. Keine Änderungen an Rollen, Datenbankschema oder gespeicherten Vereinbarungen.

Tatsächlich geprüft am 02.12.2026: GitHub Actions Run 46876646263 für Commit 9cf9bb03 vollständig erfolgreich, 56/56 Logik-/API-Testdateien und 10/10 Browser-Testdateien. Dokumentrückweg, Entwurfserhalt, PDF-Erfolg und -Fehler, gespeicherte Vereinbarung und Speichern mit Vorschau bei 390/1280 px bestanden. Vercel-Vorschau READY; anschließend PR #88 zusammengeführt (131142f2). Produktionsdeployment READY und Auslieferung der neuen Skripte sowie nicht angemeldete API-Abweisung HTTP 401 bestätigt. Keine produktiven Testdaten geschrieben. Ein physischer iPhone-Test bleibt offen.


## Schema-Source-of-Truth und DDL-Entfernung – 17.11.2026

**PR #86: Entwicklungsbranch, kein Merge und keine produktive Schemaänderung.** Alle 18 Anwendungstabellen einschließlich sechs Split-State-Shadow-Tabellen sind in `scripts/schema.sql` zusammengeführt; die Spalte `ecg_auth_rate_limits.account_id` und ihr Index sind ergänzt. Die sechs früheren Domain-Schema-Dateien und `scripts/split-state-schema.sql` sind im Branch entfernt. Laufzeit-Handler (Anmeldung, Rücksetzung, Admin-Benutzer, Wartungsdokumente) rufen keine DDL-Erstellung mehr auf. Die Schema-Helfer selbst bleiben für isolierte Tests erhalten.

Der Bootstrap-, Restore-, Split-State- und SQL-PREPARE-Test wird ausschließlich aus `scripts/schema.sql` aufgebaut; der Restore-Vergleich erfasst die Tabelleliste automatisch. Für den realen Login wird im SQL-Protokoll ausdrücklich geprüft, dass keine CREATE/ALTER/DROP-Anweisung erfolgt. `docs/DATENSICHERUNG.md`, `docs/ARCHITEKTUR.md` und die read-only Preflight-Tabellenprüfung sind angepasst.

**Merge-Gate:** Die reine Produktions-Metadatenabfrage fand 18 benannte Anwendungstabellen und die Rate-Limit-Spalte `account_id` vor. Die vorgeschriebene ausdrücklich bestätigte Betreiberausgabe von `scripts/migration-preflight.sh` liegt noch nicht vor; PR daher nicht mergen. Vor Merge sind zudem vollständige GitHub-CI-, Browser- und Vercel-Prüfungen nötig. Der PR führt keinerlei produktive Datenbankänderung aus. Nach Merge muss eine leere Datenbank vor Start separat aus dem kanonischen Schema aufgebaut werden; fehlende Tabellen führen dann zu echten Anfragefehlern.

## Profilbezogene Authentifizierung ohne vollständigen app_state-Transfer – 17.11.2026

Die Endpunkte `api/calendar.js` und `api/auth/admin-user.js` benötigen im Authentifizierungspfad nur das autoritative Benutzerprofil beziehungsweise die Benutzerliste und rufen daher `requireUser(...,{profileOnly:true})` auf. `lib/time-voice-handler.js` verwendet für GET und die nicht-synchronisierenden Aktionen denselben schlanken Pfad. Ausschließlich `POST` mit `action: 'sync'` benötigt über die Authentifizierung weiterhin das vollständige `app_state`-Dokument. Die Zeiterfassungsaktion `save` liest zur revisionssicheren Änderung wie bisher den aktuellen vollständigen Zustand direkt in ihrer bestehenden SQL-Schleife; diese Speicherung wird nicht verändert. Die bestehenden Rollen-, Rechte- und Sitzungsprüfungen bleiben unverändert.

Neue synthetische PostgreSQL-PGlite-Integration `tests/auth-profile-only-handlers.mjs` führt die tatsächlichen Kalender-, Benutzerverwaltungs- und Sprachhandler mit der echten `requireUser`-Logik und einer SQL-Protokollierung aus. Für die profilbezogenen Aufrufe darf kein `SELECT data FROM app_state` vorkommen; Synchronisierung muss weiterhin den vollständigen Zustand lesen. Den tatsächlichen Status der gesamten CI und der Vercel-Vorschau erst nach vollständiger Prüfung als bestanden ausweisen. Kein Test auf produktiven Gemeindedaten.

## Räume, Kalender und Reinigung – Entwicklung 17.11.2026

**Feature-Branch (nicht produktiv):** `feature/room-calendar-cleaning-20261117`.
Im bestehenden Raumformular sind eine optionale Türschild-Raumnummer und alternative Google-Ortsbezeichnungen ergänzt. Der bestehende QR-Identifier bleibt unverändert; QR-Einzel- und Sammeldruck zeigen die Raumdaten mit an. Als Referenz liegen nun die Fotos des ECG-Türschilds Nr. 08 vor: bordeauxrote Raumnummer links oben, Gemeindename rechts, horizontale Trennlinie, mittiger Raumtitel. Die Folien-Druckvorlage setzt nun einen transparenten Hintergrund ohne Glas-/Metallsimulation ein, verwendet den zweizeiligen Gemeindeschriftzug sowie die bestehende offizielle ECG-Wortmarkendatei `/willkommen/ecg-wortmarke.png` unverändert (anstelle des zuvor verwendeten App-Symbols) und zeigt eine große schwach graue Hintergrund-Raumnummer. Die bordeauxrote Raumnummer steht oben links, daneben die bestehende ECG-Wortmarke, darunter die Trennlinie und der mittig gesetzte Raumname. Der QR-Code wird **unten links mit 15 mm Kantenlänge** gedruckt; unten rechts stehen **keine** zusätzlichen Etagen-, Technik- oder QR-ID-Texte. Es werden zwei Schilder pro A4-Reihe vorgesehen. Der tatsächliche Ausdruck auf Transparentfolie, die Farbwiedergabe, der Logo-Abgleich mit dem Originalschild und die Scanbarkeit sind noch nicht praktisch abgenommen.

Der Kalender-Synchronisationsendpunkt ermittelt anhand **exakter** normalisierter Ortsnamen und hinterlegter Aliasse eindeutige ECG-Raum-IDs. Mehrdeutige, unbekannte oder leere Angaben werden nicht geraten; abgesagte Termine erzeugen keine Raumzuordnung. Bei unbekannten Orten kann ein Benutzer mit Kalender- und Raumverwaltungsrecht einen Alias zuordnen, sofern er nicht bereits einem anderen Raum gehört. Die App bietet nach beendeter zugeordneter Raumnutzung eine zusammengefasste Kontrolle pro Raum und Kalenderwoche als Aufgabe an. Sie zeigt **geplante** Nutzung, keinen tatsächlichen Anwesenheitsnachweis. Kontrollen sind innerhalb eines Siebentage-Rückblickfensters sichtbar; eine dauerhafte historische Reinigungsliste ist noch nicht implementiert.

Für Termine über die App steht ein Raum-Dropdown und ein neuer, serverseitig geschützter POST-Endpunkt `/api/calendar-event` bereit. Schreibzugriffe sind **standardmäßig deaktiviert**, bis `GOOGLE_CALENDAR_WRITE_ENABLED=true`, eine zugängliche `GOOGLE_CALENDAR_ID` und ein entsprechend freigegebenes Google-Dienstkonto eingerichtet und überprüft sind. Der Endpunkt prüft auf bereits bekannte Raumbelegungen innerhalb des Zeitfensters, kann aber keine Reservierung bei parallel schreibenden Google-Nutzern atomar garantieren. Eine bloße freie Ortsangabe bleibt nicht bindend.

Technischer Test im Branch: `tests/room-calendar.mjs` deckt Alias-Auflösung, fehlende Angaben, Mehrdeutigkeiten und Absagen ab. **Früherer Prüfstatus 17.11.2026:** GitHub Actions `Quality checks` (Run #134) erfolgreich: alle 51 Logik-/API-Testdateien und die Browserregression sind bestanden. Vercel-Preview-Deployment `8cCpchxVU8zS3GdrfZyb2JNwzd4Y` meldet `READY`. Die frühere Playwright-Runner-Inkompatibilität wurde durch Festlegen von `ubuntu-24.04` in der CI behoben. Neu erstellte Google-Termine speichern `ecgRoomId` als private Google-Terminmetadaten; Orts-Aliasse bleiben Rückfallweg für direkt in Google angelegte Termine. Die spätere Revision mit korrigierter Logo-Datei und dem aktualisierten Drucktest ist erneut in der CI zu prüfen. Der letzte Vorabstand scheiterte an einem fehlerhaft maskierten Regex im Test `tests/room-sign-print.mjs`, nicht an einem nachgewiesenen Druckproblem. Der Testsatz wurde korrigiert. Eine tatsächliche exakte Reproduktion des eingesandten Schildfotos und die physische Druckabnahme sind damit noch nicht bewiesen. **Echte Google-Schreibberechtigung, Prüfung von Parallelbuchungen, physischer Ausdruck und Produktivdeployment sind weiterhin offen.** Kein produktiver Google-Termin oder Datenbestand wurde für diese Entwicklung verändert.

## Kalendertermine: ECG-Ersteller und Google-Identität – 17.11.2026

Im Raum-Kalender-Branch ergänzt: Beim Anlegen über `POST /api/calendar-event` stammen `ecgCreatedById`, `ecgCreatedByName` und `ecgCreatedAt` ausschließlich aus der serverseitig geprüften ECG-Sitzung und der Serverzeit. Ein im Request mitgesendeter fremder Erstellername wird ignoriert. Diese Daten werden wie `ecgRoomId` als private Google-Termin-Metadaten gespeichert (keine zusätzliche Datenbanktabelle). Der Google-API-Lesepfad überträgt zusätzlich die separat von Google gelieferten `creator`- und `organizer`-Angaben und zeigt die Herkunft getrennt im Kalenderbereich an. Ein persönliches Google-Konto pro ECG-Benutzer wird **nicht** stillschweigend verbunden; das Google-Dienstkonto bleibt der technische Schreiber. Bei iCal-Abrufen oder fehlenden Google-Feldern werden Erstellerdaten als nicht verfügbar kenntlich, keine Identität wird erschlossen. Bestehende Termine erhalten keinen rückwirkend erfundenen ECG-Ersteller. Die schreibenden Google-Kalenderfunktionen bleiben bis zur Betreiberfreigabe deaktiviert.

Test `tests/calendar-creator.mjs` ist ergänzt (serverseitiger Name, Spoofing-Schutz, Berechtigungsverweigerung, ausgeschalteter Schreibzugriff); die GitHub-Qualitätsprüfung für diese Änderung ist separat abzuwarten. Eine revisionssichere Historie aller späteren Terminänderungen ist hier nicht enthalten.

## Kennwort-Reset: ausschließlich konfigurierte öffentliche HTTPS-Adresse – 16.11.2026

Die Linkbildung im Mailhandler `api/auth/forgot-password.js` akzeptiert ausschließlich eine gültige HTTPS-`PUBLIC_APP_URL`; Rückgriff auf einen anfrageseitig gelieferten Host-Header ist entfernt. Bei fehlender oder ungültiger Konfiguration wird kein Mailversand ausgelöst, ein serverseitiger Konfigurationsfehler protokolliert und unabhängig von der Existenz der Adresse neutral geantwortet. `tests/forgot-password-public-url.mjs` prüft den echten Handler mit isolierter PostgreSQL-Testdatenbank und simuliertem Maildienst für gültige URL, fremden Host-Header, fehlende/ungültige Konfiguration und identische Antworten für bekannte/unbekannte Konten. **Merge-Gate:** Betreiberbestätigung, dass `PUBLIC_APP_URL` in Vercel Production gesetzt ist. Bei letzter Bestandsprüfung war diese Variable nicht vorhanden. Bis zur Bestätigung bleibt der PR ungemergt; die bisherige Produktivversion wird nicht geändert.

## CSP für die Unterseiten – 16.11.2026

`vercel.json` enthält für `/portal`, `/personal`, `/members`, `/finanzen`, `/wochenplan` und `/willkommen` eine strengere Content-Security-Policy mit `script-src 'self'`. Die allgemeine CSP bleibt für `index.html` und andere Pfade unverändert, weil die Hauptoberfläche noch Inline-Skripte nutzt. Die CSP-Regeln für Unterseiten und sonstige Pfade sind disjunkt; zusammen mit gemeinsamen Sicherheitsheadern wird pro Pfad genau ein CSP-Header ausgeliefert. Ein isolierter Playwright-Test öffnet acht Unterseiten mit synthetischer Anmeldung, prüft Header und Kernaktionen sowie CSP-Verletzungen. Vercel-Vorschau und vollständige Tests sind vor dem Merge nachzuweisen. Keine Anmelde-, Datenbank- oder Fachlogik geändert.

## Abmeldung: Sitzungsdatensatz sofort widerrufen – 16.11.2026

Der Logout-Endpunkt `api/auth/logout.js` löscht bei übermitteltem Sitzungscookie dessen SHA-256-Hash aus `ecg_app_sessions` und entfernt danach das Cookie im Browser. Ohne Cookie bleibt `POST /api/auth/logout` erfolgreich (`200`). Bei einem Datenbankfehler wird ein Widerruf nicht fälschlich bestätigt. Die bestehende GET-Sitzungsprüfung ist für einen integrierten Test mit isoliertem PostgreSQL-Adapter zusätzlich exportiert; ihr HTTP-Verhalten bleibt erhalten. `tests/logout-session-revocation.mjs` prüft mit synthetischen Daten den echten Sitzungs- und Logout-Code: gültige Sitzung, Abmeldung, danach HTTP 401 mit dem alten Cookie, zweite unabhängige Sitzung und Abmeldung ohne Cookie. Keine produktiven Sitzungen verändert; Codeänderung erst nach erfolgreichen Tests und Deployment veröffentlichen.


## Auslagen-Drucklayout – Vorlage des Papierformulars, 16.11.2026

Die bisherige Kurz-Tabelle im Admin-Testmodus wurde durch eine A4-Hochformat-Druckvorlage nach dem von der Gemeindeverwaltung verwendeten Papierformular ersetzt. Der Ausdruck enthält ECG-Wortmarke, Empfänger-/Absenderfelder, entstandene Kosten mit den fünf Originalspalten und zehn Positionen pro Seite, Summe, Überweisungs- und Spendenoption, Kontodatenfelder, Versicherungsformel, Unterschriftslinie und Gemeinde-Fußzeile. Dynamische Werte werden als Text eingefügt. Bei mehreren Positionen entstehen Folgeseiten; die Demo enthält ausdrücklich nur fiktive Daten und eine sichtbare Musterkennzeichnung. Implementiert als `finanzen/auslagen-druck.js` und `finanzen/auslagen-druck.css`, eingebunden in `finanzen/admin-test-live.html`. Das bisherige Formular bleibt auf dem Bildschirm unverändert. Die Vorlage ist technisch auch für die spätere echte Auslagenerfassung wiederverwendbar, deren Produktivfreigabe hiermit **nicht** erfolgt.

Die Browserprüfung kontrolliert Originalfeldüberschriften, zehn Belegzeilen, A4-Abmessung und Abstände bis zur Unterschrifts-/Fußzeile bei Mobil- und Desktop-Breite. Das anfängliche Überlaufen der A4-Seite wurde durch engere Abstände und Tabellenzeilen behoben. Nach der Korrektur bestanden die Chromium-Tests bei 390/1280 Pixeln (GitHub Actions, PR #82, Commit 6b45673c). Der gemessene A4-Bogen hat 1122,52 CSS-Pixel Höhe, und Unterschrifts- und Fußzeile überlappen nicht. PR #82 wurde am 16.11.2026 in main gemergt (Squash-Commit b65a729d). Das ist ein automatisierter Drucklayouttest, kein realer Ausdruck auf Papier oder iPhone. Produktives Deployment nach GitHub-Merge separat prüfen.

## Finanzdemo in der produktiven Navigation – 16.11.2026

Auslagen-PR #60 ist nicht mergefähig (Stand 16.11.: 17 Commits hinter `main`) und setzt noch nicht konfigurierte produktive Auslagentabellen, Finanzverschlüsselungs-Schlüssel, EU-Backup/Restore und Datenschutzfreigabe voraus. **Keine produktive Einreichung echter Finanzdaten.** Für die Fachabnahme wird daher ausschließlich ein Browser-internes Admin-/Finanzdiakonie-Testformular unter `/finanzen/admin-test-live.html` bereitgestellt. Nur angemeldete Rollen `admin` und `financeDeacon` sehen den Navigationslink; die Seite liest die Sitzung über `/api/auth/session`. Es gibt keine Finanz-API-Aufrufe, keine Datenbankänderungen und keinen externen Upload, sämtliche Musteranträge bleiben nur bis zum Schließen/Neuladen des Tabs im Arbeitsspeicher. Mustererfassung, Rückfrage, Freigabe, simulierte Auszahlung und Browserdruck/PDF können mit erfundenen Angaben getestet werden.

Das ist keine technisch oder fachlich abgeschlossene Freigabe des echten Auslagenmoduls. Vollständige Finanz-Produktivschaltung erfordert die Konfliktbereinigung gegen den aktuellen Hauptbranch, EU-Datenhaltung und gesicherte Schlüssel/Backups, überprüfte Originalbelegablage, Rollen- und Ende-zu-Ende-Tests, Freigabe der KI-Bildübertragung und betriebliche Abnahme. PR #80 wurde am 16.11.2026 nach erfolgreichen GitHub Actions einschließlich synthetischer Browserprüfung (390/1280 px; Admin, Finanzdiakon und unberechtigtes Mitglied; ausschließlich Sitzungsabruf, keinerlei Finanz-API) auf `main` zusammengeführt. Das zugehörige Vercel-Produktionsdeployment für Squash-Commit `d8f9834e4fb4bde7df747e7f3ca08f4d5111f29c` meldete `READY`. Kein echter angemeldeter iPhone-Test und keine Echtbelegverarbeitung erfolgte. Die tatsächlich freigegebene Funktion ist ausschließlich die lokale Demo; PR #60 bleibt unangetastet.

## Anmeldesperre: gültiges Kennwort nicht durch fremde Fehlversuche blockieren – 16.11.2026

Anmeldefehler werden künftig in zwei gehashten, PostgreSQL-basierten Zählern nach der Kennwortprüfung erfasst: E-Mail-Adresse + Client-IP (5 Fehlversuche/15 Minuten) und Adresse über alle IPs (30 Fehlversuche/15 Minuten). Die Client-IP wird aus dem ersten `x-forwarded-for`-Eintrag, sonst `x-real-ip`, sonst `unknown` ermittelt; Forwarding-Header müssen vom vertrauenswürdigen Proxy bereinigt werden. Ein korrektes Kennwort wird unabhängig von fremdverursachten Fehlversuchen geprüft und kann eine Sitzung eröffnen; die Sperrantwort 429 greift nur bei ungültigen Anmeldungen. Unbekannte Konten durchlaufen eine Schein-Scrypt-Prüfung. Erfolgreiche Kennwort-Rücksetzungen und die Vergabe vorläufiger Kennwörter löschen die Login-Zähler. Veraltete Zählerzeilen (älter als 24 Stunden) werden gelegentlich bereinigt. Zusätzliche synthetische PGlite-Tests verwenden den echten Login- und Reset-Handler für beide Grenzen, Entsperrung und Speicherpflege. Kein produktiver Datenbankeingriff in diesem PR; Veröffentlichungsstand ist bis zum CI-/Vercel-Nachweis offen.

## Alter PIN-/E-Mail-Code-Zugang: Entfernung vorbereitet – 16.11.2026

Vor der Codeänderung ergab die rein lesende Produktionsprüfung drei aktive Profile ohne Passwortkonto. Nach ausdrücklicher Betreiberfreigabe wurden ausschließlich diese drei ungenutzten Profile nach Verknüpfungs- und Revisionsprüfung entfernt. Die erneute rein lesende Freigabeabfrage ergab **0** aktive Profile ohne zugeordnetes Kennwortkonto. Die Anmeldung verwendet nun ausschließlich den bestehenden Kennwort-Login und unveränderte Sitzungen sowie Kennwort-Rücksetzung. Der externe Neon-Auth-Importscriptblock, alte OTP-/PIN-Dialoge und Funktionen, der Legacy-JWT-Code sowie die Route `api/auth/migrate.js` wurden entfernt. Der separat verwaltete `neon_auth`-Datenbankbereich wurde nicht verändert. Synthetische Tests prüfen importierbare API-Routen und Login/Logout/Passwort-vergessen im Browser, inklusive fehlender Fremdhost-Anfragen und 404 der alten Route. Veröffentlichung erst nach vollständig erfolgreichen CI- und Vercel-Prüfungen.

## Bereichswechsel: Startseite nur noch bei Ladeausfall – 16.11.2026

Die bisher sofort sichtbare HTML-Start-/Rettungsansicht in `index.html` („Die App wird geöffnet …“) wird beim normalen Aufruf nicht mehr eingeblendet. Sie bleibt verborgen, auch wenn das Rendern kurz den App-Container leert, und wird nur als Rückfallanzeige aktiviert, wenn nach 20 Sekunden noch keine reguläre App- oder Anmeldeansicht vorhanden ist. Bei tatsächlichem API-Ladefehler zeigt `assets/work-navigation.js` weiterhin seine bestehende Fehlermeldung mit Wiederholungsfunktion. Keine Änderungen an Login, Datenbank oder Bereichsrechten. Neuer synthetischer Test `tests/quiet-startup.mjs` prüft normale und verzögerte Initialisierung sowie den Rückfall. Tests müssen vor Live-Status bestanden sein. Kein physischer iPhone-Test ausgeführt.

## Hotfix: Anmeldung über Portal – 16.11.2026

Nach Nutzerfehlermeldung auf der Portalstartseite wurde ein falscher relativer Importpfad in `api/auth/session.js` bestätigt: `../lib/db.js` statt `../../lib/db.js`. Dieser Fehler stammt aus der Datenbanktreiber-Zentralisierung (#66) und verhindert das Laden der Authentifizierungsroute. Der Hotfix korrigiert nur den Pfad; Datenbankdaten und Anmeldesitzungen werden nicht verändert. Neuer Regressionstest `tests/api-import-paths.mjs` prüft API-Modulauflösung. Erst nach erfolgreicher CI, Vercel-Produktivdeployment und anonymem API-Smoketest als produktiv behoben markieren. Ein echter angemeldeter iPhone-Test bleibt separat.

## Fachbereichs-Aufteilung: Konsistenter produktiver Schattenschnappschuss – 16.11.2026

Nach erfolgreichem synthetischem PGlite-Test wurden die additiven Tabellen `ecg_issue_records`, `ecg_issue_photos`, `ecg_room_records`, `ecg_time_records`, `ecg_kitchen_photos` und `ecg_split_migration_checks` auf der produktiven Neon-Instanz angelegt und mit einer transaktionalen Schattenkopie aus `app_state` befüllt. Vorher wurde ein manuell begrenzter Neon-Snapshot erstellt; dieser ist **kein** unabhängiges, dauerhaftes externes Backup. Ein direkt anschließender ausschließlich lesender JSONB-Inhaltsvergleich ergab für alle vier Bereiche Gleichheit bei derselben Quellrevision. Die ursprüngliche `app_state`-Zeile blieb unverändert. **Die Tabellen sind noch nicht autoritative Schreib- oder Lesequelle; weitere Änderungen am bisherigen JSONB werden in der Schattenkopie nicht automatisch aktualisiert.** Weder JSONB-Felder entfernt noch SQL-Lesepfade umgestellt; eine produktive Datenreduktion oder unabhängige Bereichsrevisionen sind damit noch nicht erreicht.

PR #72 (Mängelfotos lazy laden) wurde zuvor mit erfolgreichem CI und produktivem Vercel-Deployment (`READY`) veröffentlicht. Die Bilddaten bleiben aber noch im JSONB und werden nur auf HTTP-Ebene einzeln ausgeliefert. Vor einer späteren Umschaltung: vollständig verifizierbares externes Backup, isolierte Wiederherstellung, echte Deltamigration, atomare Lese-/Schreibpfade sowie Bedien-/Rechtetests. Keine Personen- oder Mediendaten im Repository.

## Mängelbilder bei Bedarf statt als Teil der Fachliste – 16.11.2026

Der Browser lädt Mängelfotos nach der Anmeldung über `GET /api/state?issuePhoto=<id>` einzeln nach, statt die Bildinhalte mit jedem `GET /api/state` an den Browser zu senden. Der neue Zugriff prüft die bestehende Sitzung, Kennwortpflicht, den Benutzerstatus, rollenabhängige Sichtbarkeit und die Bildkennung; Cache-Control bleibt privat/no-store. Beim Bearbeiten von Mängelmetadaten bleibt ein nicht neu hochgeladenes vorhandenes Foto serverseitig erhalten. Die bestehenden Fotos sind weiterhin in `app_state` gespeichert, weil die atomare Umstellung auf die getrennten Fach-/Medientabellen erst nach isoliertem Restore erfolgt. Damit wird zunächst **die Größe normaler HTTP-Zustandsantworten reduziert, nicht der physische JSONB-Speicherumfang**. Die HTML-Änderung umfasst ausschließlich die drei Mängelfoto-Anzeigen. Synthetische Tests prüfen Schutz der Einzelbildroute und den UI-Verweis. Ohne einen realen Browser- und Produktivtest ist noch keine konkrete Geschwindigkeitsverbesserung nachgewiesen.

## JSONB-Aufteilung: reversible Fachdatentabellen – 16.11.2026

Eine lesende Analyse hat gezeigt, dass im großen gemeinsamen `app_state` die Mängelmeldungen samt eingebetteter Bilder einen besonders großen Anteil ausmachen. Neue Skripte `scripts/split-state-schema.sql` und `scripts/split-state-snapshot.sql` bereiten separate Tabellen für Mängelmetadaten, Mängelfotos, Räume, Zeiteinträge und Küchenfotos vor. Die Übertragung ist als additiver Schatten-Schnappschuss mit SQL-Inhaltsvergleich und Abbruch bei Wiederholungen geplant. Der synthetische Test `tests/split-state-snapshot.mjs` prüft die Übertragungs- und Erhaltungslogik. Dokumentation: `docs/SPLIT-STATE-MIGRATION.md`. **Kein produktiver Datentransfer, keine automatische Aktivierung, kein Löschen des bisherigen JSONB-Dokuments und noch keine Umstellung der API-Lese- und Schreibpfade.** Der eigentliche Performance- und Konfliktgewinn erfordert die nachgelagerte atomare Fachbereichs-Umstellung und einen erfolgreichen Restore-Nachweis.

## Frankfurt-Vorbereitung: lesender Migrations-Preflight – 16.11.2026

Die unaktivierten Dateien `scripts/migration-preflight.sh`, `scripts/migration-preflight.sql` und `docs/MIGRATION-PREFLIGHT.md` ergänzen den bestehenden Backup-/Restore-Entwurf in PR #59 um eine Metadaten-Bestandsaufnahme. Die Abfrage nutzt `default_transaction_read_only=on`, listet Schemata, Tabelle-/Indexumfang, Erweiterungen, Constraints und JSON-Feldgrößen ohne eigentliche Datensätze. Der statische Sicherheitstest prüft die Lesebeschränkungen des Skripts; er führt keine Verbindung zur Produktionsdatenbank aus. Region, Sicherheitskopie und tatsächlicher Frankfurt-Restore bleiben offen. Das Repository wurde nicht privat gestellt und die öffentliche WebApp nicht verändert.

## Architekturkarte für Entwickler – 16.11.2026

`docs/ARCHITEKTUR.md` beschreibt Oberflächen, API, Datenmodell, Berechtigungsablauf, externe Schnittstellen, Migrationsgrenzen und dokumentierte Risiken. Der README-Einstieg verweist auf die Übersicht. Keine Änderung am Laufzeitverhalten oder an Betriebsdaten; technische Dokumentation ersetzt keine Betreiberabnahme.

## Schlankere Authentifizierungsabfragen – 16.11.2026

Anmeldung, Verwaltungsstatus und Bildanalyse-Zugriff fragen für die Benutzerprofilprüfung gezielt nur `data->'users'` aus dem zentralen `app_state` ab. `requireUser` unterstützt dazu `profileOnly`; Aufrufe, die fachliche Daten benötigen, erhalten unverändert den Gesamtzustand. Ein isolierter PGlite-Test prüft, dass große Mängeldaten nicht in die Antwort der schlanken Abfrage gelangen und die unveränderte Vollabfrage weiterhin funktioniert. Keine produktiven Datensätze verändert. Die SQL-Projektion reduziert übertragene Antwortdaten, ersetzt aber keine generelle Auslagerung des großen JSON-Dokuments. Weitere Endpunkte und die Gesamtzustands-Speicherung bleiben als Performance-Aufgaben offen.

## Datenbankzugriff zentralisiert – 16.11.2026

Die direkten Provider-Imports der API und zweier Datenbank-Handler wurden zu einem gemeinsamen `lib/db.js` verschoben. Der Adapter exportiert zunächst dieselbe Neon-Funktion und ändert weder SQL noch Daten. Damit ist die Abhängigkeit an einer Stelle dokumentiert; ein künftiger Wechsel zu einem klassischen PostgreSQL-Server erfordert dennoch einen geprüften Adapter und eine geeignete Node.js-Laufzeit. Die isolierte Adapterprüfung benutzt keine produktive Datenbank. Eine vollständige All-Inkl-Migration ist damit nicht durchgeführt.

## Datenbankschema als Bootstrap-Datei – 16.11.2026

Ein konsolidiertes `scripts/schema.sql` bildet die bislang verstreuten SQL-Tabellen einschließlich `app_state`, Authentifizierung, Reparaturjournal, Wartungsdokumenten, Mitarbeitenden, Abwesenheiten, Mitgliedern, Diensten und Testjournal ab. Das reale Produktionsschema wurde ausschließlich lesend mit den erwarteten Tabellen verglichen. Der synthetische PGlite-Test erstellt die Tabellen aus einer leeren Datenbank und prüft die Wiederholbarkeit. Diese Datei ist **keine** vollständige Produktionsmigration und kein Datenbackup. Für eine reale Migration sind `pg_dump`, `pg_restore` und eine Betreiber-Abnahme weiterhin notwendig.

## Schutz vor automatisierten Anmeldeversuchen – 16.11.2026

Der Entwurfs-PR #64 ergänzt eine serverübergreifende, datenbankgestützte Begrenzung für Kennwortanmeldung und E-Mail-Rücksetzanforderungen. Für normalisierte Kontokennungen werden nur SHA-256-Schlüssel gespeichert; Login ist auf fünf Versuche in 15 Minuten begrenzt (erfolgreiche Anmeldung räumt den Zähler ab), Rücksetzung auf drei Anfragen pro Stunde. Wiederholte Anforderungen erhalten HTTP 429 mit Retry-After. Eine neue Tabelle `ecg_auth_rate_limits` wird zur Laufzeit angelegt. PGlite-Tests prüfen Ablauf der Zeitfenster, Trennung der Buckets und die Sperre des sechsten Loginversuchs; die gewohnten Browser-Regressionsprüfungen laufen zusätzlich.

Der Schutz ist kontobezogen, keine vollständige Abwehr verteilter Angriffe aus vielen IP-Adressen. Die Tabelle benötigt künftig eine regelmäßige Retention-Bereinigung. Änderungen an echten Konten oder Fehlversuche gegen die Live-Anmeldung sind nicht Teil der synthetischen Tests. Die fachliche Live-Abnahme erfolgt separat von CI und Vercel-Build.

## Finanzbereich: zentrale Gemeindekontodaten – 15.11.2026

Die Gemeindekontodaten wurden anhand zweier bestehender Nutzungsvereinbarungen auf Übereinstimmung geprüft und unter `app_state.eventDocumentSettings` in der produktiven Datenbank hinterlegt. Aus Datenschutz- und Organisationsgründen werden im Repository keine echten Kontoangaben wiedergegeben. Neue Nutzungsvereinbarungen verwenden dieselben Einstellungen; vorhandene Dokumente bleiben unverändert.

Neuer Bereich `/finanzen/kontodaten.html` über Finanzen → Kontodaten: für jedes aktive, angemeldete Gemeindemitglied lesbar, IBAN kopierbar, A4-Browserdruck. Administratoren können Kontoinhaber, IBAN, BIC und optional Banknamen mit serverseitiger Validierung und Revisionserkennung ändern. Das bestehende Finanz-Auslagen-Testjournal bleibt für Mitglieder gesperrt. Der Serverzweig `/api/state?bankAccount=1` liefert ausschließlich die nötigen Kontoangaben aus den bereits vorhandenen Veranstaltungsdokument-Einstellungen; kein separater Datenbestand und keine zusätzliche Vercel-Funktion.

Produktiv veröffentlicht über PR #61 (Squash-Commit b2ff2299) am 15.11.2026. GitHub-Tests und Browserprüfungen mit synthetischen Kontoangaben bei 390 und 1280 Pixeln bestanden; Vercel-Produktionsdeployment des Merge-Commits READY. Eine Anmeldung auf einem realen iPhone wurde nicht separat nachgewiesen. Kein produktiver Auslagen-Antragsworkflow mit diesem PR freigeschaltet.

## Qualitätsprüfung: Automatische Prüfungen – 08.11.2026

Live mit PR #57 (6548276): `npm test` startet alle 37 Logik- und Datenbanktests in getrennten Prozessen. Fehler, Abbruch, leere Sammlung und Zeitüberschreitung führen zu einem Fehlerstatus. Die Testumgebung reicht keine Datenbank-URLs oder API-Geheimnisse an die Kindprozesse weiter. `npm run test:browser` führt vier reproduzierbare Chromium-Abläufe mit lokalen, synthetischen Antworten bei 390 und 1280 px aus: Kennwortpflicht, Kalender, Dialoge/Teilauszug und Navigation.

Vercel installiert den fixierten Abhängigkeitsstand mit Entwicklungsabhängigkeiten und verlangt `npm test` vor dem Build. Der neue GitHub-Workflow führt Logik- und Browserprüfungen bei Pull Requests und Änderungen auf main aus; Aktionen sind auf überprüfte Commits fixiert und haben nur Leserecht. Node 24 entspricht der bestehenden Laufzeit. `README.md` beschreibt Einstieg, Architektur und Prüfwege.

Nachweis: unabhängig 37/37 Testdateien und 4/4 Browserabläufe bestanden, einschließlich Teststarter-Fehlerfällen. Der tatsächliche GitHub-PR-Lauf mit Logik- und Browserchecks ist erfolgreich; [Prüflauf](https://github.com/snk5zkgpjv-boop/ecg-gebaeudeverwaltung/actions/runs/42491069252). Vercel-Vorschau und Produktion haben alle 37 Tests ausgeführt und erfolgreich gebaut. Die statische Ausgabe verwendet den Projektstamm; API-Funktionen bleiben erhalten. Der Zugriff auf die GitHub-Branchschutzkonfiguration wurde von der Integration mit HTTP 403 verweigert; deshalb ist eine verpflichtende Branchregel für den Browsercheck nicht bestätigt. Die Build-Sperre durch Logiktests und der Browsercheck in GitHub sind getrennte Mechanismen. Produktionskontrolle: Portal und Dialogskript HTTP 200, Skriptinhalt entspricht dem geprüften Stand; Sitzungs- und Daten-API ohne Anmeldung HTTP 401 mit JSON, unzulässiger GET auf Logout HTTP 405 mit JSON. Keine Fachpaket-Abnahme durch diese technische Nachbesserung.

## Qualitätsprüfung: Dialoge und Wiederherstellung – 08.11.2026

Live mit PR #56 (2d26711): Der gemeinsame Dialogstapel hat benannte Dialogrollen, begrenzte Tabulatornavigation, gesperrte Hintergrundebenen und Fokus-Rückkehr. Escape schließt den obersten gewöhnlichen Dialog; der verpflichtende Kennwortwechsel bleibt geschützt. Die verwendeten Anmelde- und Kennwortformulare haben zugeordnete Beschriftungen.

Der bisherige Browser-Backup-Knopf heißt nun „Sichtbare Daten exportieren“. Die Ansicht erklärt den unvollständigen Umfang; eine Übernahme des Teilauszugs verlangt eine ausdrückliche Bestätigung. Der Knopf zum pauschalen Zurücksetzen auf Ausgangsdaten wurde aus dieser Ansicht entfernt. Vollständige Sicherung und Wiederherstellung sind im [Betriebsablauf](docs/DATENSICHERUNG.md) beschrieben. Ein privater zusätzlicher Speicher, Verschlüsselung, Aufbewahrungsfrist und eine Betreiber-Wiederherstellungsprobe sind noch offen; keine echte Sicherung oder produktive Wiederherstellung wurde durchgeführt.

Nachweis: 36 Testdateien bestanden. Unabhängiger Chromium-Test bei 390/1280 px prüft verschachtelte Dialoge, Tabulator in beide Richtungen, Escape, Fokus-Rückkehr und Abmeldung aus dem Pflichtdialog. PGlite-Labortest mit synthetischen Daten: Snapshot und Wiederherstellung aller zehn Anwendungstabellen, bytegleicher Dokumentinhalt, erhaltene Fremdschlüssel und Revisionskonflikte; alte Sitzungen und Rücksetzlinks im wiederhergestellten Testziel entfernt. Dies belegt weder pg_dump/pg_restore noch eine Wiederherstellung beim produktiven Datenbankdienst. Physisches iPhone und Screenreader bleiben ungeprüft.

Produktionsdeployment der Dialogkorrektur bereit; die ausgelieferte Dialogdatei entspricht dem geprüften Commit.

## Qualitätsprüfung: lesender Kalender – 08.11.2026

Live mit PR #55 (7798826): Die Leseansicht zeigt Beginn und Ende, mehrtägige Zeiträume und „Fällt aus“ bei abgesagten Terminen. Uhrzeiten erscheinen in deutscher Ortszeit. Ganztägige Termine verwenden zusätzlich Datumsfelder mit exklusivem Enddatum; angezeigt wird der letzte eingeschlossene Tag. Der bisher gespeicherte inklusive ISO-Endzeitpunkt bleibt kompatibel und wird nicht nochmals um einen Tag gekürzt.

Die Ansicht nennt den Zeitpunkt der letzten erfolgreichen Aktualisierung und unterscheidet gespeicherten Stand von einem Direktabruf. „Kalender aktualisieren“ liest über `/api/calendar?readOnly=1` mit bestehender Sitzung, Kontokennung und Kalenderrecht. Die Antwort enthält nur die für diese Ansicht benötigten Ereignisfelder. Sie bleibt an diese Sitzung gebunden im Arbeitsspeicher; weder gemeinsamer Kalendercache noch lokale persistente Zustandsdaten werden dadurch geändert. Auch ein Standardabruf durch ein ausschließlich leseberechtigtes Konto führt keine Datenbankänderung mehr aus. Verwaltungsrechte behalten die bestehende ausdrückliche Synchronisierung. Fehlgeschlagene Aktualisierung zeigt den bisherigen Stand mit Fehlermeldung; der letzte erfolgreiche Zeitpunkt wird nicht vorgerückt.

Google-Folgeseiten werden berücksichtigt, statt nur die erste Seite zu übernehmen. Wiederholte Seitentoken oder mehr als 10000 Google-Ereignisse führen zum Fehler ohne Übernahme eines Teilstands; beim iCal-Abruf gilt entsprechend eine Grenze von 5000 Einträgen. Abgesagte Google-Datensätze ohne Anfang oder Ende können nicht mit einem erfundenen Zeitraum dargestellt werden und bleiben ausgefiltert. Keine Google-Freigaben oder echten Termine geändert.

Prüfung: 34 Testdateien bestanden. Unabhängige API-Prüfung bestätigt Leserrechte, Sperre ohne Kalenderrecht, keine Datenbankänderung beim Direktabruf und weiterhin genau eine Änderung bei berechtigter Verwaltungssynchronisierung. Tatsächlicher iCal-Import und Datumsformatierung über Sommerzeit-, Jahres- und Schaltjahrgrenzen geprüft; ganztägige Daten bleiben unter UTC, Berlin und Los Angeles gleich. Chromium bei 390/1280 px und fremder Browserzeitzone: Fehler/Wiederholung, Absage, vollständiger Zeitraum, unveränderter Speicherinhalt und verworfene verspätete Kontoantwort; keine JavaScript-Fehler oder seitliches Überlaufen.

Produktionsdeployment bereit; ausgelieferte Kalenderdarstellung entspricht dem geprüften Commit. Keine angemeldeten Produktionskonten oder echten Termine für die Prüfung verwendet.

## Qualitätsprüfung: Bereichswechsel – 08.11.2026

Live mit PR #54 (34f7aae): Die Fachansicht bietet „Bereich wechseln“ für die freigegebenen Bereiche derselben Anwendung. Ein Wechsel erhält das geladene Dokument, prüft aber Sitzung, Kontokennung und Rechte erneut und lädt den aktuellen sichtbaren Datenbestand. Personal-, Mitglieder-, Finanz- und Wochenplanseiten behalten ihre eigenen Einstiege. Der erste Aufruf lädt weiterhin die vollständige Fachanwendung.

Vor dem Wechsel werden Änderungen mit der vorhandenen Konfliktprüfung gespeichert; währenddessen sind die Bedienelemente vorübergehend gesperrt. Fehlgeschlagene Speicherung hält die aktuelle Ansicht fest. Offene Dialogformulare verhindern einen Bereichswechsel, bis sie gespeichert oder ausdrücklich geschlossen wurden. Während des Datenabrufs und bei dessen Fehlschlag werden keine alten Fachdaten angezeigt. Abruf einschließlich Antwortkörper hat eine Zeitgrenze von zwölf Sekunden; ein Fehler bietet „Erneut versuchen“. Kontoänderungen brechen laufende Navigation ab. Browser-Zurück/Vorwärts lädt das Ziel erneut. Schmale Kopfzeile und Raster verhindern seitliches Überlaufen der geprüften Ansicht.

Nachweis mit synthetischen Daten: 33 Testdateien bestanden. Vergleich des Bedienwegs Räume → Inventar in Chromium mit künstlich jeweils 200 ms Verzögerung für Dokumente und API-Antworten: bei 390 px 1100 ms vorher / 223 ms nachher, bei 1280 px 1122 / 215 ms. Gemessen bis zur fertig gerenderten Zielansicht, nicht nur bis zum Ladehinweis. Der alte Weg über die Bereichsauswahl benötigt zwei Dokumentwechsel und drei API-Aufrufe; die neue Auswahl keinen Dokumentwechsel und einen aktuellen Datenabruf. Das sind einzelne kontrollierte Messläufe, keine Aussage über reale Mobilfunk- oder iPhone-Ladezeiten. Die Übertragung des vollständigen sichtbaren Datenbestands bleibt bestehen. Produktionsdeployment bereit; das Navigationsskript auf der Produktionsadresse antwortet mit HTTP 200 und entspricht der geprüften Datei.

## Qualitätsprüfung: Kennwortschutz – 08.11.2026

Live mit PR #53 (6a77d98): Die gemeinsame API-Zugriffskontrolle verweigert Fachzugriffe bis zum Wechsel eines vorläufigen Kennworts. Anmeldung, Sitzungsprüfung und eigener Kennwortwechsel bleiben erreichbar. Auch bei direkten Bereichslinks führt die Oberfläche vor dem Laden von Fachdaten zum Kennwortwechsel; Abmelden bleibt möglich.

Ein neues vorläufiges Kennwort widerruft bestehende Sitzungen im selben SQL-Befehl. Ein Rücksetzlink wird atomar beansprucht; Kennwortwechsel und Sitzungswiderruf gehören zu derselben Datenbankoperation. Ein konkurrierender eigener Kennwortwechsel darf ein inzwischen geändertes Kennwort nicht überschreiben. Die einmalige PIN-Umstellung ersetzt keine bereits angelegten Kennwörter mehr.

Prüfung mit synthetischen Daten: 32 Testdateien bestanden, einschließlich neuer Tests für gesperrte Fachzugriffe, erlaubten Kennwortwechsel, abgelaufene Rücksetzlinks, Konfliktantwort, Sitzungswiderruf und normale Anmeldung beziehungsweise Direkteinstieg mit vorläufigem Kennwort. Die Handlerprüfungen simulieren Datenbankantworten. Unabhängig ausgeführte PGlite-Prüfungen der tatsächlichen SQL-Anweisungen bestätigen einmalige Verwendung des Rücksetzlinks, Sitzungswiderruf und vollständiges Zurückrollen bei einem künstlich ausgelösten Löschfehler. Chromium mit synthetischen API-Antworten bei 390 und 1280 px: direkter Einstieg zum Pflichtwechsel, anschließende Abmeldung und Anmeldeformular; kein horizontales Überlaufen oder JavaScript-Fehler. Keine echten Konten oder Personaldaten verändert. Produktionsdeployment bereit; ausgelieferte HTML-Datei mit dem veröffentlichten Commit verglichen. Sitzungs- und allgemeine Daten-API weisen nicht angemeldete Abrufe mit HTTP 401 ab. Keine angemeldeten Produktionskonten für die Prüfung verwendet.

Sitzungen sind zusätzlich über HMAC-SHA-256 an Benutzer-ID, zufällige Sitzungskennung und den bei der Anmeldung geprüften Kennworthash gebunden. Die Ausgabe prüft das aktive Konto und denselben Kennworthash erneut; jeder Sitzungsabruf prüft die Bindung gegen den aktuellen Hash. Damit bleibt auch eine verspätet angelegte Sitzung nach gleichzeitigem Kennwortwechsel ungültig. Der Kennworthash verlässt die interne Prüfung nicht. Gewöhnliche Profiländerungen erhalten die Sitzung. Keine neue Datenbankspalte erforderlich. Alte ungebundene Sitzungscookies werden abgewiesen: bestehende Benutzer müssen sich einmal neu anmelden. Unabhängige PGlite-/Kryptografieprüfung bestätigt diese Fälle sowie manipulierte, deaktivierte und gelöschte Sitzungen. Die Prüfung ist keine vollständige Authentifizierungszertifizierung.

## Gemeindeentwicklung – 06.11.2026

Ablaufplanung: Vorlagen für Bibelstunde, Gebetsstunde, Sonntagsgottesdienst und Gottesdienst mit Worship. Dauer und Zuständigkeit bleiben je Programmpunkt bearbeitbar. Besondere Anlässe können bei Bedarf einzeln ergänzt werden. Die geplante Dauer beschreibt den konkreten Termin; Vorlagen ändern keine anderen Serienvorkommen. Vorschau, PDF und Druck geben die aktuell bearbeitete Reihenfolge wieder.

Geprüft mit Beispieldaten: Vorlage ersetzen und rückgängig machen, Sonderpunkt ergänzen, speichern und neu laden. Druckvorschau und PDF-Download im Browser bei 390 und 1280 px. A4-Ausgabe visuell geprüft; automatische Tests umfassen mehrseitige Pläne und Mitternachtswechsel.

Live veröffentlicht mit PR #51 (771595d). Produktion bereit. Finanzseite und Dienstmodul liefern HTTP 200; beide Daten-APIs ohne Sitzung HTTP 401. 28 Testdateien bestanden. Handy- und Desktoptests mit synthetischen Daten bestätigen Dienstanfrage, Antwort und Finanzablauf.

Diensteinteilung: Kalenderverwaltung fragt für einen bestehenden Termin einen Dienst bei einem aktiv verknüpften Personalkonto an. Zusage und Absage erfolgen mit dessen eigenem Login auf der persönlichen Startseite. Die separate Diensttabelle prüft Duplikate und Versionen. Genehmigte Abwesenheiten werden bei Anfragen und Zusagen berücksichtigt. Keine externe Einladung; keine personenbezogenen Musteranfragen.

Auslagenpilot: Das geschützte ECG-Testjournal akzeptiert drei feste Musterbelege. Eingereichte Testauslagen werden von Admin oder berechtigtem Finanzdiakon freigegeben und genau einmal als Testeintrag übernommen. Daneben steht ein persönlicher Browser-Testlauf zur Verfügung. Keine Beleguploads, Zahlungen, Steuerzuordnung oder Verbindung zu RH. Beide neuen Tabellen wurden separat eingerichtet; die Testbuchung für die Datenbankprüfung erfolgte in einer temporären Tabelle.

Die [Roadmap](docs/GEMEINDE-ROADMAP.md) erfasst die zehn Funktionspakete und ihre Abnahmekriterien. Erstes Paket: Ablaufpläne je Veranstaltung. Diensteinteilung und persönliche Startseite folgen darauf. Die Paketliste dokumentiert geplante Funktionen.

Finanzpaket: Wiederverwendung des RH-Buchungslabors v0.10 für einen isolierten Vereins-Testmandanten prüfen. Als Pilot ist die Übergabe einer freigegebenen Auslage vorgesehen. Die fachliche Konfiguration und der Nachweis strikter Mandantentrennung gehen einer produktiven Verbindung voraus.

Paket 1 auf Produktionsfreigabe veröffentlicht (PR #50, 45a0a22). Geschützter Ablaufplan am einzelnen Kalendertermin mit Beginn, Dauer, Reihenfolge und optionalem Zuständigkeitstext. Der Server prüft Kalenderrecht, Termin und Version. Allgemeine Zustandsantworten enthalten keine Pläne. Reine Browserdemo unter `tests/ablaufplan-demo.html` mit Beispieldaten und lokaler Speicherung. Geprüft: synthetische Serverprüfungen sowie Hinzufügen, Verschieben, Speichern und Neuladen bei 390 und 1280 px. Produktionsdeployment bereit, Demo auf der Produktionsadresse erreichbar.

## Kachelbeschriftung und Personalansicht – 06.11.2026

Portal- und Bereichskacheln haben eine eigene Textspalte mit Innenabstand und Umbruch für lange Namen. Personalstamm mit einheitlicher Navigation, Personenkarten, sichtbarer Kontozuordnung und gruppiertem Formular. Chromium-Prüfung mit synthetischen Personalangaben bei 320, 390, 768 und 1280 Pixeln: Textgrenzen auf der Bereichsauswahl und in sieben Unterbereichen geprüft; Bearbeitung geöffnet und Seitenbreite kontrolliert.

## Urlaubsvertretung und Übergabe – 06.11.2026

Admin verknüpft Personal über die feste Benutzer-ID mit bestehenden Konten. Der Vertretungsbereich und eine Aufgabenvorlage sind am Personalstamm hinterlegt. Für Reinigung schlägt die App andere Reinigungskräfte und Hausmeister vor. Personal ohne Gebäude-Teamzugang kann vorgemerkt werden. Hausmeister erhalten Vorschläge aus ausdrücklich als Gebäudediakonie markierten Konten mit Gebäude-Teamrecht. Eine Anfrage oder Vormerkung ist keine Zusage. Für die Übergabe gibt es pro Antrag einen eigenen Aufgabentext. Er ist für Eigentümer, angefragte Vertretung und zuständige Freigeber sichtbar. Änderungen des Falltextes prüfen die Version. Der allgemeine Teamkalender und Google-Export enthalten keine Aufgabentexte.

Erweiterung der privaten Datenbank angewandt. Zuordnungen und Einzelfallinhalte stehen ausschließlich in der Datenbank. Getestet mit synthetischen Kandidaten, fehlendem Zugang, Selbstausschluss und Teamtrennung. Besetzung der Gebäudediakonie bleibt bei der Administration.

## Personalstamm und Mitgliederexport – 06.11.2026

Live mit PR #46 (a11d042). Produktionsprüfung: Beide Oberflächen erreichbar, beide Datenabrufe ohne Anmeldung mit HTTP 401 gesperrt.

Die Personalverwaltung speichert Beschäftigte unabhängig von Login und Abwesenheitskalender. Administratoren können Personen anlegen und über „Bearbeiten“ sämtliche fachlichen Stammdaten ändern. Der PATCH-Aufruf identifiziert den Datensatz über seine feste ID und prüft seine gelesene Revision. Konflikte und doppelte Namen werden beim Speichern angezeigt. Prüfung mit synthetischen Daten für erfolgreiche Änderung, konkurrierende Änderung, Namenskonflikt, ungültige ID und gesperrte Rolle. Private Stammdaten stehen ausschließlich in der Datenbank.

Die Mitgliederverwaltung exportiert die sieben importierbaren Profilfelder aller Mitglieder als XLSX. Beim Download prüft der Server die aktuelle Sitzung, Kontozuordnung und Verwaltungsberechtigung erneut. Test mit einer Excel-Lesebibliothek: Textwerte, führende Null, Telefonnummer und formelähnlicher Name bleiben erhalten. 23 Testdateien erfolgreich.

## Gemeinderollen – 06.11.2026

Live veröffentlicht mit PR #45 (366dde9). Die Produktionsadresse liefert die neuen Rollenvorlagen mit HTTP 200 aus. Alle 23 Testdateien bestanden. Bei der Rollenauswahl werden Einzelrechte vorbelegt. Ältester / Pastor erhält operative Verwaltungsrechte, Wartungsleserecht und Personalrechte. Diakon erhält lesenden Zugriff auf Gebäude, Wartungen und Kalender. Diakon Finanzen erhält Finanzübersicht, Kalenderleserecht und Gebäude-Teamurlaub. Der private pastorale Teamkalender benötigt ein eigenes Recht. Finanzfunktionen sind weiterhin als geplant gekennzeichnet. Persönliche Zeitfreigaben bleiben beim Eigentümer. Kontenzuordnungen erfolgen durch die Administration.

Prüfung: Rollenmatrix, Sichtbarkeit privater Zeiten und bestehende Tests. Produktive Anmeldung mit den neuen Rollen steht aus.

## Export des Gemeinde-Wochenplans – 06.11.2026

Veranstaltungen → Wochenplan als PDF öffnet die Kalenderauswahl für acht Tage ab Sonntag. Der geschützte Kalenderabruf lädt die gewählte Woche ohne Überschreiben des allgemeinen Kalendercaches. Standardtermine und erkannte Sonderveranstaltungen sind vorausgewählt. Weitere Kalendereinträge können bewusst ausgewählt werden, fehlende Termine lassen sich ergänzen. Nur Titel, Uhrzeit und Darstellung der ausgewählten Einträge gelangen in den PDF-Export. Grün markiert hervorgehobene Termine und Rot einen Ausfall. PDF im A4-Querformat mit Vormittag und Nachmittag, automatischen Folgeseiten und Gemeindezeichen. Der eigentliche Versand in WhatsApp bleibt bei der Person, die den Plan erstellt. Zugriff setzt das bestehende Kalenderrecht voraus.

Prüfung: bestehende 22 Testdateien und mit Beispieldaten erzeugter einseitiger Export visuell geprüft. Die zeitweilige Urlaubsvorschau im Gebäudeteam ist ein bestätigter Einzelvorgang aus dem bisherigen Hausmeisterkalender; keine Gesamtsynchronisierung mit diesem Kalender.

Veröffentlicht mit PR #44 (6896b74). Der produktive Wochenplan-Code entspricht dem geprüften Stand; der PDF-Endpunkt verweigert anonyme Abrufe mit HTTP 401.

## Personal und Abwesenheitsplanung – 06.11.2026

Personal enthält Meine Abwesenheiten, Teamkalender und Freigaben & Vertretungen. Für Pastoren/Älteste und Hausmeister/Reinigung bestehen je ein Teamrecht und ein eigenes Freigaberecht, zu vergeben durch Admins in Verwaltung → Benutzer & Rechte. Admins sehen beide Teams. Es gibt keine automatische Übernahme von Personalnamen oder Vertragsdaten.

GET/POST /api/state?personnel=eigene|team|freigaben verlangt gültige Sitzung, passendes Profil und Teamrechte. Anträge, Entscheidungen und Vertretungsantworten werden separat in ecg_absences gespeichert. Schema: scripts/personnel-schema.sql. Ganztägige Zeiträume sind in der App beidseitig einschließlich. Sabbatjahr ist eine eigene Abwesenheitsart. Die Teamansicht zeigt nur genehmigte Zeiträume ohne Abwesenheitsgrund. Überschneidungen mit genehmigten Anträgen im selben Team erscheinen bei der Freigabe. Entscheidung und Übernahme einer Vertretung sind unabhängige Zustände. Veraltete Änderungen oder unzulässige Übergänge liefern einen Konflikt.

Externe Kalenderanbindung für das pastorale Team: nur mit expliziter ECG_PASTORAL_ABSENCE_CALENDAR_ID und freigeschaltetem Google-Dienstkonto. Es gibt keinen Rückgriff auf den Gemeindekalender. Externe Einträge werden zur Laufzeit als belegte Zeiträume gelesen. Freigabeberechtigte können genehmigte pastorale Abwesenheiten bewusst in diesen Kalender übertragen; bestehende personenbezogene Überschneidungen blockieren neue Einträge. Wiederholungen verwenden dieselbe Google-Ereignis-ID. Kein Google-Export für das Gebäudeteam. Bis zur Freigabe des richtigen Kalenders zeigt die App dessen ausstehende Anbindung an.

Prüfung vor Veröffentlichung: 22 Testdateien. Mobiler Browsertest mit synthetischem Team bei 390 px: Antrag, Vertretungsanfrage, Freigabe und reduzierte Teamansicht. Neues Datenbankschema eingerichtet. Prüfung in einem echten freigegebenen Google-Abwesenheitskalender bleibt offen.

Veröffentlicht über PR #43 (7bfa196). Das produktive Personalmodul, die Portalnavigation und die Bereichsdefinition entsprechen dem getesteten Stand. Die Teamabfrage ohne Sitzung antwortete mit HTTP 401. Die Google-Anbindung bleibt bis zur Identifikation des neuen Kalenders und Freigabe des App-Dienstkontos ausstehend.

## Bildschirmtypografie und App-Start – 06.11.2026

Gästeseite, Portal, Mitglieder und Gebäudefachansichten verwenden die gemeinsame Systemschrift aus assets/typography.css. Größen bei standardmäßiger Browsereinstellung: Seitentitel 28–40 px, Abschnitt 22 px, Kachel/Zwischentitel 18 px, Fließtext und Eingaben 16 px, Zusatzangaben 14 px. Relative Einheiten berücksichtigen die gewählte Schriftgröße. Vorhandene Druckvorlagen führen eigene Formate. Die Vorgabe für künftige Oberflächen ist in AGENTS.md festgehalten.

Der installierte App-Einstieg öffnet /portal/ direkt. Alte Startlinks auf / leiten vor der Fachanmeldung zum Portal. Tiefenlinks mit Parametern behalten ihr Ziel. GET /api/auth/session prüft weiterhin Sitzung und eindeutige, aktive Benutzerzuordnung. Aus dem Gebäudezustand fragt der Server gezielt den passenden Benutzereintrag ab. Rollen und Berechtigungen werden pro Start aktuell gelesen.

Geprüft: 21 Testdateien erfolgreich. Browser mit Testkonto bei 390 und 1280 px: vier Oberflächen ohne horizontales Überlaufen, identische Schriftfamilie, erwartete Titelgrößen. Der Start über / bis zu den Kacheln benötigte eine Sitzungsanfrage und keinen Abruf von /api/state. Ladezeit auf einem echten iPhone weiterhin offen.

Veröffentlicht über PR #42 (a4d07a5). Die produktive Schriftdatei, das Startmanifest und die HTML-Einstiege für Portal, Gäste, Mitglieder und Fachansichten wurden mit der getesteten Version verglichen.

## Sicherungsstände und Projektpflege – 06.11.2026

Die elf Integrationen von PR #30 bis #40 änderten jeweils diese Datei. Der nach der Freischaltung von #40 veraltete Veröffentlichungsvermerk wurde korrigiert. Für die Wiederherstellung des Quellcodes gibt es im Projekt drei GitHub-Zweige. Sie verweisen auf vorhandene Commits und enthalten den jeweiligen Stand der Projektstanddatei.

| Sicherungszweig | Stand |
| --- | --- |
| backup/2026-11-06-vor-portalumbau | f8296c2, vor Speicherkorrektur und Portal |
| backup/2026-11-06-vor-unterkacheln | 8f7e5f4, vor der neuen Unterstruktur |
| backup/2026-11-06-vor-mitgliederbereich | 77c9844, veröffentlichtes Portal vor Mitgliedererweiterung |

Private Datenbankinhalte, Sitzungen und Gerätedokumente werden getrennt vom Quellcode gespeichert. Die Git-Sicherungen bilden den Code ab.

## Mitglieder und Küchengeräte – 06.11.2026

Mitglieder → Mein Profil verwendet das persönliche Konto als Zuordnung. Das separat vergebene Recht manageMembers und die Adminrolle öffnen außerdem die Mitgliederverwaltung mit Anlage, Bearbeitung, expliziter Kontozuordnung, Excel-Vorschau und Importbestätigung. Die Excel-Vorlage enthält nur Überschriften. Ein Import legt Mitgliederdatensätze an; persönliche Zugänge werden separat in der Benutzerverwaltung eingerichtet. Konten der Rolle Mitglied erhalten keinen Zugriff auf den allgemeinen Gebäudezustand.

GET/POST /api/state?members=self oder list liest/schreibt ausschließlich die separate Tabelle ecg_members. Sitzung, aktiver Benutzer und übereinstimmende Kontokennung sind erforderlich. Eigene Bearbeitung ist an die Sitzungsidentität gebunden, Verwaltung an das ausdrückliche Recht. Versionskonflikte werden mit 409 gemeldet. Importe erfolgen atomar; identische Kombinationen aus Name, Geburtsdatum und E-Mail werden übersprungen. Profilfotos werden im Browser für das Profil verkleinert und privat gespeichert. Datenbankschema: scripts/members-schema.sql.

Die Gruppenweiterleitung und die beiden Bildlinks wurden aus dem Arbeitsportal entfernt. Die Geräteansicht setzt Abstände und separate Bedienflächen. Zwei ECG-Anleitungen je Gerät für MEIKO M-iClean HL und RATIONAL iVario sind in der bestehenden privaten Dokumententabelle mit Dateiinhalt und geprüftem Hash abrufbar. Der ausführliche MEIKO-Leitfaden wurde für das Uploadlimit auf fünf A4-Seiten komprimiert.

Prüfung vor Veröffentlichung: 21 Testdateien, darunter Tests für eigenen Datenzugriff, Importrechte und Versionsbindung. Browser bei 390 px mit simulierten Konten und echtem XLSX-Testimport: Standardmitglied sieht Mein Profil, bearbeitet eine Adresse; Verwaltung bestätigt eine Excel-Zeile nach Vorschau. Das Datenbankschema ist eingerichtet. Persönliche Daten und Fotos gehören ausschließlich in die geschützte Anwendung.

Veröffentlichungsnachweis: PR #41 (8e6fc26) wurde auf main zusammengeführt und von Vercel erfolgreich veröffentlicht. Mitgliederoberfläche, Arbeitsportal, Geräteansicht und Excel-Vorlage auf der Produktionsadresse mit dem getesteten Stand verglichen. Der nicht angemeldete Abruf der Mitgliederliste erhielt HTTP 401. Im mobilen Gerätetest öffnete der PDF-Link aus der Gerätedetailansicht, die Bedienflächen hatten 14 px Abstand. Die vier privaten PDFs wurden auf aktive Gerätezuordnung und Prüfsumme geprüft. Die persönliche Sichtprüfung mit einem realen Mitgliedskonto ist offen.

## Fachbereiche und Unterkacheln – 06.11.2026

Die Portalübersichten für Gebäude, Verwaltung, Veranstaltungen, Küche und Finanzen öffnen per Hashnavigation innerhalb derselben Seite. Die Fachansichten öffnen gezielt die ausgewählte Funktion mit Rückwegen zur Bereichsübersicht und zum Portal. Gebäudepflege und Haustechnik unterscheiden Raumaufgaben anhand des gespeicherten Aufgabentyps; die konfigurierte Küche hat eine eigene Reinigungsansicht. Wartung nutzt die vorhandenen Anlagen und Fristen. Kalender und Benutzerverwaltung sind getrennte Einstiege unter Verwaltung. Veranstaltungen verwendet dieselben Termine für Planung und Abnahme. Finanzfunktionen sind als geplant gekennzeichnet.

Die geschützte Außenanlagenabfrage liefert zusätzlich die bestehende Bereichs-ID für den gezielten Bearbeitungslink. Themen ohne zugeordneten Bestand bleiben als solche erkennbar. Bestehende Sitzung, Profilprüfung und Fehlerbehandlung bleiben Voraussetzung. Keine Datenmigration. Frühere Portalbeschreibungen weiter unten dokumentieren den vorherigen Stand.

Geprüft vor Veröffentlichung: alle 20 bestehenden Tests sowie 19 Fachansichten im Browser mit synthetischen Daten bei 390 px, getrennte Reinigungs- und Technikaufgaben, Rückweg, Außenthemen und gesperrter Wartungsdirektlink für eine Putzkraft. Noch offen: persönliche Abnahme auf dem iPhone mit dem realen Konto.

Ergänzende Prüfung: Unterkacheln verwenden dieselbe Darstellung mit Symbol, Pfeil und Puzzlekante wie die Hauptkacheln. Raum-, Inventar- und Lagerort-QR-Einstiege verwenden die zugehörige Fachansicht. Im mobilen Browsertest wurden Benutzeranlage bis zum Abbrechen, Kalender, Küchenreinigung und Küchendienste mit beiden Rückwegen sowie ein Raum-QR mit Beispieldaten geprüft. Alle 20 Testdateien erneut erfolgreich. Über PR #40 veröffentlicht (77c9844). Verwaltung und Küche einschließlich Rückweg wurden auf der Live-Adresse in der Vorschau bei 390 px geprüft.

## Eigenständige Kachel Verwaltung – 06.11.2026

Admin und berechtigte Konten erreichen Benutzer, Rollen und Zugänge über „Verwaltung“ im Portal. Der Direkteinstieg prüft das Verwaltungsrecht serverseitig. Die bestehende Kontobearbeitung wird wiederverwendet. Unter Gebäude → Mehr entfällt der doppelte Benutzerverwaltungseintrag.

## Automatische Veranstaltungsbanner – 06.11.2026

Die Gästeseite lädt öffentlich angekündigte Sondertermine über GET /api/calendar?publicProgram=1 von der ECG-Terminseite. Zehn Minuten CDN-Cache, automatischer Abruf beim Öffnen und regelmäßig bei geöffneter Seite. Bei einem Quellfehler bleibt der zuletzt geladene öffentliche Stand nutzbar; abgelaufene Ankündigungen entfallen nach Berliner Datum. Zwei ausdrücklich gewünschte Gemeindetermine ergänzen die öffentliche Quelle. Manuelle Navigation, Pause und reduzierte Bewegung werden unterstützt. Der interne Kalender wird nicht veröffentlicht. Banner sind auf maximal zwei Kalendermonate begrenzt. Jeder Thementag erhält ein eigenes Datum, regelmäßige Gemeindegottesdienste je einen kommenden Termin. Gruppentreffen gehören in den Gruppenbereich. Daten ohne Jahresangabe werden anhand von Monat, Tag und veröffentlichtem Wochentag zugeordnet. Layoutänderungen der Quellseite können eine Anpassung erfordern.

## Außenanlage im Portal – 06.11.2026

Die Kachel öffnet eine eigene Ansicht im Portal. Bereichsnamen und Aufgaben werden gezielt über GET /api/state?section=outdoor mit Sitzung, Profil-, Rollen- und Eigentümerprüfung ausgeliefert. Rückkehr zu den Kacheln funktioniert ohne neue Serveranfrage, auch während des Ladens. Bearbeiten und Mängel melden bleiben in der bestehenden Fachansicht verfügbar. Sitzungsabrufe führen keine Schema-Erstellung mehr aus; Login und Einrichtung bleiben dafür zuständig.

## Rückweg und Laden der Arbeitsbereiche – 06.11.2026

Die Kopfzeile der Gebäudeverwaltung sowie die Ladeansicht verlinken auf „Meine Bereiche“. Vor regulärer Navigation aus der Arbeitsansicht werden offene Änderungen zum Speichern übergeben. Beim Direkteinstieg in Gebäude, Außenanlage oder Küche liefert GET /api/state?entry=1 nach der bestehenden Sitzungsprüfung Profil und rollenbereinigten Zustand zusammen aus (private, no-store). Das bisherige GET-Format bleibt erhalten. Die erste Ansicht öffnet den gewählten Bereich direkt.

## Regulärer App-Einstieg und ECG-Bilder – 06.11.2026

Der gespeicherte Hauptlink öffnet nach erfolgreicher Sitzungsprüfung die persönliche Kachelansicht. Fachbereichs-, Raum-, Inventar-, Lagerort- und Kennwortlinks behalten ihr Ziel. Im Login erscheint die ECG-Wortmarke. Portal und Gästeseite nutzen lokal optimierte Motive der öffentlichen ECG-Website (Profil, kleinGruppen, Bibelstunde aus fileadmin/BilderMediathek/InhaltsBilder/SlideshowImages).

## Sichtbarer App-Start – 06.11.2026

Der bisher leere App-Container ließ während ausstehender Startanfragen eine weiße Seite erscheinen. Die App zeigt nun bereits im HTML eine Startansicht mit Wiederholungsmöglichkeit und öffentlichem Ersatzlink. Die alten Datenmigrationen laufen bei Schreibfehlern im lokalen Zwischenspeicher im Arbeitsspeicher weiter. Keine Löschung lokaler Daten. Im Chromium-Browser mit simulierten Sitzungsantworten und blockiertem Speicher geprüft; der konkrete iPhone-Zustand ist nicht bekannt.

## ECG-Portal und öffentliche Gruppen – 06.11.2026

Der Einstieg über die Gästeseite führt nach bestätigter Anmeldung zu /portal/. Vorhandene Arbeitsbereiche werden verlinkt. Mitglieder und Finanzen sind für Admins als geplante Funktionen gekennzeichnet. Die separat aufrufbare Designansicht /portal/?entwurf=1 enthält ausschließlich Beispieldarstellung ohne Kontodaten. Die Gästeseite enthält öffentliche Gruppenzeiten laut ECG-Website, Kleingruppen- und Familienangebote. Keine neuen Schreibrechte. Der direkte Einstieg ins bisherige Gebäudetool bleibt erhalten.

## Öffentliche Gästestartseite – 06.11.2026

Eigener Einstieg unter /willkommen/ für QR-Code und Gäste. Zeigt veröffentlichte reguläre Termine und die beiden Thementage am 6./7. November um 19 Uhr. Beim Haupttermin führen Datum, Uhrzeit und Videolink direkt zur offiziellen ECG-Streamseite. Kein Streamstatus wird vorausgesetzt. Ortsdatum Europe/Berlin, Neuberechnung beim Tageswechsel. Ohne Abruf von internen APIs oder Mitgliederdaten. Anmeldung führt zum bestehenden Gebäudetool. Geprüft: Freitag, Samstag nach Ortsmitternacht, Sonntag und reguläre Mittwoch-/Freitagtermine.

## Gleichzeitiges Speichern – 06.11.2026

Auf einem separaten Korrekturzweig getestet. Die Oberfläche sendet über den bestehenden authentifizierten PUT /api/state nur geänderte Bereiche mit ihrem Ausgangswert. Der Server gleicht die Werte mit dem sichtbaren Stand der angemeldeten Rolle ab. In Listen mit eindeutigen IDs werden unabhängige Einträge gemeinsam übernommen. Widersprüchliche Änderungen an einem Eintrag werden mit Konflikthinweis zurückgewiesen. Der Schreibzugriff prüft den vollständigen vorherigen Datenstand atomar. Überholte Volluploads erhalten HTTP 428 und erfordern Neuladen. Zeit- und Veranstaltungs-Spezialrouten behalten ihre vorhandenen Zuständigkeiten.

Lokal alle 19 Node-Testdateien erfolgreich ausgeführt. Der neue Test verwendet zwei simulierte Clients mit den tatsächlichen Speicherfunktionen und simuliertem Datenbankzugriff. Abgedeckt sind Inventar plus Termin, zwei Ergänzungen derselben Liste, konkurrierende Bearbeitung, Löschen gegen Bearbeiten, Wiederholung nach Schreibkollision und ein veralteter Client. Browserabnahme mit zwei angemeldeten Konten und Veröffentlichung separat zu bestätigen.

## Freizeitraum: Möbelordnung und freigegebene Fotos – 27.10.2026

Veröffentlicht mit PR #29: Neue Freizeitraum-Nutzungsvereinbarungen und neue Veranstaltungs-Abnahmelisten erhalten eigene Aufgaben für sechs Tische (vier aufgebaut, zwei zusammengeklappt oben), normale Stühle, Kinderhochstühle, E-Piano mit Sitzbank und ausgesteckten Kühlschrank mit offener Tür. Der pauschale Standard „15 Stühle pro Stapel“ entfällt ausschließlich für diesen Raum. Andere Raumvorlagen, Tarife und Kautionen bleiben unverändert.

Die öffentliche Veröffentlichung genau der drei Originalfotos von Stühlen/E-Piano, Tischen und Kühlschrank im GitHub-Projekt und als öffentlich abrufbare App-Anlagen wurde am 27.10.2026 ausdrücklich freigegeben. Diese drei Bilder sind unverändert unter `assets/room-reference/*-v2.jpeg` eingebunden. Die übrigen zwei Raumfotos werden nicht veröffentlicht. Aus den geprüften Fotos belegt: vier normale Stuhlstapel, links zwei Kinderhochstuhlstapel, rechts E-Piano und Sitzbank an der Fensterseite; Tische unter dem runden Fenster. Die genaue Stückzahl je Stapel ist nicht zuverlässig belegt und wird nicht erfunden: vor der Nutzung mit dem Hausmeister festhalten und bei Rückgabe abgleichen. Das Foto bestätigt keine zulässige Stapelhöhe.

Datenfluss und Bestandsschutz: Das gemeinsame statische Raumregelmodul liefert Aufgaben und versionierte Bildkennungen bei der Neuanlage. Veranstaltungslisten speichern diese im jeweiligen Snapshot, Nutzungsvereinbarungen pro Abschnitt über das bestehende authentifizierte GET/PATCH `/api/state?eventUsage=1` mit `manageCalendar` und Versionsprüfung. V2 enthält die freigegebenen Bilder, V1 bleibt dauerhaft bei den bisherigen Aufstellhinweisen ohne Fotos. Bestehende Fassungen werden nicht migriert oder beim Öffnen/Drucken ergänzt. Bei erneutem Speichern unveränderter Raumauswahl mit bestehenden Aufgaben bleiben bisherige Bildkennungen einschließlich fehlender Kennungen erhalten. Keine Produktivdaten oder Raumaufgaben geändert. Keine neue Route, Migration oder Änderung der ECG→Organisation-Schnittstelle. Nur bekannte Bildkennungen werden gerendert; keine beliebigen URLs. Druckfreigabe wartet auf geladene Bilder und meldet Ladefehler.

Prüfung der Fotofassung `0ad0618`: Alle 18 Node-Testdateien und `git diff --check` bestanden, einschließlich Erhalt alter V1-Kennungen ohne Fotos. Vercel-Vorschau im Browser geprüft: Freizeitraum 6 Seiten/25 vollständige Aufgaben mit allen drei geladenen Originalfotos auf zwei Anhangseiten; Fotos und Beschriftungen visuell kontrolliert. Altvereinbarung 3 Seiten/21 Aufgaben, UG 3/15, Hochzeit 5/20, lange Liste 4/55; kein Inhaltsüberlauf. Andere Raumvorlagen exakt gegen main verglichen. Kein physischer iPhone-/Safari- oder Produktiv-Schreibtest.

Produktivnachweis: PR #29 übernommen, Mergecommit `c811e0254a611b5c54b14d5f16300cb5e40fa60c`. Vercel-Deployment `dpl_DebvXFk5iHvbTA1SQCS5aJmYdoey` ist READY, Ziel production, regulärer Produktivalias zugeordnet. Auf dem Produktivalias bestand der synthetische Browser-Drucktest mit sechs Seiten und 25 vollständigen Aufgaben ohne Inhaltsüberlauf; alle drei Fotoanlagen waren vollständig geladen. Keine bestehenden Vereinbarungen oder Betriebsdaten zu Testzwecken geändert.

Offen: genaue Stückzahl je normalem Stuhlstapel und Kinderhochstuhlstapel fachlich bestätigen, bis dahin bei Übergabe dokumentieren. Keine weitere Veröffentlichungsfreigabe offen. Bereits gespeicherte Vereinbarungen/Abnahmelisten bleiben unverändert; Ergänzungen bewusst abstimmen. Die folgenden Abschnitte dokumentieren frühere Releases.

## Produktionsnachweis PR #26 – 26.10.2026

Veröffentlicht: PR #26 aus dem Entwurf genommen und nach konfliktfreier Integration, bestandenen Prüfungen und erfolgreichem Vercel-Status übernommen. Mergecommit fa698aba77153916b184195bcad718addcd597b1 auf main. Vercel-Produktion READY, regulärer Produktivalias zugeordnet; Build ca. 18 Sekunden, statisches HTML/JavaScript mit Serverfunktionen. Über HTTPS abgerufene Startseite HTTP 200 und bytegleich mit dem geprüften index.html. /api/auth/session, /api/state und /api/state?eventUsage=1 ohne Anmeldung jeweils HTTP 401; Sitzungsantwort private/no-store.

Bestätigtes Produktivverhalten: Bestehende Admin-Sitzung nach Neuladen gültig. Persönliche Zeitübersicht vollständig geladen; sichtbare Einzelbuchungen und Wochenübersicht vor/nach Veröffentlichung exakt gleich, persönliche Zeitfreigabe weiterhin aus. Die zuvor gemeldeten zwei vergangenen Kalenderwochen zeigen in dieser angemeldeten Browseransicht vorhandene Stunden statt Null. Benutzerverwaltung bestätigt die bestehende Objektleitungsrolle; Kalender mit Nutzungsvereinbarungen weiterhin erreichbar. Kein Konto, keine Rolle, keine Zeitbuchung und keine Vereinbarung zu Testzwecken geändert. Persönliche Summen, Namen und Inhalte bleiben außerhalb dieser öffentlichen Dokumentation.

Laufzeitprüfung: Auf das veröffentlichte Deployment begrenzter Error-/Fatal-Scan im 30-Minuten-Fenster enthält nur die bekannte DEP0169-Abkündigungswarnung zu url.parse(), keine neue Anwendungs-Exception. Browser-Konsole zeigt lediglich Fehler einer Browsererweiterung, keine ECG-Anwendungsfehler. Monitoring/Drains nicht geprüft.

Grenzen: Der tatsächliche Kontowechsel zwischen zwei Produktionskonten und die Sicht aus dem Objektleitungskonto wurden nicht authentifiziert geprüft; hierfür liegt kein eigener Sitzungszugang vor. Kein physischer iPhone-/Safari-Test. Die 13 erfolgreichen Browserfälle verwenden simulierte Sitzungen/API, die 17 Node-Testdateien synthetische Daten. Das ist kein Nachweis, dass alle historischen Fehlzuordnungen beseitigt sind. Bestehende Altbuchungen wurden nicht pauschal korrigiert. Nächster Schritt: auf dem Zielgerät nach Neuladen zwischen den eigenen berechtigten Konten wechseln und eigene/private bzw. ausdrücklich freigegebene Zeiten prüfen, ohne Testbuchungen oder Rechteänderungen. Keine weitere Veröffentlichungsfreigabe offen; offen ist die fachliche Geräte-/Zweitkonto-Abnahme. Die folgenden Prüfstandsabschnitte dokumentieren die Vorgeschichte.

## Integration von PR #26 mit Veranstaltungsfunktionen – 26.10.2026

Quellcodeprüfung: GitHub meldete für PR #26 `mergeable_state: dirty`; der reproduzierte Merge gegen main `f664c9d` hatte ausschließlich einen Inhaltskonflikt in PROJEKTSTAND.md. Beide Dokumentationsabschnitte erhalten. index.html wurde automatisch vereinigt. Veranstaltungs-API, Modell, Drucklayout und bestehende Tests aus PR #27/#28 bleiben erhalten; keine Vereinbarungs-, Zeit- oder Benutzerrechtsdaten geändert.

Zusätzliche Fehler im Prüfstand behoben: Beim Kontowechsel werden auch berechtigungsabhängige Kalender-/Wartungsdaten aus dem lokalen Zustand entfernt. Nicht mehr vom Server ausgelieferte Felder werden beim Abruf geleert. Verspätete Zeitfreigabeantworten verändern kein nachfolgendes Konto. Ein veralteter Authentifizierungsfehler beendet keine neuere Sitzung; ein bestätigter Cookie-/Eigentümerkonflikt sperrt dagegen die aktuelle Ansicht. Fehlgeschlagenes Laden nach Login lässt keine aktive lokale Sitzung zurück. Bereits abgeschlossene Timer werden nicht aus einem alten Gerätesnapshot wieder gestartet. Getrennte Timer und offene Zeitoperationen bleiben erhalten.

Prüfung: Alle 17 Node-Testdateien des integrierten Stands tatsächlich ausgeführt und bestanden, einschließlich account-lifecycle, account-isolation, Zeit-/Rollen-/Freigabeprüfungen sowie event-usage und event-usage-ui. Neue Regression reproduzierte vor Korrektur den verbliebenen Kalendercache. Syntaxprüfungen in den bestehenden Tests und git diff --check bestanden. Tests verwenden ausschließlich synthetische Daten. Browserprüfseite tests/account-isolation-browser.html wird mit scripts/build-account-fixture.mjs aus der tatsächlichen Oberfläche erzeugt; Sitzung/API und Gerätespeicher sind simuliert, Netzwerk-API-Aufrufe durch CSP gesperrt. Vercel-Vorschau 3174f05 READY. Im tatsächlichen Browser alle 13 isolierten Kontowechselprüfungen bestanden: Login, Admin/Objektleitung, private Zeitansichten, Abmeldung, Timererhalt, verspätete Antworten, fremdes Sitzungscookie, Ladefehler und Tabwechsel. Sitzungen/API und Speicher bleiben dabei simuliert. Druckregression auf derselben Vorschau bestanden: private Feier drei Seiten/21 Aufgaben, Hochzeit fünf Seiten/20 Aufgaben mit Kautionsblatt; kein Überlauf. GitHub meldet nach Integration mergeable=true und clean. Zusätzlich produktive Benutzerverwaltung und persönliche Zeitansicht vor Veröffentlichung lesend geöffnet; keine Daten oder Rechte verändert. Echter Kontowechsel mit zwei Produktionskonten und iPhone-Endtest weiterhin offen. Produktionsveröffentlichung dieses Stands noch ausstehend.

Schnittstellen: Keine neue Serverroute, Datenbankmigration oder Änderung der ECG→Organisation-Schnittstelle. Bestehende Eigentümerprüfung X-ECG-User-Id und serverseitige Rechte-/Freigabefilter gelten auch für die integrierten Veranstaltungsrouten. Nächster Schritt: geprüften PR übernehmen, Produktionsdeployment und angemeldete Zeitansicht nach Neuladen separat belegen. Der folgende Abschnitt vom 23.10. ist der historische Vorprüfstand.

## Kontozuordnung und Kontowechsel – 23.10.2026

Untersuchung des aktuellen Produktionsstands: Ein nach Nutzerbestätigung falsch zugeordneter Alt-Zeiteintrag wurde gezielt korrigiert, in einer gesonderten privaten Reparaturtabelle mit Vorher-/Nachherstand protokolliert und zurückgelesen. Keine privaten Kennungen, Namen oder Buchungsinhalte in Git. Die Kennung der Buchung bleibt erhalten; ein Versionsschutz verhindert, dass alte vollständige Clients die Zuordnung zurücksetzen. Keine pauschale Kontenzusammenführung. Weitere ungeklärte Altbuchungen unverändert. Keine Freigaben aktiviert. Kein Beleg, dass jede gemeldete Anzeigeabweichung dieselbe Ursache hat.

Implementiert auf fix/account-time-isolation, noch nicht produktiv: Serverseitige Sitzungen werden ausschließlich über die fest gespeicherte Profilkennung gebunden; fehlende und doppelte Kennungen werden abgewiesen. Oberfläche übernimmt Kennung/Rolle aus der bestätigten Sitzung, nicht aus einem lokalen E-Mail-Treffer oder dem ersten Profil. Kontowechsel leert persönliche Zeit-/Planungsansichten und Dialoge; keine Darstellung vor erfolgreicher Sitzung-/Cloudprüfung. Ausstehende Zeitoperationen bleiben nach Eigentümer getrennt erhalten, laufende Timer werden beim Wechsel getrennt gesichert. Abmeldung meldet Erfolg erst nach Serverbestätigung. Andere Tabs erhalten ein Wechselereignis; zusätzliche X-ECG-User-Id-Prüfung verhindert Anfragen unter einem inzwischen gewechselten Sitzungscookie. Alte Clients ohne den optionalen Header bleiben kompatibel.

Benutzerverwaltung und PIN-Migration dürfen vorhandene Login-Zugänge nicht mehr anhand eines E-Mail-Treffers auf eine andere Profilkennung umhängen. Sitzungsantworten sind no-store; inaktive Profile werden auch beim Sitzungsabruf gesperrt. Die bestehende persönliche Freigaberegel bleibt unverändert. ECG→Organisation-API und Eigentümerfilter unverändert; direkter Reparaturzugriff löst keinen Push aus, Übernahme erfolgt beim bestehenden nächsten Organisationsabruf und ist hier nicht produktiv bestätigt.

Prüfung: tests/account-isolation.mjs mit synthetischen Daten prüft die tatsächlichen Resolver-/UI-/API-Funktionen für widersprüchliche und leere E-Mail-Treffer, doppelte Kennungen, Rollenübernahme, Benutzerwechsel, Timer-/Warteschlangenerhalt, fremden Sitzungscookie, abgewiesenes Umhängen, Sichtbarkeit korrigierter Buchungen und Schutz vor alten Uploads. Alle 14 Node-Testdateien einschließlich bestehender Zeit-, Raum-, Kalender-, Mängel- und Wartungsregressionen bestanden; Inline-/Modulsyntax und git diff --check bestanden. Die tatsächliche Wochenberechnung wurde zusätzlich lesend mit den minimierten Zeiträumen aus der aktuellen Datenbank verglichen: SQL und App-Berechnung stimmen überein und sind für die letzten beiden Wochen nicht null. Persönliche Summen und Zeiträume werden nicht in Git gespeichert. Damit ist kein Verlust dieser Buchungen belegt; die konkrete fehlerhafte Geräteansicht wurde nicht authentifiziert reproduziert. Kein authentifizierter Browser-/iPhone-Endtest; keine Produktiv-Testbuchungen. Veröffentlichung der Codeänderungen ausstehend; Produktionsstand bleibt bis Freigabe unverändert. Datenkorrektur bereits separat bestätigt.

## Drucklayout der Veranstaltungsunterlagen – 24.10.2026

Korrektur veröffentlicht: Seite 1 folgt wieder der ursprünglichen ECG-Vorlage mit einzeln angeordneten Veranstaltungsangaben, breiten Adress-/Kontaktzeilen und zwei Unterschriftszeilen mit getrenntem Ort/Datum. Die Checkliste verwendet kleinere vertikale Abstände bei unveränderter Schriftgröße, damit Abnahme und Unterschriften auch bei zusätzlichen Raumaufgaben auf derselben Seite Platz finden. Keine Aufgaben entfernt, keine Gebühren, gespeicherten Vereinbarungen oder Schnittstellen verändert. Automatische Textvergrößerung mobiler Browser ist für die A4-Druckansicht begrenzt.

Prüfung: event-usage und event-usage-ui sowie Syntax und Diff-Prüfung bestanden. Browser-Prüffall um sieben zusätzliche Raumaufgaben und längere Fuß-/Kontaktzeilen erweitert; prüft alle Aufgaben auf Vollständigkeit und erwartet drei Seiten für die private Einraumfeier. Vercel-Vorschau des Funktionsstands d992186 READY. Echter Browser-Test bestanden: private Einraumfeier einschließlich beider WCs, sieben zusätzlicher Raumaufgaben, Bankangaben und dreier Kontaktzeilen jetzt drei Seiten mit allen 21 Aufgaben; erste Seite und kompletter Abnahmeblock visuell geprüft, ohne Überlauf. UG drei Seiten/15 Aufgaben, Hochzeit EG+UG fünf Seiten/20 Aufgaben mit Kautionsblatt, lange Liste vier Seiten/55 Aufgaben. Aufgabenanzahl gegen Eingabe geprüft; Schriftgröße unverändert. PR #28 übernommen; Funktionscommit 72e77705399e22d9255b83e62d7261d64028836a auf main. Produktion READY und Produktivalias zugeordnet. Angemeldete Prüfung einer bereits gespeicherten Vereinbarung nach Neuladen: drei statt vier Seiten, alle 21 Aufgabentexte exakt unverändert, kein Inhaltsüberlauf, vollständige Abnahme auf Seite 3. Keine Vereinbarung gespeichert oder inhaltlich geändert. Bestehende Fassungen verwenden beim erneuten Öffnen das aktuelle Layout; geöffnete App zunächst neu laden. Kein iPhone-/Systemdrucktest; nächster fachlicher Schritt ist der PDF-Export auf dem Zielgerät. Dieser Live-Nachtrag ändert nur die Dokumentation.

## Raumabhängige Veranstaltungsunterlagen – 24.10.2026

Implementiert und veröffentlicht: Jeder nicht abgesagte Kalendertermin bietet eine Nutzungsvereinbarung, auch ohne zuvor angelegte Abnahmeliste. Räume, Veranstaltungsart, Veranstalter, Reinigung und Abnahme sind auswählbar. Deterministische Raumtarife: Freizeitraum 50 €, Untergeschoss 100 €, Erdgeschoss plus Untergeschoss 200 €; unbekannte Kombinationen verlangen einen begründeten individuellen Betrag. Nur Hochzeiten erhalten 300 € Barkaution; andere private Feiern keine. Kein KI-Aufruf. Bestehende Küchen-/Kooperationsvereinbarung bleibt gesondert erreichbar.

Druckansicht im ECG-Briefkopf mit Original-Logo, Kontakten aus bestehenden Einstellungen, Nutzungsvereinbarung, Bedingungen, raumabhängiger Reinigungs-/Abnahmeliste und nur bei Hochzeiten Kautionsvereinbarung. Lange Listen erhalten Folgeseiten. Benutztes Kücheninventar reinigen/einräumen, Toiletten reinigen, raumabhängige Putzmittelstandorte (Freizeitraum: Technikraum im 1. OG; EG: Putzschrank im Erste-Hilfe-Raum; UG: Hauswirtschaftsraum; bei Kombinationen alle zutreffenden Standorte) und gemeinsame Abnahme nach Feier/Reinigung enthalten. Raumbezogene Zusatzaufgaben nur aus afteruse/afterevent, keine regelmäßigen Technikaufgaben. Unterschriftsfelder bleiben leer; keine privaten Unterschriftsbilder oder Kontodaten im Repository.

Schnittstelle: authentifiziertes GET/PATCH /api/state?eventUsage=1, bestehendes manageCalendar-Recht. Einzelmutation speichert einen Dokumentstand je Termin in app_state.eventUsageAgreements mit Ereignis-/Raum-/Aufgaben-/Gebühren-/Einstellungs-Snapshot und Versionsnummer. Server berechnet Kaution und validiert Raumzuordnung/Gebühr. Versionskonflikte werden sichtbar abgewiesen; Mutation-ID macht Wiederholung nach verlorener Antwort idempotent. Alte allgemeine PUTs erhalten den Dokumentbestand atomar; allgemeine GETs/Backups liefern ihn nicht aus. Kein Kalender-Rückschreiben, keine Änderung der Zeit-/Organisationsschnittstelle, keine neue Serverless Function oder externe Freigabe. Fehler halten das Formular offen; erst Serverbestätigung gilt als gespeichert. Nicht gespeicherte Entwürfe sind nur im geöffneten Formular vorhanden.

Geprüft: tests/event-usage.mjs (Tarife, Hochzeit/Privat, Validierung, raumabhängige Aufgaben und Putzmittelstandorte, HTML-Escaping, Berechtigungen, Wiederholung, Konflikt, alte Clients); room-sync, calendar-today, issue-create und maintenance-documents bestanden. Zusätzlich tests/event-usage-ui.mjs mit den tatsächlichen UI-Funktionen und synthetischem DOM bestanden: Raumauswahl, Gebühren, Standorte, Hochzeit/Privat, Netzwerkfehler/Wiederholung, Doppelklick und Benutzerwechsel. Inline-JavaScript und neue Module syntaktisch geprüft. Ausschließlich synthetische Testdaten. Vercel-Vorschau READY für Funktionsstand 6b85c20. Echter Browser-Test der Vorlagen mit synthetischen Daten bestanden: Freizeitraum und UG jeweils 3 Seiten ohne Kaution, EG+UG-Hochzeit 5 Seiten mit 200 € Nutzungsgebühr und separaten 300 € Kaution, lange Checkliste 5 Seiten ohne Kaution; Logo geladen, Seitenzahlen korrekt, kein Inhaltsüberlauf. ECG-Briefkopf und Abnahmeblock visuell geprüft. Abnahme und zugehörige Unterschriften bleiben zusammen. Reproduzierbare, isolierte Prüfseite unter tests/event-usage-browser.html ohne Betriebsdaten oder API-Zugriff. PR #27 übernommen. Live bestätigt: Funktionscommit 9787833caa236075439b4fe364340ae7b21a9536 auf main, Vercel-Produktion READY und Produktivalias ecg-gebaeudeverwaltung-jn5h.vercel.app zugeordnet. Synthetische Druckprüfung auch auf dem Produktivalias bestanden. Angemeldeter Live-Kalender und neues Formular geöffnet; Raumauswahl zeigt 50 € für den Freizeitraum, 0 € Kaution für Privatfeier und den Technikraum im 1. OG als Putzmittelstandort. Formular ohne Speichern geschlossen. Vorschau ohne ECG-Sitzung weist den Dokumentabruf mit „Anmeldung erforderlich“ ab; angemeldeter Produktivabruf funktioniert. Deployment-begrenzter Error-/Fatal-Logscan im 30-Minuten-Fenster zeigt nur die bereits bekannte Node-Abkündigungswarnung zu url.parse(), keine neue Anwendungs-Exception. Kein Produktiv-Schreibtest für Vereinbarungen, kein ausgeführter PDF-Export im Systemdruckdialog und kein iPhone-Endtest. Nächster fachlicher Schritt: erste echte Vereinbarung speichern und auf dem Zielgerät als PDF sichern. Dieser Live-Nachtrag ändert ausschließlich die Dokumentation.

## Gerätebezogene PDF-Anleitungen – 07.10.2026

Implementiert auf Feature-Branch: Alle Wartungsanlagen/Geräte erhalten im Öffnen-Dialog einen Bereich Anleitungen. PDF-Upload mit Titel bis 3 MB; Öffnen in separatem Tab und bestätigtes Entfernen aus der Liste. Entfernte Bytes bleiben zur Wiederherstellung erhalten; erneutes Hochladen derselben Datei stellt den Eintrag wieder her. Keine Änderung an Wartungsintervallen oder anderen Betriebsdaten.

Schnittstelle: Bestehendes /api/state?maintenanceDocuments=1 mit assetId; GET listet Metadaten oder liefert documentId als privates PDF, POST speichert, PATCH entfernt aus der Liste. Bestehende ECG-Sitzung erforderlich; viewMaintenance für Lesen und zusätzlich manageMaintenance für Schreiben. Gesonderte Neon-Tabelle ecg_maintenance_documents, keine PDF-Bytes in app_state, allgemeinen Cloud-PUTs oder localStorage. Geräteexistenz, Format/Größe und Titel geprüft; Hash pro Gerät verhindert doppelte Anlage bei Wiederholung. PDF-Auslieferung mit no-store, nosniff und isolierender Content-Security-Policy. Keine neue Serverless Function oder externe Dokumentfreigabe. Zeit-/Organisationsschnittstelle unverändert.

Prüfung: maintenance-documents bestanden: PDF-Validierung/Größe, Rechte, gerätegebundener Zugriff, Idempotenz, Metadaten ohne Bytes, private PDF-Ausgabe, Entfernen/Wiederherstellung und UI-Schutzmarker. technician-maintenance, issue-create und room-sync einschließlich Inline-Syntax ebenfalls bestanden; neue Module syntaktisch geprüft. Ausschließlich synthetische Testdaten. Veröffentlichung und Hinterlegen der angeforderten PDFs zunächst ausstehend; kein iPhone-Endtest behauptet.

## Schutz neuer Räume und Abnahmelisten – 03.10.2026

Implementiert: Alte vollständige App-Uploads erhalten ihnen unbekannte Räume und sämtliche fehlenden Veranstaltungs-Abnahmelisten (zuvor nur Küchenlisten). Das bloße Fehlen eines Raums ist keine Löschanweisung mehr. Die aktuelle Oberfläche sendet beim bestätigten Raumlöschen roomDeleteIds; der Server prüft manageRooms und hält interne deletedRooms-Löschvermerke vor, damit alte Tabs gelöschte Räume nicht wieder einfügen. Diese Vermerke werden nicht im GET ausgegeben. Bestehende neuere Abnahmelisten behalten ihren Zeitstempelschutz. Der atomare PUT-Vergleich prüft zusätzlich Räume und Abnahmelisten auf Änderungen zwischen Lesen und Schreiben und liefert bei Konflikt 409. Keine neue API-Funktion, keine Änderung der Organisationsschnittstellen.

Prüfung: room-sync und issue-create bestanden: unbekannte Räume samt Aufgaben und allgemeine Abnahmelisten bleiben bei alten Admin-/Objektleitungs-/Technik-/Reinigungsdaten erhalten; berechtigtes explizites Löschen, Schutz vor Wiederauftauchen, Rechteprüfung und UI-Löschabsicht getestet. issue-delete, room-weekly, technician-maintenance und issue-planning sowie API-/Inline-Syntax ebenfalls bestanden. Ausschließlich synthetische Testdaten. Private verlorene Einträge werden getrennt in der Betriebsdatenbank wiederhergestellt.

Live bestätigt: Funktionscommit 074e057319970c571bec5037f7566b665f1d4014 auf main, Produktionsdeployment READY mit Produktivalias; Build etwa 16 Sekunden, statisches Frontend ohne Framework. Live-Startseite HTTP 200 mit neuem Raumlöschmarker. Deployment-begrenzter Error-/Fatal-Logscan im 30-Minuten-Fenster ohne Treffer. Bereitstellungsanleitung für getrennte Prüfung von Veröffentlichung, Alias und Laufzeitfehlern angewendet. Monitoring/Drains nicht geprüft.

Grenzen: Bereits geöffnete alte Oberflächen müssen zum Anzeigen neuer Daten neu geladen werden; Raumlöschen mit alten Clients wird sicherheitshalber nicht übernommen. Kein vollständiges Versionsmanagement für parallele Änderungen einzelner Raumfelder. Kein echter iPhone-Endtest oder authentifizierter Produktiv-Testupload. Veröffentlichung des Korrekturstands erfolgt.

## Mängelanlage bei vollem Gerätespeicher – 03.10.2026

Implementiert: Mängel werden per authentifiziertem PATCH /api/state mit createIssue als Einzelmutation gespeichert. Der Server ergänzt ausschließlich issues, bindet createdBy an das angemeldete Konto, prüft Beschreibung/Zuordnungen/Bildformat und Bildgröße und verwendet Revisionsvergleich mit begrenztem Retry. Gleichbleibende Meldungs-ID macht Wiederholungen nach verlorener Antwort idempotent; abweichende Wiederholung oder gelöschte ID liefert Konflikt. Melderecht für angemeldete Benutzer bleibt unverändert; keine neue Serverless Function, kein neuer Zugang und keine Änderung der Organisationsschnittstellen.

UI bestätigt Erfolg erst nach Serverantwort. Voller oder gesperrter localStorage verhindert weder die bestätigte Neuanlage noch das Anzeigen frisch geladener Cloud-Daten. Doppelklickschutz; bei Netz-/Serverfehler bleibt der offene Dialog samt Beschreibung und Foto erhalten. Veraltete vollständige Clients können neue, ihnen noch unbekannte Mängel nicht mehr durch Weglassen löschen; expliziter Löschweg mit Löschvermerken bleibt bestehen. Fotos und Betriebsdaten werden nicht entfernt. Allgemeine Cloud-Synchronisation anderer Funktionen bleibt grundsätzlich unverändert.

Diagnose: Die gemeldete Fehlermeldung stammt aus dem synchronen localStorage-Schreibpfad vor dem bisherigen Cloud-Sync. Datenumfang samt Fotos unterstützt die Speicherlimit-Hypothese; kein iPhone-Console-Nachweis der konkreten Exception. Produktionslogs im dreistündigen Diagnosefenster enthalten keinen passenden Server-Schreibfehler, nur eine bekannte Node-Abkündigungswarnung bei erfolgreichem GET.

Geprüft: tests/issue-create.mjs mit synthetischem Speicher und echten UI-/Handlerfunktionen bestanden: voller Cache, Netzfehler, HTTP-Fehler, Doppelklick, Benutzerwechsel, idempotente Wiederholung, Kollision, Revision-Retry, Text-/Foto-/Zuordnungsprüfung, Löschvermerke, Erhalt neuer Meldungen bei alten Clients. Bestehende issue-delete, issue-planning, room-weekly und technician-maintenance bestanden; Inline- und geänderte Modulsyntax geprüft. Keine privaten Testmeldungen in Produktion angelegt.

Grenzen: Bei Netzfehler ist ein noch nicht bestätigter Entwurf nur im geöffneten Dialog, nicht dauerhaft offline gespeichert; nicht schließen oder neu laden. Bei vollem Cache steht nach Neuladen der aktuelle Stand erst nach erfolgreicher Cloud-Abfrage bereit. Kein tatsächlicher iPhone-/authentifizierter Ende-zu-Ende-Test. Veröffentlichung zunächst ausstehend, nächster Schritt: Produktionsbuild und ausgelieferten Code prüfen.

## Zuständigkeit
Live bestätigt: Funktionscommit 9371815e0cb49536ab2de8d7400cf86afc9d3c73 auf main; Produktionsdeployment READY mit Produktivalias, Build ca. 15 Sekunden, statisches Frontend ohne Framework. Startseite HTTP 200 mit neuer asynchroner Mängelanlage und Einzelmutation. Deployment-begrenzter Error-/Fatal-Logscan im 30-Minuten-Fenster ohne Treffer. API-Smoke-Test über den Deployment-Abruf durch Authentifizierung blockiert; kein authentifizierter Produktiv-Schreibtest und kein tatsächlicher iPhone-Test. Monitoring/Drains nicht geprüft. Die Veröffentlichung des Funktionsstands ist erfolgt; dieser Nachtrag ändert nur Dokumentation.


Dieses Repository verwaltet Gemeindegebäude, Räume, Reinigungsaufgaben, Wartung, Inventar, Mängel, Benutzerrechte, persönliche Arbeitszeiten, Kalender und Veranstaltungs-Küchenabläufe. Organisationstool und Schadensmanagement sind separate fachliche Bereiche im [anderen Repository](https://github.com/snk5zkgpjv-boop/erhard-dryland-schadenmanagement/blob/main/PROJEKTSTAND.md).

Technik: HTML/JavaScript-Frontend, Vercel-API-Funktionen unter `api/`, Neon-Datenhaltung und serverseitige Benutzerprüfung. Produktivadresse: https://ecg-gebaeudeverwaltung-jn5h.vercel.app

## Release-Stand

| Bereich | Nachweis / Zustand vor diesem Release |
|---|---|
| Küche: Kontakte, Bestand, Regeln, Vereinbarungen | PR #5 und #6 in main; Vercel-Produktionsbuilds READY |
| Wiederkehrende Küchen-Raumaufgaben getrennt von Veranstaltungsaufgaben | PR #7, main `5f88199`; Produktion READY |
| Kalenderbeschreibungen und Küchenvorschläge | PR #8, `fc70bf7`; bisher Vorschau READY, für dieses Release vorgesehen |
| Raumfoto, KI-Aufgabenvorschau und Bildkompression | PR #4, `aa84016`; bisher Vorschau READY, für dieses Release vorgesehen |

Die beiden Vorschauänderungen wurden lokal konfliktfrei mit dem Hauptstand vereinigt. Veröffentlicht ist ein Release erst, wenn der entsprechende Produktionsbuild und Alias geprüft wurden; dieses Dokument behauptet vorab keine Live-Abnahme.

## Küchenleitung: drei unterschiedliche Bedeutungen

- Kontaktmerkmal `canLead`: Person ist als Küchenchef/-chefin für Veranstaltungen auswählbar; keine globale Adminberechtigung.
- `managerId`: Hauptverantwortlicher für den Küchenbereich.
- `eventChecklists[].kitchen.leadId`: verantwortliche Küchenleitung genau dieser Veranstaltung; daneben `team` für Helfer.
- Änderungen erfolgen über das vorhandene Recht `manageCalendar`.

## Kalenderverhalten

`api/calendar.js` importiert Termine per iCal oder Google Calendar API; die Vorschauänderung ergänzt Beschreibungen bei beiden Wegen. `assets/kitchen-ui.js` erkennt explizit beschriftete Küchenzeilen und bietet aktive, als Leitung auswählbare Kontakte mit passendem Namen an.

Die Zuordnung ist ausdrücklich ein Vorschlag: keine stille Kontaktneuanlage, kein automatisches Überschreiben. Team oder Leitung werden per Auswahl übernommen und erst mit Speichern gesichert. Bereits belegte Felder verlangen eine Überschreibbestätigung. Ohne eindeutige Angaben bleibt die manuelle Auswahl möglich. Bestehende Kalenderdaten brauchen einen erneuten Import, bevor bislang fehlende Beschreibungen verfügbar sind.

## Raum-/Veranstaltungsaufgaben

Regelmäßige Raumaufgaben und ereignisbezogene Küchenchecklisten sind getrennt. Küchenkontakte und Bestandspositionen können hinzugefügt/dupliziert werden; inaktive Kontakte bleiben historisch zuordenbar. Vereinbarungen enthalten Küchenleitung, Anwesenheitszeiten, Küchenordnung, Bestandskontrolle und Nachreinigung.

Raumfoto-Vorschau: Foto, erkannte Raumdaten und Aufgabenvorschläge werden gemeinsam nach Kontrolle gespeichert. Vorhandene Aufgabentitel werden beim Ergänzen berücksichtigt. Fotos werden verkleinert. Keine neuen KI-Zugriffsrechte durch dieses Release.

## Schnittstellen

| Richtung | Daten und Auslöser | Maßgebliche Quelle / Stand |
|---|---|---|
| Google Kalender → ECG | Termin, Zeit, Ort, Beschreibung beim Kalenderimport | Kalender; Importcode vorhanden, Live-Import mit angemeldetem Benutzer noch prüfen |
| ECG → Organisationstool | ausgewählte persönliche Zeitbuchungen nach API-Speicherung sowie auf Abruf durch die Organisation | ECG; Filter über konfigurierte Benutzer-E-Mail |
| Organisationstool → ECG | kein Rückschreiben in geprüfter Sync-Strecke | nicht implementiert in dieser Strecke |
| ECG → Schadensmanagement | keine direkte geprüfte Übergabe | nicht als vorhanden annehmen |

Zeit-Sync sendet `{entries}` per Bearer-geschütztem POST an `/api/organization/ecg-sync`. Konfigurationsnamen: `ORGANIZATION_API_URL`, `ORGANIZATION_SYNC_TOKEN`, `ORGANIZATION_SYNC_USER_EMAIL`. Keine Werte dokumentieren. Empfänger legt `source=ecg` an und aktualisiert über externe ID; entfernt auf Quellseite fehlende Buchungen nicht automatisch. Aktualisierung 04.10.2026: Sender prüft HTTP-Status und bestätigte Anzahl; produktiver Export, Empfang, Übernahme und Rücklesen erfolgreich geprüft. Abruf beim Öffnen implementiert. Angemeldeter Browser-/iPhone-Test offen.

## Prüfungen und offene Punkte

- 14.09.2026: drei Inline-Skripte einschließlich Modulskript sowie alle JS-Dateien unter api/lib/assets syntaktisch geprüft: bestanden.
- Fünf isolierte Kalender-Vorschlagstests: HTML-Beschreibung, folgende Namenszeile, fremde Beschriftung, inaktive/nicht berechtigte Kontakte und fehlende Beschreibung: bestanden.
- Kein angemeldeter Ende-zu-Ende-Test mit echten Kalender- oder Küchendaten durchgeführt. Keine privaten Produktivdaten für Tests geändert.
- Nach Bereitstellung: Produktionscommit/Alias prüfen; im angemeldeten Betrieb Kalender neu synchronisieren und echte Veranstaltung kontrollieren.
- Hygiene-/Wartungsintervalle fachlich prüfen; Bildableitungen sind keine Herstellerfreigabe.

## Pflegepflicht

Bei jeder bestätigten Änderung diese Datei im selben Arbeitsvorgang fortschreiben: Anforderung, Implementierung, Tests, Vorschau und Live-Stand getrennt. Schnittstellenänderungen auch im Empfängerprojekt dokumentieren. Keine privaten Daten in Git. Siehe `AGENTS.md`.

## Nachtrag – Live-Veröffentlichung bestätigt

Am 14.09.2026 wurde PR #9 nach bestandener Vorschau übernommen. Funktionsrelease-Commit: `7d0aa4017ae333ae084da34f7dab3165e4c9945e`. Vercel-Deployment `dpl_kk9bs4PAhaqxyGWoH4d9B6jj88ez`: production, READY, Produktivalias `ecg-gebaeudeverwaltung-jn5h.vercel.app` zugeordnet. Buildzeit etwa 15 Sekunden.

Die oben noch als Vorschau bezeichneten Kalender- und Raumfotoänderungen sind damit jetzt im veröffentlichten Funktionsstand enthalten. PR #4 wurde inhaltlich über das integrierte index.html übernommen, nicht als eigener Merge; PR #8 ist über den Kalenderbranch enthalten. Historische PR-Status nicht mit fehlenden Live-Funktionen verwechseln.

Produktions-Smoke-Test: `/` HTTP 200 mit Raumfoto-Code; `/assets/kitchen-ui.js` HTTP 200 mit Kalender-Vorschlagsfunktion; `/api/calendar` ohne Anmeldung HTTP 401 wie erwartet. Fehler-/Fatal-Logs für dieses Deployment im Abfragezeitraum ohne Treffer. Kein angemeldeter echter Kalenderimport, keine Datenänderung und keine vollständige fachliche Abnahme. Monitoring/Drains wurden nicht geprüft. Nachtrag ist eine reine Dokumentationsänderung, kein neues Funktionsrelease.

## Wartung nach Geschoss und Bereich – 14.09.2026

Implementiert: Die Wartungsübersicht zeigt Geschossüberschriften und darunter eigene Bereiche/Räume. Bestehende Raumzuordnungen (auch Küche) haben Vorrang; alternativ werden eindeutige Raumnamen und Geschossangaben im Standort verwendet. Nicht zuordenbare Einträge bleiben sichtbar unter „Ohne Geschoss“ beziehungsweise ihrem Standortbereich. Innerhalb jedes Bereichs stehen überfällige/bald fällige Wartungen zuerst, danach alphabetisch. Keine Änderung gespeicherter Wartungsdaten oder Schnittstellen.

Prüfung: Inline-JavaScript syntaktisch geprüft; isolierte Tests für Geschossfolge UG/EG/2. OG/ohne Geschoss, gemeinsame Küchengeräte, Fälligkeitsreihenfolge, unveränderte Quelldaten, vollständige Kartenanzahl und leere Liste bestanden. Kein angemeldeter Test mit echten Wartungsdaten. Veröffentlichung dieses Nachtrags zunächst ausstehend; Produktionsprüfung folgt nach Merge.

Live bestätigt: PR #10 übernommen, Funktionscommit `edfc4072057e37117913564b47b0ebde710b4780`. Produktionsdeployment `dpl_69JLZejnew6Rx9FC99DmcShc1ZZW` READY und Produktivalias zugeordnet. Live-Startseite HTTP 200; neuer Gruppierungscode ausgeliefert. Die oben ausstehende Veröffentlichung ist damit erfolgt. Dieser zusätzliche Nachweis ändert nur die Dokumentation.

## Persönliche Zeitfreigabe – 14.09.2026

Implementiert: Unter Mehr → Zeiterfassung entscheidet jeder Benutzer per Haken, ob alle angemeldeten Benutzer seine abgeschlossenen Zeiten samt Tätigkeit/Bemerkung sehen. Ohne ausdrückliche Freigabe bleiben Zeiten privat, auch gegenüber Administratoren und dem bisherigen Recht viewAllTimes. Eigene Zeiten bleiben bearbeitbar; fremde freigegebene Zeiten sind nur lesbar. Laufende Timer werden nur ihrem Eigentümer ausgeliefert. Bisherige Einträge sind eingeschlossen. Keine Änderung am separat konfigurierten ECG → Organisationstool-Zeitexport.

Server: GET /api/state filtert nach Eigentümer/Freigabe, gibt für freigegebene Benutzer nur ID/Name zusätzlich aus und setzt private/no-store. PATCH /api/state akzeptiert ausschließlich {shareTimes:boolean}, bindet die Änderung an den angemeldeten Benutzer und aktualisiert timeSharing atomar. Allgemeine PUTs erhalten die aktuelle Freigabemap auch bei veralteten Tabs und erhalten fremde Zeiteinträge. Der Dialog lädt fremde Zeiten beim Öffnen frisch; eine Rücknahme wirkt bei der nächsten Serverabfrage, bereits gesehene Daten werden nicht rückwirkend zurückgerufen.

Prüfung: 18 isolierte Rollen-/Zugriffsprüfungen (Admin, Objektleitung/coordinator, Putzkraft, Vertretung, Ehrenamt, Technik) bestanden: Freigabe, Privatstandard, Rücknahme, Schreibschutz und Erhalt fremder Einträge. PATCH-Prüfungen für eigene Benutzer-ID, echte boolesche Werte und Ablehnung zusätzlicher Felder bestanden. Checkbox-Erfolg und Rücksetzen bei Speicherfehler geprüft. API und alle Inline-Skripte auf Syntax geprüft. Ausführung im JavaScript-Prüfkontext, da die lokale Werkumgebung nicht erreichbar war; kein angemeldeter Browser-/Datenbank-Ende-zu-Ende-Test. Vorschau und Live-Veröffentlichung noch ausstehend.

Live bestätigt: PR #11 übernommen, Funktionscommit `6d840c410b60a5e11addb289a5cec9bae9a258e4`. Produktionsdeployment `dpl_AZrUQTdzQdJ1fkP9ksnxfarAoMSN` READY, Produktivalias zugeordnet. Startseite HTTP 200 mit persönlichem Freigabeschalter. Damit sind Vorschau und Live-Veröffentlichung erfolgt. Kein angemeldeter Ende-zu-Ende-Test. Dieser Nachtrag ändert nur die Dokumentation.

## Raumaufgaben als Papierchecklisten – 14.09.2026

Implementiert: Jeder Raum bietet „Aufgaben als PDF / Drucken“. Unter Mehr steht rollenunabhängig „Alle Raumaufgaben als PDF / Drucken“. Eigene Druckansicht mit Druckdialog zum PDF-Sichern oder Ausdrucken; kein automatischer PDF-Dateidownload. Gesamtexport enthält alle state.rooms, nach Geschoss/Raum sortiert. Jeder Raum beginnt neu, lange Listen laufen mit wiederholtem Raumkopf weiter. Alle tasks inklusive erledigter Aufgaben werden mit leeren gezeichneten Kästchen ausgegeben, ohne Status oder Fälligkeit. ECG-Logo, Datum/Team und Bemerkungszeilen; leere Räume werden kenntlich gemacht. Raumaufgaben bleiben getrennt von Veranstaltungslisten und technischen Wartungen. Export verändert keine gespeicherten Daten, keine Schnittstellenänderung.

Geprüft: Inline-Syntax; 68 Aufgaben mit gemischten Statuswerten, HTML-Escaping, Reihenfolge und unveränderte Quelldaten. HTML-Druckvorlage mit WeasyPrint auf sechs A4-Seiten gerendert und alle Seiten visuell geprüft; Textprüfung bestätigt sämtliche Aufgaben. Chromium-Download nicht erreichbar, deshalb kein Browser-/iPhone-Druckdialogtest. Vorschau/Live-Veröffentlichung noch ausstehend.

Live bestätigt: PR #12 übernommen, Funktionscommit `7a99fc06712e04a3785cfc7d713a00e2ecd83db2`. Produktionsdeployment `dpl_AXt9afZQVG14KNipdd2puidvqvJR` READY am Produktivalias. Startseite HTTP 200 mit Raumchecklisten-Exportcode. Vorschau ebenfalls READY; Veröffentlichung damit erfolgt. Dieser Nachtrag ändert nur die Dokumentation.

## Startbildschirm-Icon – 14.09.2026

Originale separate Weltkugel-mit-Kreuz-Datei assets/embedded-4-8ef55a643706.png als apple-touch-icon und Favicon verknüpft; vorher fehlten diese Verknüpfungen. Webmanifest mit Namen ECG Gebäudeverwaltung, Kurzname ECG Gebäude, Start-URL/Scope / und standalone ergänzt. Originalbild unverändert (150 x 167 Pixel), keine Neuzeichnung. Manifest nennt die tatsächliche Bildgröße; kein Anspruch auf vollständige Android-PWA-Installierbarkeit. Titel von „Stabiler Speicherfix“ bereinigt.

Geprüft: Originalbild visuell, PNG-Abmessungen und JSON-Manifest geprüft. Keine Daten-/Berechtigungsänderung. Noch kein physischer iPhone-Installationstest; bestehende Startbildschirm-Verknüpfungen müssen gegebenenfalls entfernt und in Safari erneut hinzugefügt werden. Vorschau/Live noch ausstehend.

Live bestätigt: PR #13 übernommen, Commit `7b7022aa131ed39c54e1154a4fd332c12356e802`, Produktionsdeployment `dpl_8WC8DyPdkPDyRSHCMeULVoHJKH1J` READY am Produktivalias. Startseite HTTP 200 mit apple-touch-icon; Manifest HTTP 200. Kein physischer iPhone-Test. Dieser Nachtrag ändert nur die Dokumentation.

## Wartungsarten und eingeschränkte Technikrolle – 14.09.2026

Implementiert: Wartungen nach intern, extern und kombiniert gruppiert/filterbar; darunter weiterhin Geschoss/Bereich. Hersteller- und Modellfelder ergänzt. Quellenbasierte, ausdrücklich ungeprüft zu übernehmende Intervallvorschläge für MEIKO M-iClean H und Eloma Genius T; andere Modelle bleiben offen. Details und Quellen in docs/WARTUNGSINTERVALLE.md. Keine bestehenden Wartungsintervalle oder Termine automatisch verändert; technische Bestandsdaten ausschließlich lesend geprüft.

Technik darf Wartungen und Inventar verwalten sowie ausdrücklich markierte Technikaufgaben abhaken. Räume, Putzaufgaben und Veranstaltungsputzfortschritt bleiben schreibgeschützt; keine Raum-/Aufgabenerstellung und keine Zeiterfassung. Serverseitige Rechte gelten unabhängig von eventuell älteren individuellen Berechtigungshaken. Zeitdaten werden weder ausgeliefert noch durch Technik-PUTs verändert. Benutzerverwaltung, Kalenderverwaltung und KI bleiben für Technik gesperrt. Aufgabenverwalter können Aufgaben als Technikaufgabe kennzeichnen; unmarkierte Altaufgaben bleiben für Technik schreibgeschützt. Keine automatische Umklassifizierung anhand des Raumnamens.

Prüfung: tests/technician-maintenance.mjs ausgeführt: drei Inline-Skripte syntaktisch korrekt; isolierte API-/UI-Prüfungen für manipulierte Rechte, gefälschte Aufgabenart, Putz-/Technik-/Eventaufgaben, Raumänderungen, Zeitdatenschutz, Inventar/Wartung und unveränderte andere Rollen bestanden. Kein angemeldeter Browser-Ende-zu-Ende-Test. Vorschau und Live-Veröffentlichung noch ausstehend. Keine Änderungen an Schnittstellen zum Organisationstool oder Schadensmanagement.

Live bestätigt: PR #14 übernommen, Commit `f4b3a970bca7c159a1e39cb4329dd0a25739e45e`. Vorschau READY; Produktionsdeployment `dpl_AYX7QJHdH4XF69QyCjKcaXEx7DZw` READY am Produktivalias. Startseite und assets/maintenance-tools.js HTTP 200 mit neuer Version; /api/state ohne Anmeldung erwartungsgemäß HTTP 401. Build ca. 14 Sekunden. Gruppierungsprüfungen intern/extern/kombiniert ebenfalls bestanden. Kein angemeldeter E2E-Test oder Runtime-Logscan. Die zuvor ausstehende Veröffentlichung ist erfolgt. Dieser Nachtrag ändert nur die Dokumentation.

## Persönliche Wochenstunden – 21.09.2026

Implementiert: Heute zeigt höchstens drei eigene abgeschlossene Zeiteinträge, neueste zuerst. Mehr → Zeiterfassung enthält eine eigene Wochenübersicht mit ISO-KW/Jahr, Montag–Sonntag-Datumsbereich und Stunden/Minuten sowie Gesamtsumme. Aktuelle und letzte Woche erscheinen auch ohne Buchungen; ältere belegte Wochen absteigend. Nur eigene abgeschlossene Buchungen zählen, einschließlich freiwilliger Dienste; fremde freigegebene Zeiten, laufende Timer, ungültige und künftig endende Buchungen werden nicht summiert. Wochenzuordnung immer Europe/Berlin. Buchungen über einen Wochenwechsel werden anteilig verteilt, Zeitumstellungen anhand tatsächlicher Dauer berücksichtigt. Keine Änderung gespeicherter Daten, Freigaberechte oder Organisationstool-Schnittstelle.

Prüfung: tests/time-summary.mjs mit synthetischen Daten bestanden (Summen, drei letzte eigene Einträge, leere Wochen, ungültige/laufende/fremde Zeiten, Jahres-/Wochenwechsel, Sommer-/Winterzeit, HTML-Einbindung). Bestehende Rollen-/Wartungsregressionen und Inline-JavaScript-Syntax bestanden. Kein angemeldeter Browser-/iPhone-Test. Vorschau und Live-Veröffentlichung noch ausstehend.

Live bestätigt: PR #15 übernommen, Commit `6f23edb294157fb7d8ca690d8ee0b072c273698e`. Vorschau READY; Produktionsdeployment `dpl_7v1oMQPCQ46Z2KRV6mA3DHNjFtXB` READY am Produktivalias https://ecg-gebaeudeverwaltung-jn5h.vercel.app. Startseite und assets/time-summary.js HTTP 200, neue Skripteinbindung und Wochenberechnung ausgeliefert. Build ca. 20 Sekunden; statisches HTML/JavaScript mit API-Funktionen, kein Framework gesetzt. Kein angemeldeter Browser-/iPhone-Test. Die zuvor ausstehende Veröffentlichung ist erfolgt. Dieser Nachtrag ändert nur die Dokumentation.

## Kalenderwochen öffnen und exportieren – 21.09.2026

Implementiert: Kalenderwochen in der persönlichen Übersicht sind als Schaltflächen anklickbar. Die Detailansicht zeigt eigene abgeschlossene Buchungen chronologisch mit Datum, Beginn/Ende, Tätigkeit, Bemerkung, freiwilligem Dienst, Dauer und Wochensumme. Wochenübergreifende Einträge werden wie in der Übersicht anteilig abgegrenzt und gekennzeichnet. Zurück führt zur Übersicht.

PDF-/Druckexport für eine Woche aus deren Detailansicht oder alle Wochen aus der Übersicht. Druckansicht mit Benutzername, KW/Jahr, Datumsbereich, Einzelbuchungen, Wochensummen und Gesamtsumme. Jede weitere Woche beginnt auf einer neuen Seite; Tabellenköpfe wiederholen sich bei Seitenumbrüchen. PDF-Speicherung über den Druckdialog, kein automatischer Dateidownload. Eigene Daten werden lokal aus dem geladenen App-Zustand verarbeitet; keine neue Schnittstelle, keine Datenänderung. Fremde freigegebene Buchungen sind nicht im persönlichen Export. Technik bleibt ausgeschlossen.

Prüfung: Erweiterte tests/time-summary.mjs bestanden (Detail-/Summengleichheit, Wochenanteile, eigene/fremde/ungültige Zeiten, Einzelexport/Gesamtexport, HTML-Escaping, Navigation, Druckfenster und Technik-Sperre). Bestehende Wartungs-/Rollentests und Inline-Syntax bestanden. Exportvorlage mit 32 synthetischen Buchungen einschließlich langer Bemerkung über vier A4-Seiten mit WeasyPrint gerendert; alle Seiten visuell geprüft und alle 32 Tätigkeiten in PDF-Textextraktion enthalten. Vorschau/Live-Veröffentlichung noch ausstehend. Kein angemeldeter Browser-/iPhone-Druckdialogtest.

Live bestätigt: PR #16 übernommen, Commit `e3b4436c47a30571aa3a29ea52a14a352e24a8ee`. Vorschau READY; Produktionsdeployment `dpl_AEN4L5abE2d2CViYbYWpz3iJyC8k` READY am Produktivalias https://ecg-gebaeudeverwaltung-jn5h.vercel.app. Startseite HTTP 200 mit neuer Skriptversion v2. Build ca. 17 Sekunden; statisches HTML/JavaScript mit API-Funktionen, kein Framework gesetzt. Kein angemeldeter Browser-/iPhone-Druckdialogtest; Monitoring/Drains nicht geprüft. Dieser Nachtrag dokumentiert die erfolgte Veröffentlichung.

## Korrekturen nach vertieftem Zeiterfassungs-Review – 21.09.2026

Implementiert: Dialoge schließen in umgekehrter Öffnungsreihenfolge. Nur der oberste Dialog trägt die aktive ID modalBack; bestehende Zugriffe auf den aktiven Dialog bleiben möglich. Die Wochenübersicht wird nach einer Serverantwort an ihrer bestehenden Position aktualisiert, ohne geöffnete Wochendetails zu verdecken. Antworten für geschlossene Dialoge oder inzwischen gewechselte Benutzer werden verworfen; bei Ladefehlern wird der Freigabeschalter wieder bedienbar.

Heute, Einzelbuchungen, Wochenübersicht und Druckexport verwenden dieselbe Dauerformatierung mit Sekunden, sofern diese nicht null sind. Es gibt keine Rundung auf ganze Minuten mehr. Einzelzeiten und Summen werden aus unveränderten Millisekundenwerten berechnet und erst zur Anzeige auf Sekunden gerundet; mögliche kleine Rundungsabweichungen werden in Übersicht, Details und Export erklärt. Der Export zeigt auch Beginn und Ende mit Sekunden. Der Bearbeitungsdialog erhält Sekunden statt sie auf Minuten abzuschneiden.

Eine gemeinsame Prüfung für gültige abgeschlossene Zeiträume wird für letzte eigene Einträge, Wochensummen und Wochendetails verwendet. Fehlende, ungültige, rückwärts laufende und zukünftig endende Buchungen werden ausgeschlossen. Bearbeiten/Speichern lehnt solche Zeiträume vor jeder Datenänderung ab. Keine automatische Bereinigung gespeicherter Altbuchungen; keine Änderung an Berechtigungen, API-Verträgen oder ECG → Organisationstool-Schnittstelle.

Geprüft: tests/time-summary.mjs, tests/time-integration.mjs und tests/technician-maintenance.mjs bestanden. Neue Regressionen führen die tatsächlichen UI-Funktionen in einem isolierten JavaScript-Kontext mit minimalem DOM-Modell aus: Zurück-Navigation, eindeutige aktive Dialog-ID, verspätete Serverantworten, Schließen während des Ladens, Benutzerwechsel, Ladefehler, Sekundenformat und Exportsumme, Filter und Speichervalidierung, Sekundenbearbeitung sowie Wochen-/Jahres-/Sommer-/Winterzeitgrenzen. Integrationstests zusätzlich unter America/Los_Angeles und Asia/Tokyo bestanden. Drei Inline-Skripte syntaktisch korrekt. Nur synthetische Testdaten.

Browsergrenze: Die Cloud-Browserrichtlinie erlaubt das Öffnen der lokalen data:-Testseite nicht. Kein tatsächlicher Browser-/iPhone-Druckdialogtest und keine angemeldete Produktivprüfung. Vorschau und Live-Veröffentlichung dieses Korrekturstands noch ausstehend.

Live bestätigt: PR #17 übernommen, Funktionscommit `b4d363f3644d8b640ab4971449159d03642d71b1`. Vorschau `dpl_4LcddgWNPJcsVpXSgxKFpDayEMHh` READY. Produktionsdeployment `dpl_HE7BgF7SR1hf94XRwWonX7ySywjQ` READY mit Produktivalias https://ecg-gebaeudeverwaltung-jn5h.vercel.app, Build ca. 18 Sekunden. Startseite und assets/time-summary.js?v=3 HTTP 200 und inhaltlich exakt mit den geprüften Dateien identisch. /api/state ohne Anmeldung HTTP 401. Auf dieses Deployment begrenzter Error-/Fatal-Logscan im 30-Minuten-Abfragefenster ohne Treffer. Kein Browser-/iPhone-Druckdialogtest, kein angemeldeter Ende-zu-Ende-Test; Monitoring/Drains nicht geprüft. Die oben ausstehende Veröffentlichung ist damit erfolgt; dieser Nachtrag ändert nur die Dokumentation.


## Persönliche Mängelplanung – 23.09.2026

Implementiert auf Feature-Branch: Hinweise/Mängel erhalten pro angemeldetem Benutzer eine private Planung mit geschätzten Minuten, persönlicher Planungspriorität, Notiz und Kennzeichen „noch nicht ausführbar“. Die Planung wird serverseitig unter der Benutzer-ID getrennt vom gemeinsamen Hinweis gespeichert; GET liefert nur `myIssuePlanning` des angemeldeten Benutzers. Der normale Cloud-Payload enthält diese privaten Angaben ausdrücklich nicht. Die Hinweise-Ansicht summiert offene geplante Zeit und markiert noch nicht geschätzte Aufgaben.

Schnittstelle: Beim Speichern einer persönlichen Planung wird der Eintrag über den bestehenden Bearer-geschützten Organisationskanal an `/api/organization/ecg-planning-sync` übertragen. Das Organisationstool ordnet anhand der konfigurierten `ORGANIZATION_SYNC_USER_EMAIL` einem konkreten Konto zu; kein Fallback auf den ersten Administrator. Auch der bestehende ECG-Zeit-Sync sendet nun diese Eigentümer-E-Mail zur eindeutigen Zuordnung. Die Organisation speichert geplante Hinweise getrennt von geleisteten Zeiten; geplante Minuten werden nicht als Arbeitszeit gebucht.

Prüfung/Veröffentlichung: Regressionstest für Privatsphäre-/Integrationsmarker ergänzt. Feature-Branch noch nicht als Produktion behaupten; Build/PR/Vorschau und Live-Abnahme folgen separat.

## Direkte Sprach-Zeiterfassung – 23.09.2026

Implementiert: Auf Heute und unter Mehr → Zeiterfassung öffnet „Arbeitszeit einsprechen / nachtragen“ einen Aufnahme-/Textdialog. MediaRecorder nimmt nach Mikrofonfreigabe maximal 90 Sekunden auf; API akzeptiert höchstens etwa 2,5 MB Audio. Alternative: Tastaturdiktat oder manuelle Eingabe. Gesprochener Text kann vor Auswertung korrigiert werden. KI erzeugt maximal zehn getrennte Buchungsentwürfe und Rückfragen bei fehlenden/unsicheren Angaben. Alle Felder sind vor Bestätigung bearbeitbar; Datum/Zeiten in Europe/Berlin, Tageswechsel explizit. Keine automatische Speicherung allein durch Aufnahme oder KI-Auswertung. Zeitumstellungslücken und mehrdeutige Uhrzeiten werden abgelehnt. Pausen als getrennte Intervalle, keine automatische Pauschale.

API `/api/ai?timeVoice=1`: bestehende ECG-Sitzung, Technik ausgeschlossen, KI nur mit bestehendem useAI-Recht; manuelles Speichern für sonstige Zeitnutzer. OPENAI_API_KEY und bestehendes OPENAI_MODEL für strukturierte Auswertung; optional OPENAI_TRANSCRIPTION_MODEL (Standard gpt-4o-mini-transcribe). Aufnahme/Text gehen nur zur gewählten Auswertung an OpenAI; kein Audio in App-Datenbank, Responses mit store:false, keine Inhalte in Logs. Bestehende Anbieter-Aufbewahrungsbedingungen bleiben unberührt. Datum, Ende, Dauer (max. 24 Stunden je Buchung), Textlängen, Eigentümer und Überschneidungen werden serverseitig geprüft. Speicherung ergänzt nur timeEntries atomar mit Revisionsprüfung; feste Anfrage-ID verhindert doppelte Anlage nach unklarer Netzwerkantwort. Keine Produktiv-Testbuchungen.

Synchronisation: Nach erfolgreichem Speichern derselbe Bearer-geschützte ECG → Organisation-Kanal, Payload `{ownerEmail,entries}`. ECG bleibt maßgebliche Quelle; nur das konfigurierte Eigentümerkonto wird exportiert. Gemeinsamer Sender prüft HTTP-Status und bestätigte Anzahl, teilt große Listen in 500er-Blöcke. Speichern und Übertragung sind getrennte Ergebnisse: synced, pending, not_configured, not_applicable. Bei Fehlern bleibt ECG gespeichert; Wiederholen im Dialog und nächstes normales Cloud-Speichern versuchen die Übertragung erneut. Kein dauerhafter Hintergrundjob und kein Rückkanal/Löschabgleich. Vollständiger End-to-End-Nachweis sowie Produktionskonfiguration weiterhin nicht bestätigt.

Schutz beim normalen Cloud-Speichern: timeEntryIdsSeen enthält die vom Client bereits gesehenen eigenen IDs, damit neu auf anderen Geräten entstandene Buchungen nicht durch eine alte vollständige Liste gelöscht werden. Fehlender Marker bei alten Clients erlaubt keine Löschung fehlender eigener Buchungen. Gleichzeitige Änderung der Zeitliste zwischen Lesen und Schreiben ergibt 409 statt Überschreiben. Vor Spracheintrag werden lokale Cloud-Anfragen serialisiert; übrige Rollen-/Freigaberechte unverändert.

Prüfung: tests/time-voice.mjs prüft Berlin-/DST-Zeiten, Pflichtfelder, Eigentümerbindung, abgeschlossene Zeiträume, Überschneidungen, idempotentes API-Speichern, Rollen/Anmeldung, fehlende KI, Sync-Fehler/Teilbestätigung/Chunking und Erhalt neuer Buchungen bei alten Tabs. Bestehende Tests time-summary, time-integration, technician-maintenance und issue-planning bestanden. Synthetische Browser-Testseite unter tests/time-voice-browser.html nutzt das echte Frontend mit simulierten Antworten und schreibt keine Produktivdaten. Browser aktuell nicht an ECG angemeldet; echter Audio-/KI-/Datenbank-/Organisation-Endtest offen. Vorschau und Live-Veröffentlichung ausstehend.

API-Referenzen: https://developers.openai.com/api/docs/guides/structured-outputs und https://developers.openai.com/api/docs/guides/speech-to-text (23.09.2026 geprüft).

Live-Nachweis: PR #19 übernommen, Commit `11ec48359cbc55ad5c971857a61a833e1addb5ef`. Nach anfänglichem Funktionslimit wurde der Handler in die bestehende api/ai.js integriert; keine zusätzliche Serverless Function und kein Tarifwechsel. Vorschau READY, Produktion `dpl_79ZMH5DGFcA6bgEWCvQ1rZmEdbY2` READY am Produktivalias, Build ca. 17 Sekunden, kein Framework. assets/time-voice.js HTTP 200 mit neuer Funktion; /api/ai?timeVoice=1 ohne Anmeldung erwartungsgemäß HTTP 401. Error-/Fatal-Logscan: nur Node DEP0169-Abkündigungswarnung beim 401-Test sichtbar, kein weiterer Treffer; Monitoring/Drains nicht geprüft.

Browserprüfung mit tatsächlichem Frontend auf isolierter synthetischer Testseite bestanden: Dialog öffnen, Diktattext eingeben, Auswerten, Vorschau/Pflichtbestätigung, simuliertes Speichern mit offenem Sync-Status und erneute Übertragung mit bestätigtem Status. Testseite schreibt nicht in den lokalen App-Speicher oder die Datenbank. Screenshot tests/voice-ui-verification-20260923.jpg dokumentiert ausschließlich simulierte Buchungen. Kein echter Mikrofon-/iPhone-/KI-Aufruf und kein authentifizierter Produktiv-Endtest; dieser Nachweis ersetzt keine Prüfung der produktiven Schlüssel und Empfängerzuordnung. Empfänger-Projektstand im Organisationstool ebenfalls fortgeschrieben.

## Datenabgleich und fortlaufende Dokumentation – 23.09.2026

Autorisierte fehlende Zeitbuchungen wurden im Organisationstool unter Erhalt der ECG-Quellkennungen nachgetragen. Empfänger-Datenbank und aktualisierte Wochenanzeige wurden geprüft. Persönliche Inhalte werden ausschließlich in den Datenbanken und deren Audit-Protokollen geführt, nicht in Git.

Direkte SQL-Änderungen an app_state lösen den normalen API-Sync nicht aus; die Empfängerübertragung muss anschließend gesondert ausgeführt und geprüft werden. Der erfolgreiche manuelle Abgleich ersetzt keinen End-to-End-Nachweis der automatischen Synchronisation oder echten Sprachverarbeitung. Diese Prüfungen bleiben offen.

AGENTS.md macht die Aktualisierung der technischen Projektstanddatei vor Abschluss jeder relevanten Bearbeitung verbindlich. Neue Agentensitzungen müssen den Repository-Stand zuerst lesen. Reine persönliche Zeitbuchungen erfordern keine öffentliche Markdown-Änderung. Es wurde kein Hintergrunddienst für externe Änderungen eingerichtet.

## Wöchentliche Raumreinigung gesammelt abschließen – 24.09.2026

Heute gruppiert fällige Aufgaben innerhalb der Geschosse nach Raum. „Wochenreinigung fertig“ bietet ausschließlich fällige wöchentliche Reinigungsaufgaben zur gemeinsamen Bestätigung an. Die Wochenaufgaben bleiben aufklappbar und einzeln bedienbar. Alle anderen Intervalle (einschließlich 14-tägig), Veranstaltungsaufgaben, Technikaufgaben sowie Material-/Hinweisfälle bleiben einzeln sichtbar und werden nicht mit abgeschlossen. Keine Änderung der Wiederholungsintervalle oder Kalenderregeln.

Die Bestätigung zeigt die konkrete Aufgabenliste und schreibt Status, Erledigungszeit, Benutzer und progressUpdatedAt über den vorhandenen Speicherweg. Neu hinzugekommene Aufgaben werden nicht ungeprüft mit bestätigt; vor dem Speichern werden Fälligkeit, Aufgabenart und Benutzer erneut geprüft. Technik bleibt ausgeschlossen. Sind alle Wochenaufgaben aktuell erledigt/nicht nötig und wurde mindestens eine heute erledigt, erscheint eine ausdrücklich auf die Wochenreinigung begrenzte Erledigt-Anzeige; andere offene Aufgaben bleiben sichtbar. Keine neue API oder Datenbankmigration.

Prüfung: tests/room-weekly.mjs bestanden (nur weekly, andere Räume/Intervalle unverändert, Material/Hinweise/Technik ausgeschlossen, Vorschau-Snapshot, Rollen-/Benutzerwechsel, Doppelklick, erneute Fälligkeit, andere Intervalle außerhalb aufklappbarer Wochenliste). Bestehende Tests technician-maintenance, time-summary, time-integration, time-voice und issue-planning einschließlich Inline-Syntax bestanden. Ausschließlich synthetische Daten; kein angemeldeter Produktiv-Reinigungsabschluss oder iPhone-Test. Veröffentlichung zunächst ausstehend.

Live bestätigt: PR #20 übernommen, Funktionscommit 684e3427b0789c469a87c0b3236ac7c3fad14436. Vorschau READY; Produktion dpl_6sHsULoMQtmLzUyRkWaJRjA8JaVT READY, Produktivalias zugeordnet, Build etwa 17 Sekunden, statisches Frontend ohne Framework. Live-HTML enthält den neuen Wochenreinigungs-Knopf. Keine echten Aufgaben zu Testzwecken abgehakt; angemeldete iPhone-Bedienprüfung bleibt offen. Monitoring/Drains nicht geprüft. Die oben ausstehende Veröffentlichung ist damit erfolgt.

## Zeiterfassung Objektleitung und Aufnahmeprüfung – 24.09.2026

Implementiert: Kalenderwochen-Details bieten Bearbeiten und Löschen eigener Buchungen für Objektleitung und Admin direkt an. Der Bearbeitungsdialog erlaubt zusätzlich die Tätigkeitsbezeichnung; Heute wird nach Änderungen aktualisiert. Beim Löschen wird die eigene Buchungskennung ausdrücklich als gesehen markiert, damit auch frisch per Timer erstellte Buchungen serverseitig gelöscht bleiben. Fremde freigegebene Zeiten bleiben schreibgeschützt; Technik bleibt ausgeschlossen. PDF ohne Bearbeitungsschaltflächen. Rechte im bestehenden State-API unverändert; Admin und Objektleitung dürfen jeweils eigene Zeiten bearbeiten/löschen.

Aufnahme: Start/Auswertung erst nach positiver KI-Konfigurationsprüfung; fehlendes Benutzerrecht und fehlender serverseitiger KI-Zugang werden getrennt angezeigt. Aufnahme mit Browser-Standard als Format-Fallback, Daten in kurzen Abschnitten, kein Upload nach Recorder-Fehler. Nicht-JSON-Serverantworten erhalten verständliche Fehlermeldung. Fehlerdiagnose protokolliert nur Aktion und Fehlerklasse, keine Audio-/Textinhalte oder Geheimnisse.

Prüfung: time-integration, time-summary, time-voice, time-recording, technician-maintenance, room-weekly und issue-planning bestanden; Inline- und Modulsyntax geprüft. Neue Regressionen für Objektleitung/Admin-Parität, fremde Einträge, Löschmarker, PDF ohne Knöpfe, MP4 mit Codec-Angabe, Aufnahmeformat-Fallback, Mikrofonverweigerung und Recorder-Fehler. Ausschließlich synthetische Daten/Audio; kein Produktiv-Testeintrag.

Live-Diagnose vor Veröffentlichung: KI-Recht der Objektleitung aktiviert. Ein produktiver POST zur Sprach-API antwortete mit 503; vorhandene Logs enthalten keine eindeutige Ursache. Konfigurationsprüfung im Vercel-Dashboard benötigt Anmeldung. Deshalb echte Mikrofon-/KI-Verarbeitung weiterhin offen; die Robustheitsänderungen sind kein Nachweis einer behobenen Produktionskonfiguration. Veröffentlichung dieses Stands noch ausstehend. Bestehende ECG→Organisation-Schnittstelle unverändert, insbesondere weiterhin kein Löschabgleich.

Live bestätigt: PR #21 übernommen, Funktionscommit 145887543266181a585df74bd784fcedc2a249ce. Vorschau und Produktion READY; Produktivalias zugeordnet, Build etwa 21 Sekunden, statisches Frontend ohne Framework. Neue Sprachdatei und Wochen-Schaltflächen über Produktivadresse bestätigt. Auf dieses Deployment begrenzter Error-/Fatal-Logscan ohne Treffer. Keine Produktivbuchungen zu Testzwecken verändert. Echter iPhone-/KI-Endtest und angemeldete Konfigurationsprüfung bleiben offen; Monitoring/Drains nicht geprüft. Die oben ausstehende Veröffentlichung ist damit erfolgt.

Diagnose-Nachtrag: Beim Laden der Sprach-API wird ausschließlich der boolesche Status aiConfigured ins zugriffsgeschützte Betriebslog geschrieben. Kein Schlüsselwert, keine Audio-/Textinhalte. Damit kann fehlende Produktionskonfiguration über die bestehende Vercel-Verbindung erkannt werden, ohne Browseranmeldung oder Änderung der API-Anmeldepflicht. API-Regression und Syntaxprüfung bestanden; Diagnoseveröffentlichung und Ergebnis zunächst offen.


Diagnoseergebnis und Live-Nachweis: PR #22 veröffentlicht, Commit d0eeb6f1d21212e05c60530bf39aea88154bb2d0, Produktion READY am Produktivalias (Build etwa 18 Sekunden). Aufruf ohne ECG-Sitzung bleibt korrekt HTTP 401. Das geschützte Produktionslog bestätigt aiConfigured: false: OPENAI_API_KEY fehlt in dieser Laufzeit. Damit ist die fehlende KI-Konfiguration als Ursache des Sprach-503 belegt; das Benutzerrecht ist vorhanden. Für funktionsfähige Transkription und KI-Auswertung muss der API-Zugang sicher in der Produktionskonfiguration hinterlegt und anschließend erneut bereitgestellt werden. Keine Schlüssel im Chat/Git, kein echter Mikrofontest und keine Produktiv-Testbuchung. Bestehende Vercel-Verbindung reicht für Diagnose/Deployment, bietet hier jedoch keine Umgebungsvariablenverwaltung; Browseranmeldung wurde nicht abgeschlossen. Monitoring/Drains nicht geprüft; im Diagnoseabruf nur bekannte Node-Abkündigungswarnung zusätzlich zur Konfigurationsmeldung.


## Untersuchung fehlender Timerbuchungen – 24.09.2026

Read-only-Untersuchung bestätigt: Eine gemeldete abgeschlossene Timerbuchung ist im aktuellen Serverbestand nicht auffindbar. Keine privaten Buchungsdetails in Git. Die Prüfung hat keine Betriebsdaten verändert. Kein Buchungsänderungs-/Löschjournal vorhanden; aus dem aktuellen Zustand ist weder erfolgreiche frühere Speicherung noch spätere Löschung beweisbar. Projekt-Historienfenster laut aktueller Konfiguration sechs Stunden, keine Snapshots gelistet; vorhandener älterer Prüfbranch liegt vor dem fraglichen Zeitraum. Historischer Runtime-Logabruf scheitert an ExceedsBillingLimitError und ist ausdrücklich kein Nachweis fehlender Anfragen.

Codebefund: Timer-Ende speichert zunächst lokal und stößt verzögerten Cloud-PUT an; die angezeigte Dauer bestätigt keinen Serverspeichererfolg. Bei Fehlern fehlt eine dauerhafte Warteschlange für unbestätigte Zeitänderungen. pullCloud ersetzt die Zeitliste durch den Serverstand, sodass unübertragene lokale Buchungen verloren gehen können. Das ist ein belegtes Verlustrisiko im Speicherablauf, aber keine bewiesene Ursache des konkreten Vorfalls. Nächster Schritt: vorhandenen Gerätestand sichern/prüfen und exakte Buchungsdaten bestätigen; anschließend ausfallsichere Übertragung mit sichtbarer Speicherbestätigung und gezielter Wiederherstellung umsetzen. Noch keine Reparatur oder Nachbuchung behaupten.

## Ausfallsicheres Beenden, Bearbeiten und manuelles Nachtragen – 24.09.2026

Implementiert auf Feature-Branch: Timer-Ende, Bearbeiten und Löschen eigener Zeiten sowie der neue direkte Knopf „Arbeitszeit nachtragen“ schreiben zuerst eine eigene lokale Operation pro Änderung. Erst die ausdrücklich passende Serverbestätigung entfernt sie. Netzwerkfehler, verlorene Antworten, abgelaufene Anmeldung und Neuladen lassen unbestätigte Operationen erhalten. Serverabrufe legen die lokalen ausstehenden Änderungen über den Serverstand; verspätete Antworten dürfen neuere lokale Änderungen nicht ersetzen. Automatische Wiederholung beim Öffnen, Sichtbarwerden, Online-Ereignis und alle 30 Sekunden bei offenem Fenster; zusätzlich manueller Wiederholungsknopf. Kein Hintergrundversprechen bei geschlossener App. Bei gesperrtem/vollem Gerätespeicher wird der Timer nicht als beendet dargestellt.

Oberfläche: Status unterscheidet „auf diesem Gerät gesichert, noch nicht auf dem Server bestätigt“ und „auf dem Server gespeichert“. Offene Änderungen sind mit ihren Angaben einsehbar. Verwerfen lokaler Entwürfe erfordert ausdrückliche Bestätigung und einen aktuellen Serverabruf; bereits gespeicherte Buchungen werden dabei nicht gelöscht. Objektleitung und Admin können ihre eigenen Buchungen bearbeiten/löschen und ohne KI-Zugang nachtragen. Datum, Beginn, Ende, Tätigkeit, Bemerkung und freiwilliger Dienst sind eingebbar; Zeiten im manuellen Formular gelten für die ausdrücklich angezeigte Gerätezeitzone. Ungültige/zukünftige Zeiträume, mehr als 24 Stunden und Überschneidungen werden abgewiesen. Fremde freigegebene Zeiten bleiben lesbar, Technik ausgeschlossen.

API: Bestehendes PATCH /api/state mit timeChange statt zusätzlicher Serverless Function. Authentifizierter Eigentümer, Versionsvergleich, optimistische atomare Zustandsaktualisierung, interne Operationsbelege und Löschkennzeichen verhindern doppelte Übernahme, stilles Überschreiben paralleler Änderungen und Wiederauftauchen durch alte vollständige Zustandslisten. Belege/Versionsregister werden nie über den normalen State-GET ausgegeben. Allgemeine PUTs neuer Clients verändern die Zeitliste nicht mehr. Bestehender ECG→Organisation-Sender nach bestätigter Mutation unverändert; dort weiterhin kein Löschabgleich, nur konfigurierter Eigentümer. Sprach-/KI-Verarbeitung und deren Konfigurationsblocker unverändert.

Prüfung: Neuer Test time-durable führt echte Timer-/Nachtrags-/Bearbeitungs-/Löschfunktionen und API-Handler mit synthetischem Speicher aus: Offline plus Neuladen, verlorene Antwort nach Commit, idempotente Wiederholung, volle Speicherung, Benutzerwechsel, Konflikte, Rollen, Überschneidungen, Löschkennzeichen, Datenschutz, Folgeänderungen und alte vollständige Clients. time-integration, time-summary, time-voice, time-recording, technician-maintenance, room-weekly und issue-planning bestanden; Syntaxprüfung bestanden. Keine Produktivzeiten als Test angelegt/geändert/gelöscht. Lokale Browseradresse durch Browserumgebung blockiert; synthetische Browser-Testseite ohne Produktivzugriff unter tests/time-durable-browser.html vorbereitet. Veröffentlichung/Browserprüfung zunächst ausstehend.

Grenzen: Keine Rekonstruktion bereits früher verlorener Daten; die Warteschlange beginnt mit dieser Version. Löschen von Browser-/App-Daten vor Übertragung kann lokale Entwürfe weiterhin entfernen. Bei Konflikten werden Entwürfe behalten und müssen geprüft werden. Noch kein echter iPhone-/Offline-Produktivtest. Der frühere technische Verlustrisikobefund wird mit dieser Änderung für die genannten Speicherwege adressiert.


Live bestätigt: PR #23 übernommen, Funktionscommit 55c22458c34015d782ee7831c89ba5b84b8c8bd4. Vorschau und Produktion READY, Produktivalias zugeordnet, Build etwa 18 Sekunden, statisches Frontend ohne Framework. Live-HTML und neue time-save.js erreichbar. Browserprüfung mit tatsächlichen UI-Funktionen auf isolierter synthetischer Testseite bestanden: Objektleitung öffnet manuellen Nachtrag, speichert bei simuliertem Netzausfall, sieht ausstehende Änderung, wiederholt Übertragung mit bestätigtem Status und bearbeitet danach aus der Kalenderwoche die Tätigkeitsbezeichnung erfolgreich. Server und Gerätespeicher dieser Browser-Testseite sind simuliert; kein Zugriff auf Produktivbuchungen. Dauerhaftes Neuladen/verlorene Antwort mit echter Warteschlangenlogik separat im VM-Test geprüft. Deployment-begrenzter Error-/Fatal-Logscan ohne Treffer; kein authentifizierter Produktiv-Schreibtest oder echter iPhone-Test. Monitoring/Drains nicht geprüft. Die oben ausstehende Veröffentlichung ist damit erfolgt.

## Mängel löschen – 24.09.2026

Implementiert: „Löschen“ in Mängelkarten (aktuelle Liste und Archiv) und Detailansicht. Sichtbar/ausführbar nur mit manageIssues, insbesondere Admin und entsprechend berechtigte Objektleitung; Technik bleibt ausgeschlossen. Rückfrage zeigt die konkrete Beschreibung. Entfernen aus der Oberfläche erst nach ausdrücklicher Serverbestätigung; bei Netzwerk-/Serverfehler bleibt der Eintrag sichtbar. Doppelklickschutz und Benutzerwechselprüfung. Nach Erfolg verschwinden der Mangel und seine zugehörige persönliche Planung aus der ECG-App.

Bestehendes PATCH /api/state nimmt deleteIssueId entgegen, prüft Rechte serverseitig und entfernt genau diesen Mangel sowie dessen Planungen aller Benutzer atomar mit Revisionsprüfung. Interner, nicht im State-GET ausgegebener Löschvermerk enthält ursprünglichen Eintrag, Zeit und ausführendes Konto. Wiederholungen sind idempotent; alte vollständige App-Zustände können gelöschte IDs nicht wieder einfügen. Gleichzeitige Änderungen der Mängelliste verhindern veraltete PUTs; nach Löschung eintreffende Planungsänderungen werden abgewiesen. Keine neue Serverless Function. Bereits früher ins Organisationstool übertragene Planungen werden durch diesen ECG-Löschvorgang nicht automatisch entfernt; die bestehende Schnittstelle hat keinen Löschabgleich und bleibt unverändert.

Prüfung: tests/issue-delete.mjs mit tatsächlichem Handler/UI und synthetischem Speicher bestanden: Rechte, Ablehnung/Bestätigung, Netzfehler, genau ein Zieleintrag, Planungsbereinigung, Wiederholung, unsichtbarer Löschvermerk und alte Clients. Bestehende issue-planning, time-durable, technician-maintenance und room-weekly bestanden; Inline-/Modulsyntax geprüft. Keine echten Mängel zu Testzwecken gelöscht. Vorschau und Veröffentlichung ausstehend; kein authentifizierter Produktiv-Löschtest.


Live bestätigt: PR #24 übernommen, Funktionscommit c191c409ff7e9f333524cc3fc856fe80ed144b6a. Vorschau und Produktion READY, Produktivalias zugeordnet, Build etwa 18 Sekunden, statisches Frontend ohne Framework. Live-HTML enthält Löschschaltflächen und Handler. Deployment-begrenzter Error-/Fatal-Logscan ohne Treffer; Monitoring/Drains nicht geprüft. Kein echter Mangel zu Testzwecken gelöscht und kein authentifizierter Produktiv-Löschtest durchgeführt. Die oben ausstehende Veröffentlichung ist damit erfolgt.


## Kalender öffnet bei Heute – 03.10.2026

Implementiert: Die chronologische Veranstaltungsliste behält vergangene und zukünftige Termine, enthält aber einen Heute-Anker nach Europe/Berlin. Beim Öffnen des Kalendertabs wird dieser unter der festen Kopfzeile positioniert. Der Heute-Knopf springt erneut dorthin; Aktualisieren derselben Ansicht hält den Abstand zum Anker und damit die gewählte Scrollposition. Auch ohne heutigen Termin bzw. bei leerer Liste existiert der Anker. Ganztagstermine verwenden ihr Kalenderdatum. Google-Import, Daten und Abnahmelisten unverändert.

Prüfung: tests/calendar-today.mjs bestanden: Berlin-Tageswechsel, Winterzeit, vergangene/aktuelle/zukünftige/leere Listen, erstmaliges Öffnen, manuelles Scrollen über erneutes Rendern, Heute-Knopf sowie Inline-Syntax. Synthetische DOM-Prüfung, kein tatsächlicher iPhone-Test. Veröffentlichung zunächst ausstehend; Live-Nachweis folgt.


Live bestätigt: Funktionscommit 04bb0c36b34d96e00dd770e5a9e4b83b66c1e119, Produktion READY mit Produktivalias, Build etwa 19 Sekunden (statisches HTML/JavaScript, kein Framework). Live-Startseite HTTP 200 und Heute-Anker ausgeliefert. Deployment-begrenzter Error-/Fatal-Logscan ohne Treffer. Monitoring/Drains und echter iPhone-Test nicht geprüft. Die oben ausstehende Veröffentlichung ist erfolgt.


## Diagnose ECG-Zeitübertragung – 04.10.2026

Produktionslogs des Organisationsempfängers zeigen wiederholte POST /api/organization/ecg-sync mit HTTP 503. Der zugehörige veröffentlichte Empfängercode und die Middleware wurden anhand des Produktionscommits gelesen: Die Route ist von der normalen Sitzungsprüfung ausgenommen; ihr expliziter 503-Pfad bedeutet, dass kein aktives app_users-Konto zur übermittelten ownerEmail gefunden wurde. Dies grenzt den Fehler auf die Eigentümerzuordnung ein; ob die E-Mail fehlt, abweicht oder das Konto inaktiv ist, wurde nicht durch Datenbankabgleich bestätigt. Andere Route-Fehler liefern 401 oder 500.

Sendercode auf main geprüft: Synchronisation erfolgt nach API-Speicherungen, direkte SQL-Zeitnachträge lösen sie nicht aus. Kein dauerhafter Hintergrundabgleich oder Löschabgleich vorhanden. Die benötigten Produktions-Konfigurationsnamen sind in Vercel vorhanden; geschützte Werte wurden vom Connector nicht ausgegeben. Der verfügbare Neon-Connector verlangt eine konkrete Projekt-ID und bietet keine Projektauflistung; kein authentifizierter Neon-CLI-Zugang vorhanden. Deshalb keine Prüfung der konkreten Zeitlisten, kein Kontofix und keine Nachübertragung ausgeführt. Kein neuer Funktionsstand veröffentlicht; dies ist ausschließlich ein Diagnose-/Dokumentationsnachtrag.

Nächster Schritt: Projektzuordnung der Produktionsdatenbanken herstellen, konfigurierte Eigentümer-E-Mail mit aktivem Organisationskonto abgleichen, fehlende Quellkennungen idempotent nachübertragen und automatische API-Übertragung Ende-zu-Ende prüfen. Für direkte Datenbanknachträge bleibt zusätzlich ein verlässlicher Abgleich erforderlich. Keine privaten Betriebsdaten oder Zugangsdaten in dieser Dokumentation.


## ECG-Abruf beim Öffnen – 04.10.2026

Implementiert: Organisation wartet in der Wochenübersicht auf einen serverseitigen ECG-Abgleich; die Oberfläche lädt die Zeitliste erst danach. Ein fehlgeschlagener Abruf zeigt eine Fehlermeldung und erhält den bisherigen Datenstand. Serverinstanzen versuchen beim Start ebenfalls den Abgleich der bereits verknüpften Quelle, damit fehlende Einträge nachgetragen werden. Der Abruf verwendet ECG_API_URL und den bestehenden gemeinsamen Synchronisationsschlüssel ausschließlich serverseitig.

ECG ergänzt GET /api/state?organizationExport=1: Bearer-Prüfung vor dem Datenlesen, no-store, nur abgeschlossene Einträge des eindeutig konfigurierten aktiven ECG-Eigentümers, keine anderen Benutzer, laufenden Timer, Fotos oder übrigen App-Daten. Organisation prüft vollständige Zeitliste und externe Kennungen vor dem Schreiben. Wiederholungen sind idempotent; unveränderte Einträge erzeugen keine zusätzlichen Audit-Einträge. Kein Löschabgleich.

Kontozuordnung: exakter aktiver E-Mail-Treffer oder eindeutiger aktiver Eigentümer bereits vorhandener ECG-Importe mit übereinstimmenden externen Quellkennungen. Widersprüchliche oder mehrdeutige Zuordnungen werden abgewiesen; kein Fallback auf den ersten Administrator. Beim angemeldeten Abruf darf nur das verknüpfte Konto importieren. Der bestehende Push nutzt dieselbe Prüfung.

Tatsächlich geprüft: synthetische Node-Prüfungen für Schlüssel, Quellfilter/Datenschutz, aktiven/eindeutigen Eigentümer, historische Zuordnung, widersprüchliche Eigentümer sowie ungültige/doppelte Zeiträume bestanden; ECG-State-Syntax bestanden. Veröffentlichung und Produktionsnachtrag werden anschließend separat verifiziert. Keine privaten Betriebsdaten oder Zugangsdaten dokumentiert.

Produktionsnachweis: Beide Funktionsstände am Produktivalias READY. Organisation-Build einschließlich TypeScript-Prüfung bestanden. Produktiver Instanzstart meldete erfolgreichen ECG-Abgleich; fehlende bzw. geänderte Buchungen wurden übernommen. Node-Integrationstest des tatsächlichen Synchronisationsmoduls mit synthetischer Datenbank bestätigt historische Verknüpfung, Import/Rücklesen, unveränderte Wiederholung ohne doppeltes Audit, Ausschluss fremder Eigentümer und Datenerhalt bei HTTP-Fehler. Der Import liest zur Bestätigung die betroffenen Quellkennungen und Inhalte aus der Empfängerdatenbank zurück. Persönliche Mengen/Zeitinhalte bleiben außerhalb dieser öffentlichen Dokumentation.


## Abschließender Produktionsnachweis – 04.10.2026

Die Funktionsstände mit präziser Zeitstempelprüfung und minimaler ECG-JSONB-Abfrage sind live READY. Produktiver erneuter Abgleich meldet synced und vollständige Rücklese-Verifikation der übertragenen Quellkennungen und Inhalte; unveränderte Wiederholung ohne Änderungen. Regulärer POST /api/organization/ecg-sync ebenfalls HTTP 200 bestätigt. Die zuvor protokollierten Zeitüberschreitungen und die fehlerhafte Date-Objekt-Prüfung wurden korrigiert; der nachfolgende reale Export-/Empfänger-/Datenbanklauf war erfolgreich.

Beim Öffnen/Wechseln/Aktualisieren der Organisationsoberfläche läuft der Abgleich vor dem Laden der Zeitliste; Wochenübersicht berechnet sich danach. Bei Fehler bleibt der bisherige Datenstand erhalten und die Oberfläche zeigt den Fehler. Quellfilter, Bearer-Grenze, Kontozuordnung, Idempotenz und Fehlerverhalten synthetisch geprüft. Kein angemeldeter Browser-/iPhone-Test dieser Oberfläche durchgeführt. Keine privaten Einträge in Git dokumentiert. Dieser letzte Nachtrag ändert ausschließlich Dokumentation.
