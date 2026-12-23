import type en from './en';

export default {
	'site.tagline': 'Erst die Daten sehen, dann im Code zeichnen',
	'site.intro':
		'Baue jedes Diagramm erst von Hand: Spalten auf Position, Farbe und Größe legen, Mark und Skala wählen. Dann zeichnest du dasselbe Diagramm mit echtem matplotlib, seaborn, plotly und Altair direkt im Browser. Jede Seite verlinkt die offizielle Dokumentation.',
	'nav.menu': 'Menü',
	'nav.chapters': 'Kapitel',
	'nav.language': 'Sprache',
	'nav.prev': 'Zurück',
	'nav.next': 'Weiter',
	'nav.showModules': 'Module in {chapter}',
	'theme.toggle': 'Farbschema wechseln',
	'chapter.label': 'Kapitel {n}',
	'chapter.comingSoon': 'Folgt bald',
	'chapter.count': '{n} Module',
	'chapter.countOne': '1 Modul',
	'module.tryThis': 'Probier es aus',
	'module.content': 'Interaktive Erklärung',
	'module.related': 'Verwandte Module',
	'nav.practice': 'Üben',
	'nav.missions': 'Missionen',
	'nav.glossary': 'Glossar',
	'home.glossary':
		'Einen Visualisierungsbegriff nachschlagen: was er bedeutet und wo er erklärt wird.',
	'notFound.title': 'Seite nicht gefunden',
	'notFound.back': 'Zurück zur Startseite',
	'home.missions':
		'Kleine Aufgaben in der Vogelwarte Skerryholm. Dein Diagramm wird daran geprüft, was es zeigt, nicht an seinen Pixeln.',
	'module.docs': 'Dokumentation',
	'docs.reference': 'API-Referenz',
	'docs.guide': 'User Guide',
	'docs.note':
		'Die offizielle Dokumentation (auf Englisch) zu den Bibliotheksversionen, mit denen diese App läuft.',
	'python.show': 'Python-Code',
	'python.copy': 'Kopieren',
	'python.copied': 'Kopiert!',
	'python.note':
		'Echtes Python in deinem Browser (Pyodide). Die Dateien des Datensatzes liegen im Arbeitsverzeichnis, also läuft der Code unverändert auch auf deinem Rechner neben ihnen.',
	'python.reset': 'Code zurücksetzen',
	'python.shortcut': 'Strg + Enter',
	'python.editorLabel': 'Python-Code, bearbeitbar',
	'python.run': 'Im Browser ausführen',
	'python.runAgain': 'Erneut ausführen',
	'python.loading':
		'Python, pandas und matplotlib werden geladen – beim ersten Mal kann das eine Minute dauern …',
	'python.packages': 'Pakete werden geladen (seaborn und plotly beim ersten Gebrauch) …',
	'python.running': 'Wird ausgeführt …',
	'python.output': 'Ausgabe',
	'python.figure': 'Diagramm {n}, gezeichnet von matplotlib',
	'python.error': 'Python hat einen Fehler gemeldet',
	'python.noOutput': 'Der Code lief durch, ohne etwas auszugeben.',
	'nav.builder': 'Diagramm-Baukasten',
	'nav.doctor': 'Diagramm-Doktor',
	'home.builder':
		'Zieh Spalten auf x, y, Farbe und Facetten und bekomm das Diagramm samt Code in vier Bibliotheken.',
	'home.doctor': 'Kaputte Diagramme aus der Vogelwarte: Finde, was täuscht, und repariere es.',
	'placeholder.soon': 'Dieser Teil ist noch im Bau. Zuerst kommen die Kapitel.',
	'python.figureInteractive': 'Diagramm {n}, interaktiv ({lib})',
	'python.figureFailed':
		'Das {lib}-Diagramm ließ sich nicht zeichnen. Prüfe deine Verbindung und starte erneut.'
} satisfies Record<keyof typeof en, string>;
