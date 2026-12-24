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
