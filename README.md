# 3d-bus-booking

**Aurel — Interactive 3D Bus Booking**

A browser-based booking concept by Adarsh Nule. Choose a coach, scroll through the door into the cabin, explore both decks and select seats or sleeper berths.

## Features

- Midnight, Garnet and Jade coaches with animated vehicle and 3D lettering changes.
- Exterior-to-cabin camera travel, berth inspection and seat selection.
- Searchable Indian cities, departure comparison, boarding and drop-off choices.
- Passenger forms, demo confirmation and ticket cancellation.
- Responsive controls and reduced-motion support.

## Run the website

For a static demo, run **node build-static.mjs** and serve **dist** with a local web server. The static version stores demo tickets in the current browser.

For shared local inventory on Windows, run **Start Aurel.cmd** and visit **http://127.0.0.1:18949/**. This starts the standard-library Python server in Source. Keep that terminal open while using it. Local reservations are stored in an ignored SQLite database.

## Deploy the static demo

Import this repository into Vercel with the repository root as the project root. Select **Other**, leave overrides off and use the settings in the repository. No environment variables or database are needed. Each browser has independent demo inventory. The included vercel.json runs **node build-static.mjs** and publishes **dist**. A Netlify configuration is also included.

The static build copies nine explicit website files into dist. Python scripts, databases, checks, exports and source material inputs are excluded from that output.

[See Vercel project configuration](https://vercel.com/docs/project-configuration).

## Develop and verify

Editable files are in Source. Source/README.txt includes the Three.js bundle rebuild command and the data and asset credits.

Run **py -3 Source/qa.py** for the local-server booking checks. Run **node build-static.mjs** followed by **py -3 verify_static.py** for a static deployment check. The browser tests require Chrome, Python Playwright and Pillow.

Run **py -3 pack.py** to generate the standalone offline HTML and website source ZIP in Exports.

## Scope and credits

Fares, departures and occupancy are simulated. This concept does not issue travel tickets or process payments. Backgrounds are representative regional panoramas. Three.js, GeoNames, OpenStreetMap-derived stop data and Poly Haven material credits are in Source/README.txt and Source/THREE-LICENSE.txt.

This repository contains the booking website. Reel production, videos, render frames and earlier builds are kept in separate local folders outside this Git repository.

## Code & contact

**Request code on Instagram** opens [@swe_adarsh_nule](https://www.instagram.com/swe_adarsh_nule/). Visitors can DM **BUS** to request the project files. The creator shares the files manually.

Edit the two optional settings at the top of [creator.js](Source/creator.js) before publishing. Use public links only. Leave a setting empty to show “Coming soon”.

- `supportURL` opens your optional coffee or tip page.
- `contactURL` opens a business profile or a `mailto:` link for custom development.

Use an HTTPS link for your tip page. The site opens that page directly and does not collect payment details.

On the published HTTPS site, **Code & contact → Copy demo link** copies the current website address without its query or fragment. Use that address for demo requests.

Rebuild the static site with `node build-static.mjs` after editing these settings. Run `py -3 pack.py` to refresh the offline export.
