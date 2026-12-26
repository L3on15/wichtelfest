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

// Mehr Fragen, gleiche Form
QUIZ_KIDS.push(
  ['Wie viele Beine hat ein Rentier?', '4', '2', '6', '8'],
  ['Was trinkt man gern Warmes im Winter?', 'Kakao', 'Eiswasser', 'Eistee', 'Milchshake'],
  ['Wie heißt das Fest am 31. Dezember?', 'Silvester', 'Ostern', 'Fasching', 'Erntedank'],
  ['Was fällt im Winter vom Himmel?', 'Schnee', 'Sand', 'Blätter aus Gold', 'Bonbons'],
  ['Welche Form hat ein Zimtstern?', 'Stern', 'Kreis', 'Dreieck', 'Herz']
);
QUIZ_KIDS.push(['Wer hütete in der Weihnachtsgeschichte die Schafe?', 'Die Hirten', 'Die Piraten', 'Die Ritter', 'Die Bäcker']);
QUIZ_ADULTS.push(
  ['In welcher Stadt wurde Jesus der Bibel nach geboren?', 'Bethlehem', 'Nazareth', 'Jerusalem', 'Jericho'],
  ['Welcher Evangelist erzählt von den Sterndeutern aus dem Osten?', 'Matthäus', 'Markus', 'Lukas', 'Johannes'],
  ['Wie nennt man den 6. Januar?', 'Dreikönigstag', 'Mariä Lichtmess', 'Aschermittwoch', 'Reformationstag'],
  ['Wer komponierte das Weihnachtsoratorium?', 'Johann Sebastian Bach', 'Wolfgang A. Mozart', 'Ludwig van Beethoven', 'Franz Schubert'],
  ['Welches Land schenkt London jedes Jahr den Baum für den Trafalgar Square?', 'Norwegen', 'Schweden', 'Finnland', 'Dänemark'],
  ['Von welcher Band ist „Last Christmas“?', 'Wham!', 'Queen', 'ABBA', 'Take That'],
  ['Was ist Marzipan hauptsächlich?', 'Mandeln und Zucker', 'Haselnuss und Mehl', 'Kokos und Honig', 'Walnuss und Butter'],
  ['An welchem Tag ist die längste Nacht, also die Wintersonnenwende?', '21. oder 22. Dezember', '1. Dezember', '31. Dezember', '6. Januar']
);

