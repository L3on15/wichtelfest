// Fragen: [Frage, richtige Antwort, falsch, falsch, falsch]
const QUIZ_KIDS = [
  ['Welche Farbe hat der Mantel vom Weihnachtsmann meistens?', 'Rot', 'Blau', 'Gelb', 'Lila'],
  ['Was stellt man an Weihnachten ins Wohnzimmer?', 'Einen Tannenbaum', 'Eine Palme', 'Einen Apfelbaum', 'Einen Kaktus'],
  ['Wie viele Kerzen hat ein Adventskranz meistens?', '4', '2', '6', '10'],
  ['Welches Tier zieht den Schlitten vom Weihnachtsmann?', 'Rentier', 'Pferd', 'Elefant', 'Kuh'],
  ['Woraus baut man einen Schneemann?', 'Aus Schnee', 'Aus Sand', 'Aus Holz', 'Aus Watte'],
  ['Was hängt am Weihnachtsbaum?', 'Kugeln', 'Socken mit Löchern', 'Zahnbürsten', 'Teller'],
  ['Was bekommt der Schneemann oft als Nase?', 'Eine Karotte', 'Eine Banane', 'Eine Gurke', 'Einen Keks'],
  ['Wann ist Heiligabend?', '24. Dezember', '1. Januar', '6. Juni', '31. Oktober'],
  ['Wie viele Türchen hat ein Adventskalender meistens?', '24', '12', '31', '7'],
  ['Wer bringt am 6. Dezember Süßes in die Stiefel?', 'Der Nikolaus', 'Der Osterhase', 'Die Zahnfee', 'Der Postbote'],
  ['Wo wurde das Jesuskind hingelegt?', 'In eine Krippe', 'In ein Hochbett', 'In einen Koffer', 'In eine Hängematte'],
  ['Was steht oft ganz oben auf dem Baum?', 'Ein Stern', 'Ein Schuh', 'Ein Ball', 'Ein Hut'],
  ['Was backt man in der Adventszeit?', 'Plätzchen', 'Pizza', 'Brezeln aus Eis', 'Pommes'],
  ['Welche Jahreszeit ist an Weihnachten bei uns?', 'Winter', 'Sommer', 'Frühling', 'Herbst'],
  ['Was macht man mit Geschenkpapier?', 'Geschenke einpacken', 'Suppe kochen', 'Zähne putzen', 'Schlitten fahren']
];
const QUIZ_ADULTS = [
  ['Aus welchem Land stammt das Lied „Stille Nacht“?', 'Österreich', 'Deutschland', 'Schweiz', 'England'],
  ['Wie heißen die drei Weisen aus dem Morgenland traditionell?', 'Caspar, Melchior, Balthasar', 'Peter, Paul, Johannes', 'Caspar, Matthias, Lukas', 'Melchior, Gabriel, Michael'],
  ['Welches Gewürz kommt traditionell NICHT in Spekulatius?', 'Safran', 'Zimt', 'Nelke', 'Kardamom'],
  ['Welche Stadt ist für ihre Lebkuchen berühmt?', 'Nürnberg', 'Hamburg', 'Kiel', 'Freiburg'],
  ['Welche Stadt ist für den Christstollen berühmt?', 'Dresden', 'Köln', 'Bremen', 'Mainz'],
  ['Wie heißt das Rentier mit der roten Nase?', 'Rudolph', 'Comet', 'Blitzen', 'Dasher'],
  ['Am wievielten Dezember ist der Barbaratag?', '4.', '6.', '13.', '21.'],
  ['Welche Pflanze hängt man auf, um sich darunter zu küssen?', 'Mistelzweig', 'Stechpalme', 'Efeu', 'Tannenzweig'],
  ['Aus welchem Land kommt der Brauch der Lucia-Feier?', 'Schweden', 'Spanien', 'Portugal', 'Irland'],
  ['Wann feiern viele orthodoxe Kirchen Weihnachten?', '7. Januar', '24. November', '1. Februar', '6. Dezember'],
  ['Wie heißt das Ballett von Tschaikowsky zu Weihnachten?', 'Der Nussknacker', 'Schwanensee', 'Dornröschen', 'Giselle'],
  ['Wer schrieb „Eine Weihnachtsgeschichte“ mit Ebenezer Scrooge?', 'Charles Dickens', 'Mark Twain', 'Astrid Lindgren', 'Theodor Storm'],
  ['Wie viele Sonntage hat die Adventszeit?', '4', '3', '5', 'Je nach Jahr 3 oder 4'],
  ['Wann endet traditionell die katholische Weihnachtszeit?', 'Mit dem Fest Taufe des Herrn', 'Am 26. Dezember', 'An Silvester', 'An Ostern'],
  ['Wie heißt das italienische Weihnachtsgebäck in Kuppelform?', 'Panettone', 'Tiramisu', 'Ciabatta', 'Focaccia']
];
const WORDS_MIME = ['Schneemann bauen', 'Plätzchen ausstechen', 'Geschenk auspacken', 'Baum schmücken', 'Schlitten fahren', 'Schneeballschlacht', 'Rentier', 'Weihnachtsmann im Kamin', 'Kerze auspusten', 'Schlittschuh laufen', 'Engel', 'Baby in der Krippe', 'Adventskalender öffnen', 'Geschenk einpacken', 'Pinguin', 'Flöte spielen', 'Heißen Kakao trinken', 'Schnee schippen', 'Sternsinger', 'Eiszapfen'];
const WORDS_TALK = ['Lebkuchen', 'Christkind', 'Mistelzweig', 'Wunschzettel', 'Glühwein', 'Nussknacker', 'Lametta', 'Krippenspiel', 'Bescherung', 'Weihnachtsmarkt', 'Vanillekipferl', 'Räuchermännchen', 'Nikolausstiefel', 'Christbaumständer', 'Wichteln', 'Schneeflocke', 'Zimtstern', 'Kaminfeuer', 'Weihnachtsgans', 'Lichterkette'];

