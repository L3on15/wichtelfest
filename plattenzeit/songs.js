// Jahr|Interpret|Titel
const SONGS = `
1958|Chuck Berry|Johnny B. Goode
1961|Ben E. King|Stand by Me
1963|The Ronettes|Be My Baby
1965|The Rolling Stones|Satisfaction
1966|The Beach Boys|Good Vibrations
1967|Louis Armstrong|What a Wonderful World
1968|The Beatles|Hey Jude
1969|David Bowie|Space Oddity
1970|The Jackson 5|I Want You Back
1971|John Lennon|Imagine
1972|Stevie Wonder|Superstition
1973|Roy Black|Schön ist es auf der Welt zu sein
1974|ABBA|Waterloo
1975|Queen|Bohemian Rhapsody
1976|Boney M.|Daddy Cool
1977|Bee Gees|Stayin' Alive
1978|Village People|Y.M.C.A.
1979|Michael Jackson|Don't Stop 'Til You Get Enough
1980|AC/DC|Back in Black
1981|Soft Cell|Tainted Love
1982|Nena|99 Luftballons
1982|Toto|Africa
1983|The Police|Every Breath You Take
1984|Wham!|Last Christmas
1984|Alphaville|Forever Young
1985|a-ha|Take On Me
1986|Europe|The Final Countdown
1987|Rick Astley|Never Gonna Give You Up
1987|Whitney Houston|I Wanna Dance with Somebody
1988|Bobby McFerrin|Don't Worry Be Happy
1989|Madonna|Like a Prayer
1990|Vanilla Ice|Ice Ice Baby
1990|Matthias Reim|Verdammt, ich lieb' dich
1991|Nirvana|Smells Like Teen Spirit
1992|Die Fantastischen Vier|Die da
1993|Haddaway|What Is Love
1994|Mariah Carey|All I Want for Christmas Is You
1995|Coolio|Gangsta's Paradise
1996|Spice Girls|Wannabe
1996|Los Del Rio|Macarena
1997|Aqua|Barbie Girl
1998|Cher|Believe
1999|Lou Bega|Mambo No. 5
2000|Anton feat. DJ Ötzi|Anton aus Tirol
2000|Britney Spears|Oops!... I Did It Again
2001|Kylie Minogue|Can't Get You Out of My Head
2002|Eminem|Lose Yourself
2003|OutKast|Hey Ya!
2003|The White Stripes|Seven Nation Army
2004|Juli|Perfekte Welle
2005|Tokio Hotel|Durch den Monsun
2006|Gnarls Barkley|Crazy
2007|Rihanna|Umbrella
2008|Peter Fox|Haus am See
2009|The Black Eyed Peas|I Gotta Feeling
2010|Lena|Satellite
2011|Adele|Rolling in the Deep
2012|PSY|Gangnam Style
2013|Pharrell Williams|Happy
2013|Helene Fischer|Atemlos durch die Nacht
2014|Mark Ronson|Uptown Funk
2015|Namika|Lieblingsmensch
2016|The Chainsmokers|Closer
2017|Ed Sheeran|Shape of You
2018|Lady Gaga|Shallow
2019|The Weeknd|Blinding Lights
2020|Dua Lipa|Levitating
2021|The Kid LAROI|Stay
2022|Harry Styles|As It Was
2023|Miley Cyrus|Flowers
2024|Sabrina Carpenter|Espresso`.trim().split('\n').map(l => { const [y, a, t] = l.split('|'); return { y: +y, a, t }; });
