# Fever Map data
`regions.js` lists the 83 countries (members, people, climate, wealth, airport, port). `geo.js` makes the borders, `pic.py` the wall map picture and the people dots.
Needs `npm i world-atlas topojson-client topojson-simplify three-globe` and Python with numpy, scipy and opencv. Result: `data.json` (goes into `const G=` in fevermap.html) and `map-1.jpg` (give it a new name when it changes).
The game code in fevermap.html is not minified: rules first (`FEVER MAP: rules`), then the map, then the screens.