// Schwierigere Experten-Fragen (eine davon kommt in jedem Experten-Quiz), Reihenfolge wie EXPERT
const HARD = [
  [['Welche drei Farben nennt man die Grundfarben beim Malen?', 'Rot, Gelb, Blau', 'Grün, Orange, Lila', 'Schwarz, Weiß, Grau', 'Rot, Grün, Braun'],
   ['Was bedeutet die Abkürzung RAL bei Farben vor allem?', 'Ein System für Farbtöne', 'Eine Pinselart', 'Eine Trockenzeit', 'Eine Malerrolle'],
   ['Was trägt man vor dem Anstrich auf stark saugenden Putz auf?', 'Tiefgrund', 'Politur', 'Wachs', 'Silikon'],
   ['Welche Farbe liegt im Farbkreis gegenüber von Rot?', 'Grün', 'Blau', 'Gelb', 'Orange']],
  [['Wie viele bleibende Zähne hat ein Erwachsener mit allen Weisheitszähnen?', '32', '28', '30', '36'],
   ['Wie heißt die härteste Substanz im menschlichen Körper?', 'Zahnschmelz', 'Knochen', 'Dentin', 'Fingernagel'],
   ['Aus welchem Material wird moderner Zahnersatz oft gefräst?', 'Zirkonoxid', 'Gips', 'Acrylglas', 'Kupfer'],
   ['Was wird beim Zahnarzt genommen, damit im Labor ein Modell entstehen kann?', 'Ein Abdruck', 'Ein Röntgenfilm', 'Eine Blutprobe', 'Ein Haar']],
  [['Wann wurde die Bundeswehr-Luftwaffe gegründet (Jahrzehnt)?', '1950er', '1920er', '1970er', '1990er'],
   ['Wie nennt man die Kraft, die ein Flugzeug nach oben trägt?', 'Auftrieb', 'Schub', 'Widerstand', 'Fliehkraft'],
   ['Welches Kampfflugzeug fliegt die Luftwaffe seit den 2000ern?', 'Eurofighter', 'Concorde', 'Spitfire', 'Boeing 747'],
   ['Wie heißt das Messgerät für die Flughöhe?', 'Höhenmesser', 'Tachometer', 'Kompass', 'Thermometer']],
  [['Wie heißt die gewählte Vertretung der Bürger in einer Gemeinde?', 'Gemeinderat', 'Bundesrat', 'Aufsichtsrat', 'Ältestenkreis der Kirche'],
   ['Wofür ist das Standesamt zuständig?', 'Geburten, Ehen, Sterbefälle', 'Autozulassungen', 'Steuererklärungen', 'Baustellenampeln'],
   ['Was bedeutet „Tagesordnung“ bei einer Sitzung?', 'Liste der Themen', 'Putzplan', 'Speisekarte', 'Sitzplan'],
   ['Was bedeutet die Abkürzung „i. A.“ vor einer Unterschrift?', 'im Auftrag', 'im Amt', 'in Ablage', 'ist angekommen']],
  [['Welches Land wurde 2026 Fußball-Weltmeister?', 'Spanien', 'Argentinien', 'Frankreich', 'Brasilien'],
   ['Gegen wen gewann Spanien 2026 das WM-Finale?', 'Argentinien', 'Frankreich', 'England', 'Brasilien'],
   ['Wer schoss das Siegtor im WM-Finale 2026?', 'Ferran Torres', 'Lamine Yamal', 'Lionel Messi', 'Harry Kane'],
   ['Wer ist seit Sommer 2026 Bundestrainer?', 'Jürgen Klopp', 'Julian Nagelsmann', 'Hansi Flick', 'Joachim Löw'],
   ['In welchen Ländern fand die WM 2026 statt?', 'USA, Kanada, Mexiko', 'Katar', 'Spanien und Portugal', 'Deutschland'],
   ['Wie viele Mannschaften spielten bei der WM 2026 mit?', '48', '32', '24', '64'],
   ['Welcher Verein wurde 2026 Deutscher Meister?', 'Bayern München', 'Borussia Dortmund', 'Bayer Leverkusen', 'RB Leipzig']],
  [['Wer gilt als Begründer der Psychoanalyse?', 'Sigmund Freud', 'Albert Einstein', 'Charles Darwin', 'Isaac Newton'],
   ['Wessen Hunde-Versuche machten die klassische Konditionierung berühmt?', 'Iwan Pawlow', 'B. F. Skinner', 'Carl Jung', 'Jean Piaget'],
   ['Wie heißt die Angst vor Spinnen?', 'Arachnophobie', 'Klaustrophobie', 'Agoraphobie', 'Akrophobie'],
   ['Was bedeutet der Placebo-Effekt?', 'Wirkung allein durch die Erwartung', 'Nebenwirkung eines Impfstoffs', 'Gedächtnisverlust', 'Angst vor Ärzten']],
  [['Wofür steht beim Feuerlöscher die Brandklasse F?', 'Speiseöle und -fette', 'Metalle', 'Gase', 'Holz und Papier'],
   ['Welches Gas braucht Feuer aus der Luft?', 'Sauerstoff', 'Stickstoff', 'Helium', 'Neon'],
   ['Wie heißen die drei Dinge im Verbrennungsdreieck?', 'Brennstoff, Sauerstoff, Wärme', 'Holz, Wasser, Luft', 'Funke, Rauch, Asche', 'Gas, Strom, Licht'],
   ['Wofür steht die Abkürzung BMA im Brandschutz?', 'Brandmeldeanlage', 'Brandmeisteramt', 'Bereitschafts-Mannschaft', 'Brandmauer-Abstand']],
  [['Welche Apfelsorte ist als alte, säuerliche Backsorte bekannt?', 'Boskop', 'Kiwi', 'Mirabelle', 'Quitte'],
   ['Wie heißt das Veredeln eines Obstbaums mit einem Zweig noch?', 'Pfropfen', 'Pflügen', 'Jäten', 'Mulchen'],
   ['Welche Tiere sind für die Apfelblüte besonders wichtig?', 'Bienen', 'Maulwürfe', 'Igel', 'Frösche'],
   ['Was gibt man traditionell in den Bratapfel?', 'Nüsse, Rosinen und Zimt', 'Senf und Gurke', 'Käse und Pfeffer', 'Fisch']]
];

