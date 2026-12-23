# GeoFS Better MCDU

An Airbus A320-inspired MCDU interface for GeoFS, featuring individual PNG buttons, a custom panel layout, flight-plan integrations and experimental WINCTRL / WinWing physical MCDU support.

**Version:** 1.7.1  
**Repository:** https://github.com/bruh0000-sad2/GeoFS-Better-MCDU

---

## Features

- Airbus A320-inspired MCDU interface.
- Individual transparent PNG button assets.
- Custom movable and resizable MCDU panel.
- Scratchpad and Line Select Keys (LSKs).
- SimBrief flight-plan importing.
- GeoFS native flight-plan importing.
- Random Jobs integration.
- Flight Radar Receiver integration.
- Takeoff speeds (V1, VR and V2).
- Takeoff Callouts integration.
- Experimental WINCTRL / WinWing physical MCDU display output.

## Requirements

- GeoFS running in a desktop browser.
- Violentmonkey or Tampermonkey.
- Internet connection for remote image assets.
- Chrome or Edge for experimental WebHID hardware support.

## Installation

### Install from GitHub

Open the raw userscript:

https://raw.githubusercontent.com/bruh0000-sad2/GeoFS-Better-MCDU/main/GeoFS-Better-MCDU-v1.7.1.user.js

1. Install using Violentmonkey or Tampermonkey.
2. Confirm the installation.
3. Open GeoFS.
4. Reload the page.

### Manual installation

1. Open Violentmonkey.
2. Select Create New Script.
3. Remove the default template.
4. Paste the complete userscript.
5. Save the script.
6. Reload GeoFS.

## Opening the MCDU

After GeoFS loads, use the **GeoFS FMC/MCDU** toolbar button to open the interface.

The panel can be moved and resized. Use the close button to hide it.

## MCDU Interface

The interface is designed around an Airbus-style MCDU layout.

### Controls

| Control | Function |
|---|---|
| LSK 1L–6L | Left line-select keys |
| LSK 1R–6R | Right line-select keys |
| Scratchpad | Text and data entry |
| CLR | Clear scratchpad |
| DIR | Direct-to page |
| PROG | Progress page |
| PERF | Performance page |
| INIT | Initialization page |
| DATA | Data page |
| F-PLN | Flight-plan page |
| RAD NAV | Radio navigation |
| FUEL PRED | Fuel prediction |
| SEC F-PLN | Secondary flight plan |
| ATC COMM | ATC communication |
| MCDU MENU | Main menu |

## INIT Page

The INIT page contains:

| Field | Description |
|---|---|
| FROM/TO | Departure and destination airports |
| FLT NBR | Flight number |
| COST INDEX | Cost index |
| CRZ FL | Cruise flight level |

### Import options

- **RJ JOB:** Import an active Random Jobs flight.
- **SIMBRIEF:** Import the latest SimBrief OFP.
- **GEOFS FP:** Import the native GeoFS flight plan.

## F-PLN Page

Displays the imported flight route and available waypoint information.

Supported sources:

- SimBrief
- GeoFS native flight plan
- Random Jobs, when supported by the available integration

## PERF Page

The takeoff performance section supports:

| Field | Description |
|---|---|
| V1 | Decision speed |
| VR | Rotation speed |
| V2 | Takeoff safety speed |

Enter a speed using the scratchpad and select the corresponding LSK.

These values can be shared with the GeoFS Takeoff Callouts companion userscript.

## DATA Page

The DATA page provides access to available integrations and import functions.

| Option | Function |
|---|---|
| Random Jobs | Import job information |
| SimBrief | Import OFP information |
| GeoFS Flight Plan | Import native route |
| SimBrief Username | Configure account username |

## Random Jobs Integration

The MCDU can read available Random Jobs information.

To use:

1. Install the compatible Random Jobs script.
2. Start or accept a job.
3. Open INIT.
4. Select the Random Jobs import option.

The MCDU attempts to populate the relevant flight information.

## SimBrief Integration

The MCDU supports importing flight information from SimBrief.

1. Generate an OFP on SimBrief.
2. Configure your SimBrief username.
3. Open INIT or DATA.
4. Select the SimBrief import option.

The script attempts to retrieve:

- Departure airport
- Arrival airport
- Flight number
- Cruise level
- Route information

## GeoFS Flight Plan Integration

The MCDU can import waypoints from the native GeoFS flight plan.

1. Load a flight plan in GeoFS.
2. Open the MCDU.
3. Select the GeoFS flight-plan import option.

The script attempts to display the imported route on the F-PLN page.

## ATC COMM and Flight Radar

The ATC COMM page is designed to communicate with the GeoFS Flight Radar Receiver.

Supported information includes:

- Callsign
- Departure airport
- Arrival airport
- Squawk code

The receiver must be installed and available for the integration to work.

## Takeoff Callouts Integration

The MCDU shares V1, VR and V2 values with the companion Takeoff Callouts userscript.

Shared data:

```js
window.GeoFSTakeoffSpeeds
