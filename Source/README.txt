Aurel • Interactive coach booking demo

Open index.html in Chrome for browser-only reservations or run py -3 server.py and visit http://127.0.0.1:18949/ for shared SQLite inventory on this machine. The Flask-free local server binds only to loopback. Use http://127.0.0.1:18949/#search for the search screen. Leaving private browsing or clearing local data can remove access to your demo tickets.

Switch between Midnight, Garnet and Jade with the colour buttons, arrows or left and right keys. Each coach has its own departure and inventory. Reduced motion preferences skip the drive animation.

Select Find buses or the route in the header. Type a city, alias or state and choose from the matches. Select the departure date and compare services. Scroll or swipe to board, drag to rotate or look around, and select one or more berths and seats. Continue to choose boarding and drop-off points, enter sample passenger names and review the total. My trips lets you open stop maps, print or cancel.

All places are from public data. The site searches a local snapshot, with a maximum of ten named stop choices within 20 km of a place. A stop near a city does not imply service on that route. Distances are straight-line city-to-city calculations. The demo supports trips from 15 to 1,100 km, with generated services, times, fares and sample occupied seats. There is no live operator, payment processing or valid travel entitlement. Some cities lack coverage. The environment selects a representative panorama by destination elevation, shoreline distance and population, varied by coordinates and journey bearing. Use the map links for actual positions.

The editable Three.js sources are main.js, coach3d.js and lettering.js. The booking flow lives in index.html, booking.js, planner.js, network.js and aurel.css. To rebuild the 3D bundle run
npx esbuild main.js --bundle --global-name=Aurel3D --minify --loader:.jpg=dataurl --outfile=coach.js
Windows smoke tests use Python Playwright with Chrome, Pillow and a temporary database. Run py -3 qa.py.

Attribution

Three.js 0.170.0, RoundedBoxGeometry and the Three.js license are included.
Place names, coordinates, population, aliases and elevation from GeoNames cities1000 and admin1CodesASCII (India subset). CC BY 4.0. Names normalized and joined to nearby stops.
https://www.geonames.org/export/
https://creativecommons.org/licenses/by/4.0/
Stops from Bharatlas Intercity Bus Stands, © OpenStreetMap contributors and KSRTC Karnataka intercity GTFS (croyla/ksrtc-gtfs). The adapted geo.js database is available in this package under ODbL 1.0. Names filtered, locations rounded and indexed by distance.
https://bharatlas.com/view/intercity_bus_stands
https://www.openstreetmap.org/copyright
https://opendatacommons.org/licenses/odbl/1-0/
Natural Earth 1:50m coastline, public domain. https://www.naturalearthdata.com/
Panoramas and material maps from Poly Haven, CC0.
https://polyhaven.com/a/secluded_beach
https://polyhaven.com/a/sunset_jhbcentral
https://polyhaven.com/a/highway_bridge_sunset
https://polyhaven.com/a/qwantani_sunset
https://polyhaven.com/a/zwartkops_straight_sunset
https://polyhaven.com/a/pizzo_pernice
https://polyhaven.com/a/kloppenheim_06
https://polyhaven.com/a/asphalt_02
https://polyhaven.com/a/fabric_pattern_07
https://polyhaven.com/a/dark_wood