const WOULD = ['Wer würde eher heimlich alle Plätzchen aufessen?', 'Wer würde eher beim Geschenke-Einpacken verzweifeln?', 'Wer würde eher unter dem Christbaum einschlafen?', 'Wer würde eher die Geschenke schon vorher suchen?', 'Wer würde eher am lautesten Weihnachtslieder singen?', 'Wer würde eher den Braten anbrennen lassen?', 'Wer würde eher den Weihnachtsmann überlisten?', 'Wer würde eher bei „Mensch ärgere dich nicht“ schummeln?', 'Wer würde eher im Schlafanzug zur Bescherung kommen?', 'Wer würde eher ein Geschenk weiterverschenken?', 'Wer würde eher stundenlang einen Schneemann bauen?', 'Wer würde eher beim Film zuerst weinen?', 'Wer würde eher die letzte Kloßportion holen?', 'Wer würde eher eine Schneeballschlacht anfangen?', 'Wer würde eher vergessen, wo die Geschenke versteckt sind?'];
// Verräter-Spiel: [Kategorie, Wort]
const SPY_WORDS = [['Essen', 'Lebkuchen'], ['Essen', 'Gans'], ['Essen', 'Bratapfel'], ['Getränk', 'Kinderpunsch'], ['Deko', 'Christbaumkugel'], ['Deko', 'Adventskranz'], ['Deko', 'Lichterkette'], ['Figur', 'Schneemann'], ['Figur', 'Nussknacker'], ['Figur', 'Engel'], ['Tier', 'Rentier'], ['Tier', 'Pinguin'], ['Ort', 'Weihnachtsmarkt'], ['Ort', 'Kirche'], ['Ding', 'Schlitten'], ['Ding', 'Adventskalender'], ['Ding', 'Wunschzettel'], ['Ding', 'Kerze']];

