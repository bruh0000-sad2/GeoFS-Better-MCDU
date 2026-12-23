# GeoFS Better MCDU

Airbus-style **MCDU** (Multipurpose Control and Display Unit) overlay for [GeoFS](https://www.geo-fs.com/), built as a Violentmonkey / Tampermonkey userscript.

It uses the real panel layout PNG and individual transparent button assets from this repository — not CSS-drawn keys.

**Repository:** https://github.com/bruh0000-sad2/GeoFS-Better-MCDU  

**Current script version:** 1.5.1

---

## Table of contents

1. [Requirements](#requirements)
2. [Installation](#installation)
3. [Opening the MCDU](#opening-the-mcdu)
4. [Panel controls](#panel-controls)
5. [How the MCDU works (basics)](#how-the-mcdu-works-basics)
6. [Pages](#pages)
7. [Importing routes](#importing-routes)
8. [ATC COMM & Flight Radar](#atc-comm--flight-radar)
9. [Takeoff speeds (V1 / VR / V2)](#takeoff-speeds-v1--vr--v2)
10. [Optional companions](#optional-companions)
11. [Assets](#assets)
12. [Troubleshooting](#troubleshooting)
13. [Credits](#credits)

---

## Requirements

- A desktop browser (Chrome, Firefox, Edge, etc.)
- [Violentmonkey](https://violentmonkey.github.io/) (recommended) or Tampermonkey
- GeoFS open at `https://www.geo-fs.com/geofs.php` (or the same path on a GeoFS mirror)

**Optional (for full features):**

| Addon / service | What you get |
|-----------------|--------------|
| [Random Jobs](https://github.com/bruh0000-sad2/GeoFS/tree/master/randomJobs) | Import active job origin / destination / flight number into INIT |
| [SimBrief](https://www.simbrief.com/) account | Import latest OFP into INIT / F-PLN **and** push legs into the native GeoFS flight plan |
| Native GeoFS flight plan | Import waypoints already loaded in NAV → Flight plan |
| [GeoFS Flight Radar](https://github.com/seabus0316/GeoFS-flightradar) (SeaBus) | ATC COMM pushes callsign / DEP / ARR / squawk for live radar reporting |
| [Takeoff Callouts](https://github.com/bruh0000-sad2/GeoFS-Takeoff-Callouts) | Audio V1 / ROTATE / V2 from speeds entered on PERF |

---

## Installation

### Option A — Install from GitHub

1. Open the raw userscript URL:
   ```
   https://raw.githubusercontent.com/bruh0000-sad2/GeoFS-Better-MCDU/main/GeoFS-Better-MCDU.user.js
   ```
2. Violentmonkey / Tampermonkey should prompt **Install**.
3. Confirm install, then reload GeoFS.

### Option B — Manual install

1. Open Violentmonkey → **+** (new script).
2. Delete the template.
3. Paste the full contents of `GeoFS-Better-MCDU.user.js`.
4. Save.
5. Reload GeoFS.

> **Important:** Layout and buttons load from GitHub raw URLs. You need network access to `raw.githubusercontent.com` while flying.

---

## Opening the MCDU

1. Load into a flight in GeoFS.
2. Look at the **bottom toolbar** (same bar as NAV, chat, etc.).
3. Click the small button labelled **GeoFS FMC/MCDU**.

The MCDU panel opens over the sim. Click the toolbar button again (or the **✕** on the panel) to close it.

---

## Panel controls

| Action | How |
|--------|-----|
| **Move** | Drag anywhere on the bezel or screen (not on keys) |
| **Resize** | Drag the **bottom-right corner** grip |
| **Close** | Toolbar button or **✕** top-right |
| **Keys** | Click the PNG keys (real images, not CSS shapes) |
| **Keyboard** | With the panel open, letters/numbers can feed the scratchpad (when focus is not in another text field) |

Display style is inspired by an A320 MCDU: dark screen, white titles, green data, cyan for pilot entries, amber for messages / special actions.

---

## How the MCDU works (basics)

This is a **simplified Airbus-style** flow, not a full FMGC.

1. **Scratchpad** — bottom line of the screen. Type with the keypad (or keyboard).
2. **Line Select Keys (LSKs)** — six keys on the left (1L–6L) and six on the right (1R–6R).
3. **Enter data** — type a value in the scratchpad, then press the LSK next to the field you want to fill.
4. **CLR** — clears the last character; with an empty pad it shows `CLR` (Airbus-like). Messages clear on CLR as well.
5. **Page keys** — DIR, PROG, PERF, INIT, DATA, F-PLN, RAD NAV, FUEL PRED, SEC F-PLN, ATC COMM, MCDU MENU, AIRPORT.

Cyan text usually means **you can enter or select** that field.

---

## Pages

### MCDU MENU

Entry page. Use **1L** to open **INIT**.

### INIT

Main preflight page.

| Line | Meaning |
|------|---------|
| **FROM/TO** (1R) | Origin / destination ICAOs (e.g. type `EGLL/LFPG` → 1R) |
| **FLT NBR** (3L) | Flight number |
| **COST INDEX** (4R) | Cost index (manual) |
| **CRZ FL** (5R) | Cruise flight level |
| **4L `<RJ JOB`** | Import active **Random Jobs** flight |
| **5L `<SIMBRIEF`** | Import latest **SimBrief** OFP (also pushes waypoints into GeoFS FP) |
| **6L `<GEOFS FP`** | Import native **GeoFS** flight plan into the MCDU |

### F-PLN

Shows up to six legs at a time from the loaded route (GeoFS / SimBrief / Random Jobs). Use the slew keys to scroll.

### PERF (TAKE OFF)

Enter takeoff speeds:

| LSK | Speed |
|-----|--------|
| **1L** | **V1** |
| **2L** | **VR** (rotate) |
| **3L** | **V2** |

**Example:** type `135` → press **1L** → V1 = 135.  
**CLR** on that LSK clears the speed.

Values are published for the optional Takeoff Callouts script (see below).

### DATA

Import and status page:

| Key | Action |
|-----|--------|
| **2L** | Import Random Jobs |
| **2R** | Import SimBrief |
| **3L** | Import GeoFS flight plan |
| **3R** | Set SimBrief username (type name in scratchpad first) |
| **6L** | Return to MCDU MENU |

Shows current SimBrief user, flight-plan source, and leg count.

### ATC COMM

Links to **GeoFS Flight Radar** (SeaBus). See [ATC COMM & Flight Radar](#atc-comm--flight-radar).

### Other pages

**PROG**, **DIR**, **RAD NAV**, **FUEL PRED**, **SEC F-PLN**, **AIRPORT** are present as basic / placeholder Airbus-style pages for layout and navigation practice. They are not a full systems simulation.

---

## Importing routes

### 1. Random Jobs

1. Install Random Jobs and accept/start a job so `geofs.randomJobs` has a **current flight**.
2. Open MCDU → **INIT**.
3. Press **4L** (`<RJ JOB`).

The MCDU fills **FROM/TO** and **flight number**, and tries to build a simple plan via `generateFlightPlan` into the native GeoFS flight plan when available.

### 2. SimBrief

1. Generate a flight on [SimBrief](https://www.simbrief.com/) (the **latest** OFP is fetched).
2. On **DATA**, type your SimBrief **username** → **3R** (`SET SB USER>`),  
   **or** type the username on **INIT** and press **5L**.
3. Press **5L** on INIT (or **2R** on DATA) to load.

**What happens:**

- MCDU fills origin, destination, flight number, cruise level, and **F-PLN** legs from `navlog.fix`.
- Legs are pushed into the **native GeoFS flight plan** using the same method as the community SimBrief FMC import (`waypointArray` + `refreshWaypoints`).
- Flight Radar fields (DEP / ARR / FLT) are **prefilled** (you still confirm on ATC COMM).

Console on success looks like:

```text
[MCDU] SimBrief navlog fixes: 40 usable wps: 40
[MCDU] GeoFS FP now has 40 waypoints (pushed 40)
```

> Tip: Open **NAV → Flight plan** once after loading so GeoFS initializes the FP UI.

### 3. Native GeoFS flight plan

1. Load a plan in GeoFS (**NAV** → Flight plan — file, paste, or stock tools).
2. MCDU → **INIT** → **6L** (`<GEOFS FP`), or **DATA** → **3L**.

Waypoints are copied from `geofs.flightPlan.waypointArray` into the MCDU **F-PLN** page.

---

## ATC COMM & Flight Radar

Works with [SeaBus GeoFS-flightradar](https://github.com/seabus0316/GeoFS-flightradar) (receiver userscript).

Compatible with SeaBus **GeoFS-flightradar receiver v1.9.7+** (loads `userscript.js` + `radarthing.js` from GitHub).

`window.geofsFlightInfo` fields used:

| Field | Role |
|-------|------|
| `departure` / `arrival` | Required for `confirmed` (SeaBus Save logic) |
| `flightNo` | Required by **radarthing** endpoint to send positions |
| `squawk` | Optional |
| `confirmed` | Set `true` when DEP+ARR are present |

If WebSocket fails, the receiver’s **cannot connect?** button can switch to one-shot **HTTP** mode for the next reload.

### ATC COMM page

| Line / key | Action |
|------------|--------|
| **STATUS** | `RADAR NOT LOADED` / `STANDBY` / `NOT CONFIRMED` / `LINKED / XMIT` |
| **FROM/TO · FLT NBR** | Shown from MCDU or radar |
| **SQUAWK** | Type code → **3L** (or **1L**) |
| **4L `<PUSH TO RADAR`** | Write DEP/ARR/FLT/SQUAWK and set `confirmed` |
| **4R `FETCH FP>`** | Set FROM/TO from first/last GeoFS FP waypoints |
| **3R `OPEN ATC>`** | Opens the ATC screen (https://geofs-flightradar.duckdns.org/) |
| **6L** | Back to MCDU MENU |

### Typical flow

1. Install the Flight Radar **receiver** userscript and reload GeoFS.
2. Load route (SimBrief / RJ / manual INIT).
3. Open **ATC COMM**.
4. Set squawk if needed (optional).
5. Press **4L** until status shows **LINKED / XMIT** (needs DEP + ARR + flight number).
6. If the radar UI shows connection problems, use its **cannot connect?** → HTTP mode (one reload), then push again.

Console:

```text
[MCDU] FlightRadar info → { departure, arrival, flightNo, squawk, confirmed: true, radarLoaded: true }
```

API for other scripts:

```js
geofsMcdu.pushToFlightRadar({ departure, arrival, flightNo, squawk })
geofsMcdu.getFlightRadarInfo()
```

---

## Takeoff speeds (V1 / VR / V2)

1. Open **PERF**.
2. Enter speeds with the keypad and LSKs **1L / 2L / 3L**.
3. The script publishes:

```js
window.GeoFSTakeoffSpeeds = {
  v1: number | null,
  rotate: number | null,  // VR
  vr: number | null,
  v2: number | null,
  source: "GeoFS-Better-MCDU",
  updatedAt: timestamp
};
```

Also:

```js
geofsMcdu.getTakeoffSpeeds()
geofsMcdu.setTakeoffSpeeds(v1, vr, v2)
```

---

## Optional companions

### Takeoff Callouts

- Repo: https://github.com/bruh0000-sad2/GeoFS-Takeoff-Callouts  
- If V1/VR/V2 are set on PERF, they override the jet/turboprop/prop profile defaults.
- Press **K** in GeoFS to open the callouts panel (per that script).

### Flight Radar

- Repo: https://github.com/seabus0316/GeoFS-flightradar  
- Install the **receiver** userscript; it loads the latest reporter from GitHub.
- Press **W** in GeoFS to show/hide the Flight Radar flight-info UI (per that script).
- Use MCDU **ATC COMM** to push the same data without typing in that UI.

---

## Assets

Layout and buttons live under:

```text
FMC_individual_buttons_and_layout/
  layout_with_screen_bezel_no_display.png
  buttons/          ← individual transparent PNGs (LSKs, keypad, page keys, …)
```

Raw base URL used by the script:

```text
https://raw.githubusercontent.com/bruh0000-sad2/GeoFS-Better-MCDU/main/FMC_individual_buttons_and_layout/
```

Do not replace these with CSS-drawn keys if you want the panel to match the art.

---

## Troubleshooting

| Problem | What to try |
|---------|-------------|
| No toolbar button | Confirm the script is enabled and the page URL matches `geofs.php`. Reload once GeoFS fully loads. |
| Blank / missing keys | Check that GitHub raw assets load (network / ad-block). Open the browser console for image errors. |
| Random Jobs **NO ACTIVE JOB** | Accept a job in the Random Jobs UI first; check `geofs.randomJobs?.flight?.getCurrent()` in the console. |
| SimBrief **SB FAIL** / empty route | Username wrong, no recent OFP, or network blocked. Generate a plan on SimBrief, then retry. |
| SimBrief OK in MCDU but no GeoFS map legs | Open **NAV → Flight plan** once, then re-import. Console should show `GeoFS FP now has N waypoints`. |
| GeoFS FP empty on **6L** | Load a plan in the stock NAV flight-plan panel first. |
| ATC **RADAR NOT LOADED** | Install/enable the Flight Radar receiver userscript and reload. |
| ATC **NEED DEP/ARR** | Fill FROM and TO on INIT (or ATC), then **4L**. |
| ATC **OK DEP/ARR — SET FLT** | Set flight number (INIT 3L or ATC 2R), then **4L** again. |
| Flight Radar WS fails | Use receiver **cannot connect?** → HTTP mode, reload once. |
| Buttons look white | Use the latest script (keys are transparent `<div>` overlays). |
| Callouts ignore V speeds | Install Takeoff Callouts v1.6+ and set speeds on **PERF** before the takeoff roll. |

### Console checks

```js
// MCDU present?
window.geofsMcdu

// Random Jobs present?
window.geofs.randomJobs
window.geofs.randomJobs?.flight?.getCurrent()

// Native flight plan?
window.geofs.flightPlan?.waypointArray

// Speeds published for callouts?
window.GeoFSTakeoffSpeeds

// Flight Radar shared object?
window.geofsFlightInfo
window.geofsFlightRadarConfig
```

---

## Credits

- Panel art & button assets: **bruh0000-sad2**
- Random Jobs integration targets the [bruh0000-sad2/GeoFS](https://github.com/bruh0000-sad2/GeoFS) fork (original Random Jobs by TurboMaximus / scitor)
- SimBrief → GeoFS flight-plan push pattern aligned with [scitor fmcImport](https://github.com/scitor/GeoFS/blob/master/fmcImport/fmcImport.user.js)
- Flight Radar bridge: [seabus0316/GeoFS-flightradar](https://github.com/seabus0316/GeoFS-flightradar) (`window.geofsFlightInfo`)
- SimBrief data via the public OFP fetch API
- GeoFS by [AeroDynamics](https://www.geo-fs.com/)

---

## License / notes

This is a community overlay for personal use in GeoFS. It is **not** an official Airbus or GeoFS product. Flight-plan, job, and radar integrations are best-effort and depend on third-party scripts and APIs being available.