// Experten-Quiz, Reihenfolge wie die Familienfiguren. Immer: [Frage, richtig, falsch, falsch, falsch]
const EXPERT = [
  { topic: 'Malern', q: [
    ['Welche Farbe entsteht aus Blau und Gelb?', 'Grün', 'Rot', 'Lila', 'Braun'],
    ['Womit streicht man eine große Wand am schnellsten?', 'Farbrolle', 'Zahnbürste', 'Wattestäbchen', 'Löffel'],
    ['Was klebt man ab, damit keine Farbe auf den Fensterrahmen kommt?', 'Die Kanten mit Kreppband', 'Die Augen', 'Den Pinsel', 'Den Farbeimer'],
    ['Was legt man auf den Boden, bevor man streicht?', 'Abdeckfolie', 'Die Bettdecke', 'Zeitungen von morgen', 'Sand'],
    ['Welche Farbe entsteht aus Rot und Weiß?', 'Rosa', 'Orange', 'Grau', 'Türkis'],
    ['Was klebt man oft an die Wand und streicht darüber?', 'Tapete', 'Teppich', 'Backpapier', 'Alufolie']] },
  { topic: 'Zähne & Zahnlabor', q: [
    ['Wie viele Zähne hat ein Kind im Milchgebiss?', '20', '8', '32', '50'],
    ['Wie oft sollte man mindestens am Tag Zähne putzen?', '2-mal', 'Nie', '1-mal pro Woche', '10-mal'],
    ['Wie nennt man den Ersatz, der auf einen kaputten Zahn gesetzt wird?', 'Krone', 'Mütze', 'Helm', 'Deckel'],
    ['Was schließt die Lücke zwischen zwei Zähnen fest?', 'Brücke', 'Tunnel', 'Treppe', 'Zaun'],
    ['Was ist schlecht für die Zähne?', 'Viel Zucker', 'Wasser', 'Zähne putzen', 'Karotten'],
    ['Wie heißt ein Loch im Zahn in der Fachsprache?', 'Karies', 'Krater', 'Kurve', 'Kamin']] },
  { topic: 'Fliegen & Luftwaffe', q: [
    ['Wer steuert ein Flugzeug?', 'Der Pilot', 'Der Kapellmeister', 'Der Förster', 'Der Schaffner'],
    ['Wo starten und landen Flugzeuge?', 'Auf der Start- und Landebahn', 'Im Schwimmbad', 'Auf Bahngleisen', 'Im Wald'],
    ['Wie heißt die Luftstreitkraft der Bundeswehr?', 'Luftwaffe', 'Luftpost', 'Luftschloss', 'Luftbrücke'],
    ['Was hat ein Hubschrauber oben, um zu fliegen?', 'Rotorblätter', 'Segel', 'Räder', 'Flossen'],
    ['Womit kann man aus einem Flugzeug sicher abspringen?', 'Fallschirm', 'Regenschirm', 'Luftballon', 'Bettlaken'],
    ['Wie nennt man den Kontrollturm-Mitarbeiter?', 'Fluglotse', 'Flugkoch', 'Turmwächter', 'Wolkenzähler']] },
  { topic: 'Rathaus & Büro', q: [
    ['Wer leitet eine Stadt oder Gemeinde?', 'Bürgermeister oder Bürgermeisterin', 'Schiedsrichter', 'Kapitän', 'Direktor vom Zoo'],
    ['Wo arbeitet ein Bürgermeister?', 'Im Rathaus', 'Im Leuchtturm', 'Im Kino', 'In der Höhle'],
    ['Was braucht man, um einen Termin nicht zu vergessen?', 'Einen Kalender', 'Einen Kochlöffel', 'Eine Luftpumpe', 'Ein Lineal'],
    ['Was sagt man höflich am Telefon zuerst?', 'Guten Tag und den eigenen Namen', 'Tschüss', 'Nichts', 'Falsch verbunden'],
    ['Was kommt auf einen Brief, damit er verschickt wird?', 'Briefmarke', 'Pflaster', 'Kaugummi', 'Sticker vom Apfel'],
    ['Was bekommt man im Rathaus oder Bürgerbüro?', 'Einen Ausweis', 'Eine Pizza', 'Einen Haarschnitt', 'Ein Haustier']] },
  { topic: 'Fußball', q: [
    ['Wie viele Spieler hat eine Mannschaft auf dem Feld?', '11', '5', '20', '2'],
    ['Wer darf den Ball im Strafraum mit der Hand halten?', 'Der Torwart', 'Der Stürmer', 'Der Trainer', 'Alle'],
    ['Welche Karte bedeutet Platzverweis?', 'Rot', 'Blau', 'Grün', 'Weiß'],
    ['Wie lange dauert ein Profispiel regulär?', '90 Minuten', '10 Minuten', '3 Stunden', '45 Sekunden'],
    ['Wie heißt der Schuss aus elf Metern?', 'Elfmeter', 'Eckball', 'Einwurf', 'Abseits'],
    ['Womit pfeift der Schiedsrichter?', 'Mit einer Pfeife', 'Mit einer Trompete', 'Mit einer Glocke', 'Mit einer Flöte']] },
  { topic: 'Gefühle & Psychologie', q: [
    ['Was zeigt ein Lächeln meistens?', 'Freude', 'Hunger', 'Müdigkeit', 'Zahnweh'],
    ['Was hilft oft, wenn jemand traurig ist?', 'Zuhören', 'Auslachen', 'Wegschauen', 'Schimpfen'],
    ['Welches Organ steuert unsere Gedanken?', 'Das Gehirn', 'Der Magen', 'Die Lunge', 'Das Knie'],
    ['Was braucht das Gehirn, um Gelerntes gut zu speichern?', 'Schlaf', 'Lärm', 'Dauerfernsehen', 'Kälte'],
    ['Wie nennt man es, sich in andere hineinzufühlen?', 'Mitgefühl', 'Muskelkater', 'Fernweh', 'Schluckauf'],
    ['Was beruhigt bei Aufregung?', 'Tief durchatmen', 'Luft anhalten bis man umfällt', 'Schreien', 'Im Kreis rennen']] },
  { topic: 'Feuerwehr', q: [
    ['Welche Nummer ruft man bei Feuer in Deutschland?', '112', '110', '123', '999'],
    ['Womit löscht die Feuerwehr meistens?', 'Wasser', 'Saft', 'Mehl', 'Konfetti'],
    ['Was warnt zu Hause vor Rauch?', 'Rauchmelder', 'Wecker', 'Türklingel', 'Thermometer'],
    ['Was darf man niemals auf brennendes Fett gießen?', 'Wasser', 'Luft', 'Einen Topfdeckel aus Metall', 'Eine Löschdecke'],
    ['Wie heißt die Feuerwehr eines Betriebs?', 'Werkfeuerwehr', 'Spielfeuerwehr', 'Gartenfeuerwehr', 'Postfeuerwehr'],
    ['Was trägt man als Schutz auf dem Kopf?', 'Helm', 'Zylinder', 'Krone', 'Badekappe']] },
  { topic: 'Oma & Opas Küche und Garten', q: [
    ['Auf welchem Baum wachsen Äpfel?', 'Apfelbaum', 'Tannenbaum', 'Palme', 'Eiche'],
    ['Was braucht man für einen Apfelkuchen?', 'Äpfel', 'Gurken', 'Fischstäbchen', 'Senf'],
    ['Wann erntet man die meisten Äpfel?', 'Im Herbst', 'Im Januar', 'Im März', 'Nie'],
    ['Was macht man aus gepressten Äpfeln?', 'Apfelsaft', 'Apfelstein', 'Apfelseife', 'Apfelholz'],
    ['Womit rollt man Plätzchenteig aus?', 'Nudelholz', 'Hammer', 'Besen', 'Schneeschaufel'],
    ['Was braucht eine Pflanze zum Wachsen?', 'Wasser und Licht', 'Limonade', 'Dunkelheit allein', 'Musik allein']] }
];

// Trinkmodus (nur Erwachsene). Bewusst kleine Mengen, keine Shots.
const DRINK_CARDS = [
  'Prost-Runde: Alle Erwachsenen stoßen an und trinken 1 Schluck.',
  'Wer etwas Rotes trägt, trinkt 1 Schluck.',
  'Wer heute schon beim Essen genascht hat, trinkt 1 Schluck.',
  'Die Person mit den lustigsten Socken verteilt 1 Schluck.',
  'Singt gemeinsam eine Zeile „Jingle Bells“. Wer nicht mitsingt, trinkt 1 Schluck.',
  'Wichtel-Regel: Bis zur nächsten Runde sagt niemand „Geschenk“. Sonst 1 Schluck.',
  'Sagt reihum Weihnachtslieder. Wem keins einfällt, trinkt 1 Schluck.',
  'Wasser-Runde: Alle trinken ein paar Schlucke Wasser.',
  'Wer das Geschenkpapier noch nicht fertig hatte, trinkt 1 Schluck.',
  'Kompliment-Runde: Sag deinem linken Nachbarn etwas Nettes oder trink 1 Schluck.'
];