// Besonders schwer: nur für die Person, um deren Thema es geht (Reihenfolge wie EXPERT)
const PRO = [
  [['Welche RAL-Nummer hat Reinweiß?', '9010', '9001', '9016', '9005'],
   ['Was ist das Bindemittel einer Silikatfarbe?', 'Kaliwasserglas', 'Acrylharz', 'Leinöl', 'Kalkkasein'],
   ['Wofür steht die Abkürzung WDVS?', 'Wärmedämm-Verbundsystem', 'Wand-Deck-Versiegelung', 'Wasserdichte Verputzschicht', 'Werkstoff-Daten-Verzeichnis'],
   ['Welche Nassabriebklasse nach DIN EN 13300 ist die widerstandsfähigste?', 'Klasse 1', 'Klasse 3', 'Klasse 5', 'Klasse 10'],
   ['Welche Spachtel-Qualitätsstufe bei Gipsplatten ist die höchste?', 'Q4', 'Q1', 'Q2', 'A+']],
  [['Welchen Zahn bezeichnet die FDI-Nummer 33?', 'Unterer linker Eckzahn', 'Oberer rechter Eckzahn', 'Unterer rechter Backenzahn', 'Oberer linker Schneidezahn'],
   ['Welches Gerät ahmt im Labor die Kieferbewegungen nach?', 'Artikulator', 'Parallelometer', 'Pindexgerät', 'Autoklav'],
   ['Wie nennt man die Kaufläche fachlich?', 'Okklusalfläche', 'Mesialfläche', 'Bukkalfläche', 'Apikalfläche'],
   ['Wie heißt eine Teilprothese mit gegossenem Metallgerüst?', 'Modellgussprothese', 'Totalprothese', 'Teleskopbrücke', 'Interimsprothese'],
   ['Wie viele Milchmolaren hat ein vollständiges Milchgebiss?', '8', '4', '12', '6']],
  [['An welchem Standort liegt das Taktische Luftwaffengeschwader 74?', 'Neuburg an der Donau', 'Wittmund', 'Büchel', 'Nörvenich'],
   ['Welchen Beinamen trägt das Taktische Luftwaffengeschwader 71?', 'Richthofen', 'Boelcke', 'Immelmann', 'Steinhoff'],
   ['Welches Flugzeug soll den Tornado in der nuklearen Teilhabe ersetzen?', 'F-35', 'F-16', 'Gripen', 'Rafale'],
   ['Wofür steht „QRA“ bei der Alarmrotte?', 'Quick Reaction Alert', 'Quality Radar Area', 'Queue Runway Access', 'Quiet Rescue Action'],
   ['Wofür steht der Buchstabe Q im NATO-Alphabet?', 'Quebec', 'Queen', 'Quartz', 'Quito']],
  [['Welcher Artikel des Grundgesetzes sichert die kommunale Selbstverwaltung?', 'Artikel 28', 'Artikel 1', 'Artikel 79', 'Artikel 116'],
   ['Wie lange dauert die Amtszeit eines ersten Bürgermeisters in Bayern regulär?', '6 Jahre', '4 Jahre', '5 Jahre', '8 Jahre'],
   ['Was regelt die DIN 5008?', 'Gestaltung von Schreiben und Briefen', 'Aktenvernichtung', 'Büromöbel', 'Fluchtwege'],
   ['Was legt eine Gemeinde mit dem „Hebesatz“ fest?', 'Die Höhe bestimmter Gemeindesteuern', 'Die Zahl der Stadträte', 'Die Gehälter im Rathaus', 'Die Sitzungstermine'],
   ['Wie heißt das Recht, das eine Gemeinde selbst erlässt?', 'Satzung', 'Gesetz', 'Richtlinie der EU', 'Urteil']],
  [['Welches Land wurde 1930 der erste Fußball-Weltmeister?', 'Uruguay', 'Brasilien', 'Italien', 'Argentinien'],
   ['Wer schoss im WM-Finale 2014 das Siegtor?', 'Mario Götze', 'Thomas Müller', 'Miroslav Klose', 'Toni Kroos'],
   ['Welcher Verein wurde 2024 ohne Niederlage Deutscher Meister?', 'Bayer Leverkusen', 'Bayern München', 'VfB Stuttgart', 'Borussia Dortmund'],
   ['Wer gewann die Europameisterschaft 2024?', 'Spanien', 'England', 'Deutschland', 'Frankreich'],
   ['Wie groß ist der Radius des Anstoßkreises?', '9,15 m', '11 m', '7,32 m', '16,5 m']],
  [['Wer gründete 1879 in Leipzig das erste Labor für experimentelle Psychologie?', 'Wilhelm Wundt', 'Sigmund Freud', 'William James', 'Alfred Adler'],
   ['Welcher Faktor gehört NICHT zu den „Big Five“?', 'Intelligenz', 'Offenheit', 'Verträglichkeit', 'Gewissenhaftigkeit'],
   ['Was untersuchte das Milgram-Experiment?', 'Gehorsam gegenüber Autorität', 'Gedächtnis im Schlaf', 'Farbwahrnehmung', 'Spracherwerb'],
   ['Was misst Cronbachs Alpha?', 'Die interne Konsistenz', 'Die Effektstärke', 'Den Intelligenzquotienten', 'Die Reaktionszeit'],
   ['Welche Hirnstruktur ist zentral für das Bilden neuer Erinnerungen?', 'Hippocampus', 'Kleinhirn', 'Hirnstamm', 'Hypophyse']],
  [['Wofür steht die GAMS-Regel?', 'Gefahr erkennen, Absperren, Menschen retten, Spezialkräfte', 'Gerät anlegen, Alarm, Melden, Sichern', 'Gas abdrehen, Atmen, Messen, Spülen', 'Gruppe antreten, Ausrüsten, Marsch, Start'],
   ['Aus wie vielen Personen besteht eine Löschgruppe?', '9', '6', '12', '3'],
   ['Welchen Innendurchmesser hat ein B-Druckschlauch?', '75 mm', '52 mm', '110 mm', '25 mm'],
   ['Welcher Stoff hat die UN-Nummer 1203?', 'Benzin', 'Propan', 'Chlor', 'Ammoniak'],
   ['Wofür steht HLF?', 'Hilfeleistungs-Löschgruppenfahrzeug', 'Hoch-Leistungs-Feuerlöscher', 'Haupt-Lösch-Fahrdienst', 'Hydranten-Lade-Funktion']],
  [['Wie heißt die Lehre von den Obstsorten?', 'Pomologie', 'Podologie', 'Ornithologie', 'Önologie'],
   ['Welches Gas lässt Äpfel und anderes Obst nachreifen?', 'Ethylen', 'Helium', 'Methan', 'Ozon'],
   ['Aus welchem Land stammt der Cox Orange?', 'England', 'Italien', 'Neuseeland', 'Deutschland'],
   ['Welche Pilzkrankheit macht dunkle Flecken auf Äpfeln?', 'Apfelschorf', 'Feuerbrand', 'Mosaikvirus', 'Braunfäule der Kartoffel'],
   ['Was ist Hirschhornsalz in der Weihnachtsbäckerei?', 'Ein Backtriebmittel', 'Ein Gewürz', 'Eine Zuckerart', 'Ein Farbstoff']]
];

// Noch mehr Fragen für den allgemeinen Pool
QUIZ_KIDS.push(
  ['Welche Farbe hat Schnee?', 'Weiß', 'Grün', 'Rot', 'Schwarz'],
  ['Wie heißt der Tag vor dem ersten Weihnachtsfeiertag?', 'Heiligabend', 'Silvester', 'Karfreitag', 'Nikolaustag'],
  ['Was zündet man am Adventskranz an?', 'Kerzen', 'Wunderkerzen aus Schnee', 'Taschenlampen', 'Lagerfeuer'],
  ['Welches Tier kann nicht fliegen, aber gut schwimmen?', 'Pinguin', 'Spatz', 'Adler', 'Taube'],
  ['Wo wohnt der Weihnachtsmann in vielen Geschichten?', 'Am Nordpol', 'In der Wüste', 'Auf dem Mond', 'Im Meer'],
  ['Womit fährt man den verschneiten Berg hinunter?', 'Mit dem Schlitten', 'Mit dem Tretboot', 'Mit dem Fahrstuhl', 'Mit dem Traktor'],
  ['Was zieht man an die Hände, wenn es kalt ist?', 'Handschuhe', 'Socken', 'Mützen', 'Stiefel'],
  ['Wie viele Könige kamen zur Krippe?', '3', '1', '7', '10'],
  ['Was wird aus Schnee, wenn es warm wird?', 'Wasser', 'Sand', 'Stein', 'Glas'],
  ['Wie heißt die Zeit vor Weihnachten?', 'Advent', 'Fastenzeit', 'Ferienzeit', 'Erntezeit']
);
QUIZ_ADULTS.push(
  ['Aus welchem Land stammt der Brauch des Julbocks?', 'Schweden', 'Spanien', 'Griechenland', 'Türkei'],
  ['Wer schrieb das Märchen „Das kleine Mädchen mit den Schwefelhölzern“?', 'Hans Christian Andersen', 'Brüder Grimm', 'Wilhelm Hauff', 'Selma Lagerlöf'],
  ['In welchem Film muss Kevin allein zu Hause bleiben?', 'Kevin – Allein zu Haus', 'Der Grinch', 'Tatsächlich… Liebe', 'Die Geister, die ich rief'],
  ['Wer singt „All I Want for Christmas Is You“?', 'Mariah Carey', 'Whitney Houston', 'Céline Dion', 'Madonna'],
  ['Wie heißt der Weihnachtsmann in den Niederlanden am 5. Dezember?', 'Sinterklaas', 'Père Noël', 'Babbo Natale', 'Joulupukki'],
  ['Welches Gas lässt einen Ballon am Weihnachtsmarkt schweben?', 'Helium', 'Sauerstoff', 'Kohlendioxid', 'Stickstoff'],
  ['Wie viele Zacken hat ein natürlicher Schneekristall meist?', '6', '4', '5', '8'],
  ['Welche Stadt hat den Striezelmarkt?', 'Dresden', 'Nürnberg', 'Stuttgart', 'Aachen'],
  ['Wie heißt das österreichische Schreckwesen, das den Nikolaus begleitet?', 'Krampus', 'Yeti', 'Basilisk', 'Kobold vom Dach'],
  ['An welchem Datum ist Nikolaustag?', '6. Dezember', '11. November', '13. Dezember', '24. November']
);
EXPERT.forEach((t, i) => t.q.push(...[
  [['Womit reinigt man einen Pinsel nach Dispersionsfarbe?', 'Mit Wasser', 'Mit Honig', 'Mit Mehl', 'Gar nicht möglich'], ['Was braucht man, um hohe Wände zu erreichen?', 'Leiter oder Verlängerungsstange', 'Gummistiefel', 'Sonnenbrille', 'Kochtopf']],
  [['Womit putzt man die Zahnzwischenräume?', 'Zahnseide', 'Wattebausch', 'Haarbürste', 'Strohhalm'], ['Wie heißen die ersten Zähne eines Kindes?', 'Milchzähne', 'Käsezähne', 'Sahnezähne', 'Butterzähne']],
  [['Wie heißt der Raum, in dem der Pilot sitzt?', 'Cockpit', 'Kombüse', 'Kajüte', 'Führerstand der Lok'], ['Was braucht ein Flugzeug zum Fliegen an den Seiten?', 'Tragflächen', 'Ruder aus Holz', 'Ketten', 'Kufen']],
  [['Was macht man mit einem Termin, der nicht passt?', 'Verschieben', 'Aufessen', 'Bemalen', 'Ignorieren und schweigen'], ['Womit beglaubigt man oft ein amtliches Schreiben?', 'Stempel und Unterschrift', 'Fingerfarbe', 'Glitzer', 'Aufkleber']],
  [['Wie nennt man den Anstoß von der Seitenlinie mit den Händen?', 'Einwurf', 'Abstoß', 'Freistoß', 'Anpfiff'], ['Was passiert bei zwei Gelben Karten?', 'Platzverweis', 'Ein Tor für den Gegner', 'Nichts', 'Halbzeit']],
  [['Was tut vielen gut, wenn sie gestresst sind?', 'Pause und Bewegung', 'Noch mehr Arbeit', 'Kein Schlaf', 'Streit suchen'], ['Wie nennt man eine starke Angst vor etwas?', 'Phobie', 'Allergie', 'Diät', 'Hobby']],
  [['Welche Farbe haben Feuerwehrautos meistens?', 'Rot', 'Rosa', 'Braun', 'Lila'], ['Was macht man bei dichtem Rauch?', 'Unten bleiben und raus', 'Aufrecht stehen bleiben', 'Sich verstecken', 'Fenster putzen']],
  [['Was steckt in der Mitte eines Apfels?', 'Das Kerngehäuse', 'Ein Stein wie bei der Kirsche', 'Eine Nuss', 'Nichts'], ['Womit macht man Teig süß?', 'Zucker', 'Essig', 'Salz', 'Pfeffer']]
][i]));
HARD.forEach((list, i) => list.push(...[
  [['Welche Farbe entsteht, wenn man Komplementärfarben mischt?', 'Ein trüber Grau-Braun-Ton', 'Reines Weiß', 'Leuchtendes Pink', 'Neongrün'], ['Was bedeutet „deckend“ bei einer Farbe?', 'Der Untergrund scheint nicht durch', 'Sie trocknet nie', 'Sie ist wasserlöslich', 'Sie glänzt stark']],
  [['Wie heißt der Teil des Zahns, der im Kiefer steckt?', 'Wurzel', 'Krone', 'Höcker', 'Schmelz'], ['Was ist ein Implantat?', 'Eine künstliche Zahnwurzel', 'Eine Zahnpasta', 'Ein Röntgenbild', 'Eine Spange']],
  [['Wie heißt der Flugschreiber umgangssprachlich?', 'Blackbox', 'Redbox', 'Flightbook', 'Tacho'], ['Was ist ein Hangar?', 'Eine Flugzeughalle', 'Eine Landebahn', 'Ein Funkturm', 'Ein Tankwagen']],
  [['Wie heißt das schriftliche Ergebnis einer Sitzung?', 'Protokoll', 'Rezept', 'Quittung', 'Fahrplan'], ['Was bedeutet „cc“ bei einer E-Mail?', 'Kopie an weitere Empfänger', 'Sehr dringend', 'Nur für den Chef', 'Anhang fehlt']],
  [['Wie weit ist der Elfmeterpunkt vom Tor entfernt?', '11 Meter', '9 Meter', '16 Meter', '7 Meter'], ['Was ist ein Hattrick?', 'Drei Tore eines Spielers in einem Spiel', 'Drei Gelbe Karten', 'Ein Tor mit dem Kopf', 'Ein Eigentor']],
  [['Wie nennt man Ebbinghaus’ Darstellung, wie schnell wir Gelerntes vergessen?', 'Vergessenskurve', 'Lernleiter', 'Bedürfnispyramide', 'Stresswelle'], ['Was ist eine Intervention in der Psychologie?', 'Eine gezielte Maßnahme zur Veränderung', 'Eine Messung des Gewichts', 'Ein Schlafstadium', 'Eine Art Test ohne Ziel']],
  [['Welche Nummer hat der europaweite Notruf?', '112', '911', '110', '116117'], ['Was zeigt ein Hydrantenschild an?', 'Wo die Wasserentnahme liegt', 'Wo man parken darf', 'Die Hausnummer', 'Eine Gasleitung zum Heizen']],
  [['Welche Apfelsorte ist außen oft knallgrün und sehr sauer?', 'Granny Smith', 'Gala', 'Fuji', 'Red Delicious'], ['Was bedeutet „den Teig gehen lassen“?', 'Ruhen, damit er aufgeht', 'Ihn wegbringen', 'Ihn ausrollen', 'Ihn einfrieren']]
][i]));

WOULD.push('Wer würde eher das Geschenkpapier aufheben und wiederverwenden?', 'Wer würde eher beim Plätzchenbacken die Küche verwüsten?', 'Wer würde eher im Schnee ausrutschen?', 'Wer würde eher um Mitternacht noch Reste essen?', 'Wer würde eher alle mit einem Witz zum Lachen bringen?', 'Wer würde eher das ganze Haus mit Lichterketten zuhängen?', 'Wer würde eher die Fernbedienung nicht hergeben?', 'Wer würde eher ein Haustier mit Mütze verkleiden?', 'Wer würde eher zu spät zum Essen kommen?', 'Wer würde eher beim Wichteln verraten, wen er gezogen hat?');
SPY_WORDS.push(['Essen', 'Plätzchen'], ['Essen', 'Raclette'], ['Essen', 'Marzipan'], ['Essen', 'Mandarine'], ['Getränk', 'Kakao'], ['Deko', 'Mistelzweig'], ['Deko', 'Krippe'], ['Figur', 'Christkind'], ['Figur', 'Nikolaus'], ['Tier', 'Esel'], ['Tier', 'Eisbär'], ['Ort', 'Skipiste'], ['Ort', 'Wohnzimmer'], ['Ding', 'Stiefel'], ['Ding', 'Schneekugel'], ['Ding', 'Geschenkpapier'], ['Ding', 'Wunderkerze'], ['Tätigkeit', 'Bescherung']);
WORDS_MIME.push('Weihnachtsbaum fällen', 'Teig kneten', 'Lametta aufhängen', 'Auf dem Eis ausrutschen', 'Braten anschneiden', 'Weihnachtskarte schreiben', 'Glocke läuten', 'Mandarine schälen', 'Ski fahren', 'Kamin anzünden');
WORDS_TALK.push('Schneekugel', 'Spekulatius', 'Heiligabend', 'Rentierschlitten', 'Christmette', 'Bratapfel', 'Tannenduft', 'Geschenkschleife', 'Adventssonntag', 'Schneepflug');
