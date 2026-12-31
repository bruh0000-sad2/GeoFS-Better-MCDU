// ==UserScript==
// @name         GeoFS Better MCDU (Airbus-style)
// @namespace    https://github.com/bruh0000-sad2/GeoFS-Better-MCDU
// @version      2.2.1
// @description  A320-faithful GeoFS MCDU — correct colour model (white/cyan/green/amber), fully interactive INIT/PERF/F-PLN/DIR/PROG/RAD NAV, SimBrief navlog → native FP, COM, WINCTRL.
// @author       bruh0000-sad2 + community
// @homepageURL  https://github.com/bruh0000-sad2/GeoFS-Better-MCDU
// @supportURL   https://github.com/bruh0000-sad2/GeoFS-Better-MCDU/issues
// @downloadURL  https://raw.githubusercontent.com/bruh0000-sad2/GeoFS-Better-MCDU/main/GeoFS-Better-MCDU.user.js
// @updateURL    https://raw.githubusercontent.com/bruh0000-sad2/GeoFS-Better-MCDU/main/GeoFS-Better-MCDU.user.js
// @match        https://www.geo-fs.com/geofs.php*
// @match        https://*.geo-fs.com/geofs.php*
// @match        https://geo-fs.com/geofs.php*
// @run-at       document-end
// @grant        GM_xmlhttpRequest
// @grant        unsafeWindow
// @connect      skyvector.com
// @connect      raw.githubusercontent.com
// @connect      davidmegginson.github.io
// @icon         https://www.google.com/s2/favicons?sz=64&domain=geo-fs.com
// ==/UserScript==

(function () {
  "use strict";

  // ---------------------------------------------------------------------------
  // Asset base (your GitHub raw assets)
  // ---------------------------------------------------------------------------
  const ASSET_BASE =
    "https://raw.githubusercontent.com/bruh0000-sad2/GeoFS-Better-MCDU/main/FMC_individual_buttons_and_layout/";
  const LAYOUT_URL = ASSET_BASE + "layout_with_screen_bezel_no_display.png";
  const BTN = (name) => ASSET_BASE + "buttons/" + name;

  // Layout image is 648 x 1000. Panel is scaled to this aspect ratio.
  const LAYOUT_W = 648;
  const LAYOUT_H = 1000;

  // Transparent display hole in the layout (measured from the PNG)
  const SCREEN = { left: 102, top: 62, right: 544, bottom: 442 };
  const SCREEN_W = SCREEN.right - SCREEN.left; // ~442
  const SCREEN_H = SCREEN.bottom - SCREEN.top; // ~380

  // ---------------------------------------------------------------------------
  // Button layout map — EXACT pixel holes measured from
  // layout_with_screen_bezel_no_display.png (648×1000, transparent cutouts).
  // 74 holes ↔ 74 button assets.
  // ---------------------------------------------------------------------------
  const BUTTONS = [
    // --- Line Select Keys (measured holes) ---
    { id: "LSK1L", file: "LSK_left_01.png", left: 13, top: 124, w: 48, h: 36, action: "lsk", arg: "1L" },
    { id: "LSK2L", file: "LSK_left_02.png", left: 13, top: 174, w: 48, h: 36, action: "lsk", arg: "2L" },
    { id: "LSK3L", file: "LSK_left_03.png", left: 13, top: 225, w: 48, h: 36, action: "lsk", arg: "3L" },
    { id: "LSK4L", file: "LSK_left_04.png", left: 13, top: 276, w: 48, h: 36, action: "lsk", arg: "4L" },
    { id: "LSK5L", file: "LSK_left_05.png", left: 13, top: 327, w: 48, h: 36, action: "lsk", arg: "5L" },
    { id: "LSK6L", file: "LSK_left_06.png", left: 13, top: 378, w: 48, h: 36, action: "lsk", arg: "6L" },

    { id: "LSK1R", file: "LSK_right_01.png", left: 588, top: 124, w: 48, h: 36, action: "lsk", arg: "1R" },
    { id: "LSK2R", file: "LSK_right_02.png", left: 588, top: 174, w: 48, h: 36, action: "lsk", arg: "2R" },
    { id: "LSK3R", file: "LSK_right_03.png", left: 588, top: 225, w: 48, h: 36, action: "lsk", arg: "3R" },
    { id: "LSK4R", file: "LSK_right_04.png", left: 588, top: 276, w: 48, h: 36, action: "lsk", arg: "4R" },
    { id: "LSK5R", file: "LSK_right_05.png", left: 588, top: 327, w: 48, h: 36, action: "lsk", arg: "5R" },
    { id: "LSK6R", file: "LSK_right_06.png", left: 588, top: 378, w: 48, h: 36, action: "lsk", arg: "6R" },

    // --- Page / function row 1 (y=486) ---
    { id: "DIR", file: "DIR.png", left: 65, top: 486, w: 69, h: 50, action: "page", arg: "DIR" },
    { id: "PROG", file: "PROG.png", left: 144, top: 486, w: 69, h: 50, action: "page", arg: "PROG" },
    { id: "PERF", file: "PERF.png", left: 223, top: 486, w: 69, h: 50, action: "page", arg: "PERF" },
    { id: "INIT", file: "INIT.png", left: 302, top: 486, w: 69, h: 50, action: "page", arg: "INIT" },
    { id: "DATA", file: "DATA.png", left: 381, top: 486, w: 69, h: 50, action: "page", arg: "DATA" },
    { id: "BLANK_TOP", file: "blank_top.png", left: 460, top: 486, w: 69, h: 50, action: "noop" },
    { id: "BRT", file: "BRT.png", left: 540, top: 486, w: 69, h: 50, action: "brt" },

    // --- Page / function row 2 (y=541) ---
    { id: "FPLN", file: "F-PLN.png", left: 65, top: 541, w: 69, h: 48, action: "page", arg: "F-PLN" },
    { id: "RADNAV", file: "RAD_NAV.png", left: 144, top: 541, w: 69, h: 48, action: "page", arg: "RAD NAV" },
    { id: "FUELPRED", file: "FUEL_PRED.png", left: 223, top: 541, w: 69, h: 48, action: "page", arg: "FUEL PRED" },
    { id: "SECFPLN", file: "SEC_F-PLN.png", left: 302, top: 541, w: 69, h: 48, action: "page", arg: "SEC F-PLN" },
    { id: "ATCCOMM", file: "ATC_COMM.png", left: 381, top: 541, w: 69, h: 48, action: "page", arg: "ATC COMM" },
    { id: "MCDUMENU", file: "MCDU_MENU.png", left: 460, top: 541, w: 69, h: 48, action: "page", arg: "MCDU MENU" },
    { id: "DIM", file: "DIM.png", left: 540, top: 541, w: 51, h: 49, action: "dim" },

    // --- Left column: AIRPORT + blanks + arrows ---
    { id: "AIRPORT", file: "AIRPORT.png", left: 65, top: 594, w: 71, h: 48, action: "page", arg: "AIRPORT" },
    { id: "ARROW_UP", file: "arrow_up.png", left: 145, top: 594, w: 69, h: 48, action: "slew", arg: "up" },
    { id: "BLANK_LOWER", file: "blank_lower.png", left: 65, top: 647, w: 71, h: 48, action: "noop" },
    { id: "ARROW_DOWN", file: "arrow_down.png", left: 145, top: 647, w: 70, h: 48, action: "slew", arg: "down" },
    { id: "ARROW_LEFT", file: "arrow_left.png", left: 65, top: 699, w: 71, h: 49, action: "slew", arg: "left" },
    { id: "ARROW_RIGHT", file: "arrow_right.png", left: 145, top: 699, w: 70, h: 49, action: "slew", arg: "right" },

    // --- Alpha keypad (5 columns, y=626…) ---
    { id: "A", file: "A.png", left: 264, top: 626, w: 48, h: 48, action: "char", arg: "A" },
    { id: "B", file: "B.png", left: 329, top: 626, w: 48, h: 48, action: "char", arg: "B" },
    { id: "C", file: "C.png", left: 394, top: 626, w: 48, h: 48, action: "char", arg: "C" },
    { id: "D", file: "D.png", left: 459, top: 626, w: 48, h: 48, action: "char", arg: "D" },
    { id: "E", file: "E.png", left: 524, top: 626, w: 48, h: 48, action: "char", arg: "E" },

    { id: "F", file: "F.png", left: 264, top: 687, w: 48, h: 48, action: "char", arg: "F" },
    { id: "G", file: "G.png", left: 329, top: 687, w: 48, h: 48, action: "char", arg: "G" },
    { id: "H", file: "H.png", left: 394, top: 687, w: 48, h: 48, action: "char", arg: "H" },
    { id: "I", file: "I.png", left: 459, top: 687, w: 48, h: 48, action: "char", arg: "I" },
    { id: "J", file: "J.png", left: 524, top: 687, w: 48, h: 48, action: "char", arg: "J" },

    { id: "K", file: "K.png", left: 264, top: 748, w: 48, h: 48, action: "char", arg: "K" },
    { id: "L", file: "L.png", left: 329, top: 748, w: 48, h: 48, action: "char", arg: "L" },
    { id: "M", file: "M.png", left: 394, top: 748, w: 48, h: 48, action: "char", arg: "M" },
    { id: "N", file: "N.png", left: 459, top: 748, w: 48, h: 48, action: "char", arg: "N" },
    { id: "O", file: "O.png", left: 524, top: 748, w: 48, h: 48, action: "char", arg: "O" },

    { id: "P", file: "P.png", left: 264, top: 809, w: 48, h: 48, action: "char", arg: "P" },
    { id: "Q", file: "Q.png", left: 329, top: 809, w: 48, h: 48, action: "char", arg: "Q" },
    { id: "R", file: "R.png", left: 394, top: 809, w: 48, h: 48, action: "char", arg: "R" },
    { id: "S", file: "S.png", left: 459, top: 809, w: 48, h: 48, action: "char", arg: "S" },
    { id: "T", file: "T.png", left: 524, top: 809, w: 48, h: 48, action: "char", arg: "T" },

    { id: "U", file: "U.png", left: 264, top: 870, w: 48, h: 48, action: "char", arg: "U" },
    { id: "V", file: "V.png", left: 329, top: 870, w: 48, h: 48, action: "char", arg: "V" },
    { id: "W", file: "W.png", left: 394, top: 870, w: 48, h: 48, action: "char", arg: "W" },
    { id: "X", file: "X.png", left: 459, top: 870, w: 48, h: 48, action: "char", arg: "X" },
    { id: "Y", file: "Y.png", left: 524, top: 870, w: 48, h: 48, action: "char", arg: "Y" },

    { id: "Z", file: "Z.png", left: 266, top: 928, w: 47, h: 50, action: "char", arg: "Z" },
    { id: "SLASH", file: "slash.png", left: 331, top: 928, w: 47, h: 50, action: "char", arg: "/" },
    { id: "SP", file: "SP.png", left: 396, top: 928, w: 47, h: 50, action: "char", arg: " " },
    { id: "OVFY", file: "OVFY.png", left: 461, top: 928, w: 47, h: 50, action: "ovfy" },
    { id: "CLR", file: "CLR.png", left: 526, top: 928, w: 47, h: 50, action: "clr" },

    // --- Numeric keypad (3 columns, left of alpha) ---
    { id: "7", file: "7.png", left: 76, top: 765, w: 44, h: 44, action: "char", arg: "7" },
    { id: "8", file: "8.png", left: 139, top: 765, w: 44, h: 44, action: "char", arg: "8" },
    { id: "9", file: "9.png", left: 202, top: 765, w: 44, h: 44, action: "char", arg: "9" },

    { id: "4", file: "4.png", left: 76, top: 816, w: 44, h: 44, action: "char", arg: "4" },
    { id: "5", file: "5.png", left: 139, top: 816, w: 44, h: 44, action: "char", arg: "5" },
    { id: "6", file: "6.png", left: 202, top: 816, w: 44, h: 44, action: "char", arg: "6" },

    { id: "1", file: "1.png", left: 76, top: 867, w: 44, h: 44, action: "char", arg: "1" },
    { id: "2", file: "2.png", left: 139, top: 867, w: 44, h: 44, action: "char", arg: "2" },
    { id: "3", file: "3.png", left: 202, top: 867, w: 44, h: 44, action: "char", arg: "3" },

    { id: "DOT", file: "decimal.png", left: 76, top: 918, w: 44, h: 44, action: "char", arg: "." },
    { id: "0", file: "0.png", left: 139, top: 918, w: 44, h: 44, action: "char", arg: "0" },
    { id: "PM", file: "plus_minus.png", left: 202, top: 918, w: 44, h: 44, action: "plusminus" },
  ];

  // ---------------------------------------------------------------------------
  // MCDU state & pages (basic simulated Airbus pages)
  // ---------------------------------------------------------------------------
  const state = {
    open: false,
    page: "MCDU MENU",
    scratchpad: "",
    message: "",
    brightness: 1.0,
    // PERF TAKE OFF (A320) — shared with Takeoff Callouts userscript
    v1: null,
    vr: null,
    v2: null,
    perfPhase: "TAKE OFF", // TAKE OFF | CLB | CRZ | DES | APPR | GA
    toShift: "",
    flaps: "",
    ths: "",
    flexTemp: "",
    transAlt: "-----",
    thrRed: "-----",
    acc: "-----",
    engOutAcc: "-----",
    // RAD NAV
    vor1: "---.-",
    vor1Crs: "---",
    vor2: "---.-",
    vor2Crs: "---",
    ils: "---.-",
    ilsCrs: "---",
    adf1: "----",
    adf2: "----",
    // INIT page selector: INIT key toggles between INIT A and INIT B.
    initPage: "A",
    initB: { zfw: "---.-", zfwcg: "--.-", block: "--.-", taxi: "0.2", trip: "--.-", routeRsv: "5.0", final: "--.-", minDest: "--.-", altn: "--.-", extra: "--.-" },
    // INIT fields
    from: "----",
    to: "----",
    coRoute: "--------",
    altn: "----",
    fltNbr: "------",
    costIndex: "---",
    crzFl: "-----",
    crzTemp: "---",
    tropo: "36090",
    gndTemp: "---",
    wind: "HD000/000",
    // INIT FUEL PRED page — editable scratchpad fields (A320-style)
    fuelPred: {
      taxi: "0.2", zfw: "---.-", zfwcg: "--.-", trip: "--.-", tripTime: "----",
      block: "--.-", reserve: "5.0", altn: "--.-", altnTime: "----",
      final: "--.-", finalTime: "0030", tripWind: "HD000", minDest: "--.-", extra: "--.-", extraTime: "----"
    },
    // SimBrief
    simbriefUser: localStorage.getItem("geofsMcduSimbriefUser") || "",
    dispatchSource: localStorage.getItem("geofsMcduDispatchSource") || "SIMBRIEF",
    squawk: localStorage.getItem("geofsMcduSquawk") || "2000",
    // Flight plan legs shown on F-PLN
    fpln: [
      { name: "PRESENT POS", time: "", spd: "", alt: "", lat: null, lon: null },
    ],
    fplnScroll: 0,
    secFpln: [],
    secFplnScroll: 0,
    dirTarget: "",
    fplnSource: "—", // "GeoFS" | "SimBrief" | "RandomJobs" | "—"
    comAirports: [],
    comSelectedAirport: null,
    comFrequencies: [],
    comLoading: false,
    maintenancePage: "INDEX",
    maintenanceTest: "READY",
  };


  // ---------------------------------------------------------------------------
  // External links: GeoFS flight plan, SimBrief, Random Jobs (bruh0000-sad2 fork)
  // ---------------------------------------------------------------------------
  function getRandomJobs() {
    const g = getGeoFSGlobal();
    return g && g.randomJobs ? g.randomJobs : null;
  }

  function getGeofsFlightPlan() {
    // Prefer page-world geofs (Tampermonkey sandbox); fall back to window.
    const g = getGeoFSGlobal();
    if (g && g.flightPlan) return g.flightPlan;
    try {
      if (typeof unsafeWindow !== "undefined" && unsafeWindow.geofs && unsafeWindow.geofs.flightPlan) {
        return unsafeWindow.geofs.flightPlan;
      }
    } catch (_) {}
    return window.geofs && window.geofs.flightPlan ? window.geofs.flightPlan : null;
  }

  /** Resolve ICAO / ident to {lat,lon} from GeoFS mainAirportList (and similar). */
  function resolveIdentCoords(ident) {
    const code = String(ident || "").trim().toUpperCase();
    if (!code || code === "PRESENT POS" || code === "----") return null;
    const g = getGeoFSGlobal();
    if (!g) return null;

    const lists = [g.mainAirportList, g.airportList, g.airports];
    for (const list of lists) {
      if (!list) continue;
      const ap = list[code] || list[code.toLowerCase()];
      if (!ap) continue;
      // GeoFS airports are often [lat, lon, ...] or {lat, lon} / {0,1}
      let lat = null, lon = null;
      if (Array.isArray(ap)) {
        lat = Number(ap[0]);
        lon = Number(ap[1]);
      } else if (typeof ap === "object") {
        lat = Number(ap.lat != null ? ap.lat : ap[0]);
        lon = Number(ap.lon != null ? ap.lon : ap[1]);
      }
      if (Number.isFinite(lat) && Number.isFinite(lon) && Math.abs(lat) <= 90 && Math.abs(lon) <= 180) {
        return { lat, lon };
      }
    }
    return null;
  }

  /** Ensure each leg has lat/lon when possible (airport ICAO lookup). */
  function enrichWaypointsWithCoords(wps) {
    return (wps || []).map((w) => {
      const out = {
        ident: String(w.ident || w.name || "FIX").toUpperCase().slice(0, 12),
        name: String(w.name || w.ident || "FIX").toUpperCase().slice(0, 12),
        lat: w.lat != null && Number.isFinite(Number(w.lat)) ? Number(w.lat) : null,
        lon: w.lon != null && Number.isFinite(Number(w.lon)) ? Number(w.lon) : null,
        alt: w.alt,
        spd: w.spd,
        type: w.type || "FIX",
      };
      if (out.lat == null || out.lon == null) {
        const resolved = resolveIdentCoords(out.ident);
        if (resolved) {
          out.lat = resolved.lat;
          out.lon = resolved.lon;
        }
      }
      return out;
    });
  }

  /** SeaBus GeoFS-flightradar — UI lives in the page DOM; JS state may be sandboxed */

  function frDom() {
    return {
      dep: document.getElementById("depInput"),
      arr: document.getElementById("arrInput"),
      flt: document.getElementById("fltInput"),
      sqk: document.getElementById("sqkInput"),
      save: document.getElementById("saveBtn"),
      fetch: document.getElementById("fetchPlanBtn"),
      divert: document.getElementById("divertBtn"),
      help: document.getElementById("fr-cannot-connect-btn"),
    };
  }

  function isFlightRadarLoaded() {
    if (window.geofsFlightRadarConfig) return true;
    const info = window.geofsFlightInfo;
    if (info && typeof info === "object" && !info.__mcduStub) return true;
    const d = frDom();
    if (d.save && (d.dep || d.arr)) return true;
    if (d.help) return true;
    if (d.fetch && d.flt) return true;
    if (window.GeoFSSocketIO) return true;
    return false;
  }

  function getFlightRadarInfo() {
    // Prefer live object if visible on this window (same context)
    if (window.geofsFlightInfo && typeof window.geofsFlightInfo === "object" && !window.geofsFlightInfo.__mcduStub) {
      return window.geofsFlightInfo;
    }
    // Reconstruct from FR DOM inputs (works across Violentmonkey sandbox)
    const d = frDom();
    const fromDom = {
      departure: (d.dep && d.dep.value || "").trim(),
      arrival: (d.arr && d.arr.value || "").trim(),
      flightNo: (d.flt && d.flt.value || "").trim(),
      squawk: (d.sqk && d.sqk.value || "").trim(),
      originalArrival: "",
      actualArrival: "",
      confirmed: false,
      isDiverted: false,
      __fromDom: true,
    };
    fromDom.originalArrival = fromDom.arrival;
    fromDom.actualArrival = fromDom.arrival;
    fromDom.confirmed = Boolean(fromDom.departure && fromDom.arrival);
    if (fromDom.departure || fromDom.arrival || fromDom.flightNo) return fromDom;

    if (!window.geofsFlightInfo || typeof window.geofsFlightInfo !== "object") {
      window.geofsFlightInfo = {
        departure: "",
        arrival: "",
        originalArrival: "",
        actualArrival: "",
        flightNo: "",
        squawk: "",
        confirmed: false,
        isDiverted: false,
        __mcduStub: true,
      };
    }
    return window.geofsFlightInfo;
  }

  /**
   * Push MCDU route into Flight Radar.
   * 1) Fill FR panel inputs + click Save (works even if FR is in a GM sandbox)
   * 2) Also write window.geofsFlightInfo when shared
   */
  function pushToFlightRadar(opts) {
    opts = opts || {};
    const dep = (opts.departure || state.from || "").toString().toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 4);
    const arr = (opts.arrival || state.to || "").toString().toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 4);
    const flt = (opts.flightNo || state.fltNbr || "").toString().toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 8);
    let sq = (opts.squawk != null ? opts.squawk : state.squawk || "").toString().replace(/\D/g, "").slice(0, 4);
    if (sq && sq.length < 4) sq = ("0000" + sq).slice(-4);

    const d = frDom();
    let viaDom = false;
    if (d.dep || d.arr || d.flt || d.sqk) {
      if (d.dep && dep) d.dep.value = dep;
      if (d.arr && arr) d.arr.value = arr;
      if (d.flt && flt && flt !== "------") d.flt.value = flt;
      if (d.sqk && sq) d.sqk.value = sq;
      if (d.save) {
        try {
          d.save.click();
          viaDom = true;
        } catch (e) {
          console.warn("[MCDU] FR saveBtn click failed", e);
        }
      }
    }

    // Same-context object write (no-op if FR is isolated, still useful for other mods)
    let info;
    try {
      if (!window.geofsFlightInfo || typeof window.geofsFlightInfo !== "object") {
        window.geofsFlightInfo = {
          departure: "",
          arrival: "",
          originalArrival: "",
          actualArrival: "",
          flightNo: "",
          squawk: "",
          confirmed: false,
          isDiverted: false,
        };
      }
      info = window.geofsFlightInfo;
      delete info.__mcduStub;
      if (dep) info.departure = dep;
      if (arr) {
        info.arrival = arr;
        if (!info.originalArrival) info.originalArrival = arr;
        info.actualArrival = arr;
      }
      if (flt && flt !== "------") info.flightNo = flt;
      if (sq) {
        info.squawk = sq;
        state.squawk = sq;
        try { localStorage.setItem("geofsMcduSquawk", sq); } catch (_) {}
      }
      info.confirmed = Boolean(info.departure && info.arrival);
      info.isDiverted = false;
    } catch (e) {
      console.warn("[MCDU] geofsFlightInfo write failed", e);
      info = { departure: dep, arrival: arr, flightNo: flt, squawk: sq, confirmed: Boolean(dep && arr) };
    }

    try {
      window.dispatchEvent(
        new CustomEvent("geofs-mcdu-atc", {
          detail: {
            departure: dep,
            arrival: arr,
            flightNo: flt,
            squawk: sq,
            confirmed: Boolean(dep && arr),
            viaDom: viaDom,
          },
        })
      );
    } catch (_) {}

    console.log("[MCDU] FlightRadar push →", {
      departure: dep,
      arrival: arr,
      flightNo: flt,
      squawk: sq,
      viaDom: viaDom,
      radarLoaded: isFlightRadarLoaded(),
      hasSaveBtn: !!d.save,
    });

    return info;
  }

  function flightRadarStatusLine() {
    if (!isFlightRadarLoaded()) return "RADAR NOT LOADED";
    const info = getFlightRadarInfo();
    if (info.confirmed && info.flightNo) return "LINKED / XMIT";
    if (info.confirmed) return "CONFIRMED NO FLT";
    if (info.departure || info.arrival || info.flightNo) return "NOT CONFIRMED";
    return "STANDBY";
  }


  /**
   * Load legs into MCDU F-PLN. When pushNative is true (default for imports),
   * resolve missing airport coords and write into geofs.flightPlan.
   */
  function setFplnFromWaypoints(wps, source, pushNative) {
    const enriched = enrichWaypointsWithCoords(wps || []);
    state.fpln = enriched.map((w) => ({
      name: String(w.ident || w.name || "----").toUpperCase().slice(0, 10),
      time: "",
      spd: w.spd != null && w.spd !== "" ? String(w.spd) : "",
      alt: w.alt != null && w.alt !== "" ? String(w.alt) : "",
      lat: w.lat != null && Number.isFinite(Number(w.lat)) ? Number(w.lat) : null,
      lon: w.lon != null && Number.isFinite(Number(w.lon)) ? Number(w.lon) : null,
    }));
    if (!state.fpln.length) {
      state.fpln = [{ name: "PRESENT POS", time: "", spd: "", alt: "", lat: null, lon: null }];
    }
    state.fplnScroll = 0;
    state.fplnSource = source || "—";
    if (state.fpln.length >= 1 && state.fpln[0].name && state.fpln[0].name !== "PRESENT POS") {
      const a = state.fpln[0].name;
      if (/^[A-Z]{4}$/.test(a)) state.from = a;
    }
    if (state.fpln.length >= 2) {
      const b = state.fpln[state.fpln.length - 1].name;
      if (/^[A-Z]{4}$/.test(b)) state.to = b;
    }
    // Default: push to native FP for any source other than pure GeoFS sync
    const shouldPush = pushNative === true || (pushNative !== false && source && source !== "GeoFS");
    if (shouldPush) {
      const n = tryPushToGeofsFlightPlan(state.fpln.map((w) => ({
        ident: w.name, name: w.name, lat: w.lat, lon: w.lon, alt: w.alt, spd: w.spd,
      })));
      if (n > 0) console.log("[MCDU] setFpln → native FP", n, "legs (" + (source || "?") + ")");
    }
    return state.fpln.length;
  }

  /** Build a 2-leg DEP/DEST plan from INIT from/to and push to native GeoFS FP. */
  function pushFromToToNativeFp() {
    const dep = String(state.from || "").toUpperCase();
    const dst = String(state.to || "").toUpperCase();
    if (!/^[A-Z0-9]{3,4}$/.test(dep) || !/^[A-Z0-9]{3,4}$/.test(dst)) return 0;
    if (dep === "----" || dst === "----") return 0;
    const legs = [
      { ident: dep, lat: null, lon: null },
      { ident: dst, lat: null, lon: null },
    ];
    // Update MCDU state without auto-push, then push once with resolved coords
    setFplnFromWaypoints(legs, state.fplnSource && state.fplnSource !== "—" ? state.fplnSource : "INIT", false);
    return tryPushToGeofsFlightPlan(state.fpln.map((w) => ({
      ident: w.name, name: w.name, lat: w.lat, lon: w.lon, alt: w.alt, spd: w.spd,
    })));
  }

  /** Import active Random Jobs flight into INIT + optionally build GeoFS FP. */
  function importFromRandomJobs(buildFp) {
    const rj = getRandomJobs();
    if (!rj) {
      setMessage("NO RANDOM JOBS");
      console.warn("[MCDU] geofs.randomJobs missing");
      return false;
    }
    if (!rj.flight || typeof rj.flight.getCurrent !== "function") {
      setMessage("RJ NO FLIGHT API");
      console.warn("[MCDU] randomJobs.flight.getCurrent missing", rj);
      return false;
    }
    let job = null;
    try {
      job = rj.flight.getCurrent();
    } catch (e) {
      console.warn("[MCDU] getCurrent threw", e);
    }
    if (!job || (!job.orgn && !job.dest)) {
      setMessage("NO ACTIVE JOB");
      console.warn("[MCDU] no active RJ job", job);
      return false;
    }
    if (job.orgn) state.from = String(job.orgn).toUpperCase();
    if (job.dest) state.to = String(job.dest).toUpperCase();
    if (job.flightno) state.fltNbr = String(job.flightno).toUpperCase().slice(0, 8);
    state.fplnSource = "RandomJobs";

    if (buildFp && typeof rj.generateFlightPlan === "function" && job.orgn && job.dest) {
      try {
        rj.generateFlightPlan(job.orgn, job.dest);
      } catch (e) {
        console.warn("[MCDU] RJ generateFlightPlan failed", e);
      }
      // give GeoFS a tick to refresh waypointArray, then mirror into MCDU
      setTimeout(() => {
        const ok = syncFromGeofsFlightPlan(true);
        state.fplnSource = "RandomJobs";
        if (!ok || !state.fpln.length || state.fpln.length < 2) {
          setFplnFromWaypoints(
            [
              { ident: state.from, lat: null, lon: null },
              { ident: state.to, lat: null, lon: null },
            ],
            "RandomJobs",
            true
          );
        } else {
          // RJ already wrote native FP; keep MCDU in sync and re-push if coords incomplete
          tryPushToGeofsFlightPlan(state.fpln.map((w) => ({
            ident: w.name, name: w.name, lat: w.lat, lon: w.lon, alt: w.alt, spd: w.spd,
          })));
        }
        setMessage("RJ " + state.from + "/" + state.to);
        renderScreen();
      }, 250);
      setMessage("RJ BUILDING FP...");
      renderScreen();
      return true;
    }
    setFplnFromWaypoints(
      [
        { ident: state.from, lat: null, lon: null },
        { ident: state.to, lat: null, lon: null },
      ],
      "RandomJobs",
      true
    );
    const n = state.fpln.filter((w) => Number.isFinite(w.lat) && Number.isFinite(w.lon)).length;
    setMessage(n >= 2 ? "RJ " + state.from + "/" + state.to + " → FP" : "RJ " + state.from + "/" + state.to);
    renderScreen();
    return true;
  }

  /** Copy native GeoFS flightPlan.waypointArray into MCDU F-PLN. */
  function syncFromGeofsFlightPlan(silent) {
    const fp = getGeofsFlightPlan();
    if (!fp || !Array.isArray(fp.waypointArray) || !fp.waypointArray.length) {
      if (!silent) setMessage("NO GEOFS FP");
      return false;
    }
    const wps = fp.waypointArray.map((w) => ({
      ident: w.ident || w.navaid?.ident || "----",
      lat: w.lat,
      lon: w.lon,
      alt: w.alt,
      spd: w.spd,
    }));
    setFplnFromWaypoints(wps, "GeoFS");
    // Airbus INIT FROM/TO comes from the first and last usable flight-plan legs.
    if (wps.length >= 2) {
      const dep = String(wps[0].ident || "").toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 4);
      const dest = String(wps[wps.length - 1].ident || "").toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 4);
      if (dep) state.from = dep;
      if (dest) state.to = dest;
    }
    if (!silent) setMessage("FP " + wps.length + " LEGS");
    return true;
  }

  /** Parse a SimBrief lat/lon field (number, string, or N/S E/W text). */
  function parseSbCoord(value) {
    if (value == null || value === "") return NaN;
    if (typeof value === "number") return value;
    const s = String(value).trim();
    if (!s) return NaN;
    // Plain decimal
    const plain = parseFloat(s);
    if (Number.isFinite(plain) && /^-?\d+(\.\d+)?$/.test(s)) return plain;
    // e.g. N5130.0 / E00005.0 or 51.4700N
    const m = s.match(/^([NS])?\s*(-?\d+(?:\.\d+)?)\s*([NS])?$/i) ||
      s.match(/^([EW])?\s*(-?\d+(?:\.\d+)?)\s*([EW])?$/i);
    if (m) {
      let n = parseFloat(m[2]);
      const hemi = (m[1] || m[3] || "").toUpperCase();
      if (hemi === "S" || hemi === "W") n = -Math.abs(n);
      if (hemi === "N" || hemi === "E") n = Math.abs(n);
      return n;
    }
    return plain;
  }

  function sbEntryLatLon(entry) {
    if (!entry || typeof entry !== "object") return { lat: NaN, lon: NaN };
    const lat = parseSbCoord(
      entry.pos_lat != null ? entry.pos_lat :
      entry.latitude != null ? entry.latitude :
      entry.lat != null ? entry.lat :
      entry.pos?.lat
    );
    const lon = parseSbCoord(
      entry.pos_long != null ? entry.pos_long :
      entry.pos_lon != null ? entry.pos_lon :
      entry.longitude != null ? entry.longitude :
      entry.lon != null ? entry.lon :
      entry.pos?.long != null ? entry.pos.long :
      entry.pos?.lon
    );
    return { lat, lon };
  }

  function sbEntryIdent(entry) {
    const raw = entry.ident || entry.name || entry.fix_ident || entry.waypoint || entry.wpt || "FIX";
    return String(raw).toUpperCase().replace(/\s+/g, "").slice(0, 12) || "FIX";
  }

  function sbEntryAltSpd(entry) {
    let alt = parseInt(entry.altitude_feet != null ? entry.altitude_feet : entry.altitude, 10);
    if (!Number.isFinite(alt)) alt = "";
    let spd = "";
    if (Number.isFinite(alt) && alt > 26000 && entry.mach != null && entry.mach !== "") {
      spd = "M" + String(entry.mach).replace(/^M/i, "");
    } else if (entry.ind_airspeed != null) {
      const s = parseInt(entry.ind_airspeed, 10);
      if (Number.isFinite(s)) spd = s;
    } else if (entry.airspeed != null) {
      const s = parseInt(entry.airspeed, 10);
      if (Number.isFinite(s)) spd = s;
    }
    return { alt, spd };
  }

  /**
   * Collect every usable navlog fix from a SimBrief OFP JSON.
   * Keeps TOC/TOD/SID/STAR points when they have coordinates.
   */
  function extractSimBriefWaypoints(data) {
    const origin = String(data.origin?.icao_code || data.origin?.icao || "").toUpperCase();
    const dest = String(data.destination?.icao_code || data.destination?.icao || "").toUpperCase();

    // Prefer navlog.fix; also accept alternate shapes used by some OFP exports
    let fixes = [];
    if (Array.isArray(data.navlog?.fix)) fixes = data.navlog.fix;
    else if (Array.isArray(data.navlog)) fixes = data.navlog;
    else if (Array.isArray(data.navlog?.waypoint)) fixes = data.navlog.waypoint;
    else if (Array.isArray(data.fixes)) fixes = data.fixes;

    const wps = [];
    const seen = new Set();

    function pushWp(ident, lat, lon, alt, spd, type) {
      const id = String(ident || "FIX").toUpperCase().slice(0, 12);
      if (!id) return;
      // Deduplicate consecutive identical idents at the same position
      const key = id + "|" + (Number.isFinite(lat) ? lat.toFixed(4) : "x") + "|" + (Number.isFinite(lon) ? lon.toFixed(4) : "x");
      if (seen.has(key)) return;
      seen.add(key);
      wps.push({
        ident: id,
        name: id,
        lat: Number.isFinite(lat) ? lat : null,
        lon: Number.isFinite(lon) ? lon : null,
        alt: alt != null ? alt : "",
        spd: spd != null ? spd : "",
        type: type || "FIX",
      });
    }

    for (const entry of fixes) {
      if (!entry || typeof entry !== "object") continue;
      const ident = sbEntryIdent(entry);
      // Skip pure airway name rows with no position (stage/via markers)
      const { lat, lon } = sbEntryLatLon(entry);
      const { alt, spd } = sbEntryAltSpd(entry);
      const isStage = /^(TOC|TOD|SID|STAR|APPR|APP)$/i.test(ident);
      if (!Number.isFinite(lat) || !Number.isFinite(lon)) {
        // Keep ICAO airports / named fixes for later mainAirportList resolve
        if (/^[A-Z]{3,4}$/.test(ident) && !isStage) {
          pushWp(ident, null, null, alt, spd, "FIX");
        }
        continue;
      }
      pushWp(ident, lat, lon, alt, spd, isStage ? "STAGE" : "FIX");
    }

    // Origin / destination from OFP blocks (always pin ends of route)
    const olat = parseSbCoord(data.origin?.pos_lat != null ? data.origin.pos_lat : data.origin?.latitude);
    const olon = parseSbCoord(
      data.origin?.pos_long != null ? data.origin.pos_long :
      data.origin?.pos_lon != null ? data.origin.pos_lon :
      data.origin?.longitude
    );
    const dlat = parseSbCoord(data.destination?.pos_lat != null ? data.destination.pos_lat : data.destination?.latitude);
    const dlon = parseSbCoord(
      data.destination?.pos_long != null ? data.destination.pos_long :
      data.destination?.pos_lon != null ? data.destination.pos_lon :
      data.destination?.longitude
    );

    if (origin) {
      if (wps.length && wps[0].ident === origin) {
        if ((wps[0].lat == null || wps[0].lon == null) && Number.isFinite(olat) && Number.isFinite(olon)) {
          wps[0].lat = olat;
          wps[0].lon = olon;
        }
        wps[0].type = "DPT";
      } else {
        wps.unshift({
          ident: origin,
          name: origin,
          lat: Number.isFinite(olat) ? olat : null,
          lon: Number.isFinite(olon) ? olon : null,
          alt: 0,
          spd: "",
          type: "DPT",
        });
      }
    }
    if (dest) {
      if (wps.length && wps[wps.length - 1].ident === dest) {
        if ((wps[wps.length - 1].lat == null || wps[wps.length - 1].lon == null) && Number.isFinite(dlat) && Number.isFinite(dlon)) {
          wps[wps.length - 1].lat = dlat;
          wps[wps.length - 1].lon = dlon;
        }
        wps[wps.length - 1].type = "DST";
      } else {
        wps.push({
          ident: dest,
          name: dest,
          lat: Number.isFinite(dlat) ? dlat : null,
          lon: Number.isFinite(dlon) ? dlon : null,
          alt: 0,
          spd: "",
          type: "DST",
        });
      }
    }

    // Fallback: general.route string tokens (ICAO / fix names) when navlog empty
    if (wps.length < 2 && data.general?.route) {
      const tokens = String(data.general.route)
        .toUpperCase()
        .split(/[\s.]+/)
        .map((t) => t.replace(/[^A-Z0-9]/g, ""))
        .filter((t) => t.length >= 2 && t.length <= 6 && !/^\d+$/.test(t));
      for (const t of tokens) {
        if (t === "DCT" || t === "DIRECT") continue;
        pushWp(t, null, null, "", "", "FIX");
      }
    }

    // Last resort: origin + dest only
    if (!wps.length && origin && dest) {
      pushWp(origin, olat, olon, 0, "", "DPT");
      pushWp(dest, dlat, dlon, 0, "", "DST");
    }

    // Enrich airport ICAOs from GeoFS database before return
    return enrichWaypointsWithCoords(wps);
  }

  /** Fetch latest SimBrief OFP (public API) and load origin/dest/full navlog into MCDU + native FP. */
  function importFromSimBrief(username) {
    const user = (username || state.simbriefUser || "").trim();
    if (!user) {
      setMessage("ENTER SB USER");
      return;
    }
    state.simbriefUser = user;
    try {
      localStorage.setItem("geofsMcduSimbriefUser", user);
    } catch (_) {}

    setMessage("SB LOADING...");
    const url =
      "https://www.simbrief.com/api/xml.fetcher.php?username=" +
      encodeURIComponent(user) +
      "&json=1";

    fetch(url, { credentials: "omit" })
      .then((r) => {
        if (!r.ok) throw new Error("HTTP " + r.status);
        return r.json();
      })
      .then((data) => {
        if (data.fetch && data.fetch.status && String(data.fetch.status).toLowerCase().includes("error")) {
          throw new Error(data.fetch.status);
        }
        const origin = data.origin?.icao_code || data.origin?.icao || "";
        const dest = data.destination?.icao_code || data.destination?.icao || "";
        if (origin) state.from = String(origin).toUpperCase();
        if (dest) state.to = String(dest).toUpperCase();

        const fn =
          data.general?.icao_airline && data.general?.flight_number
            ? String(data.general.icao_airline) + String(data.general.flight_number)
            : data.atc?.callsign || state.fltNbr;
        if (fn) state.fltNbr = String(fn).toUpperCase().slice(0, 8);

        const crz = data.general?.initial_altitude || data.general?.cruise_altitude;
        if (crz) state.crzFl = String(crz).replace(/^0+/, "") || String(crz);

        const wps = extractSimBriefWaypoints(data);
        const withCoords = wps.filter((w) => Number.isFinite(w.lat) && Number.isFinite(w.lon));
        console.log(
          "[MCDU] SimBrief extracted",
          wps.length,
          "waypoints,",
          withCoords.length,
          "with coords. First:",
          wps[0],
          "Last:",
          wps[wps.length - 1]
        );

        if (!wps.length) throw new Error("OFP contains no usable route data");

        // Load full route into MCDU without double-push, then push once to native FP
        setFplnFromWaypoints(wps, "SimBrief", false);
        const n = tryPushToGeofsFlightPlan(wps);

        if (n > 0) {
          setMessage("SB " + n + " WPTS → GEOFS");
          try {
            const info = getFlightRadarInfo();
            if (state.from) info.departure = state.from;
            if (state.to) {
              info.arrival = state.to;
              if (!info.originalArrival) info.originalArrival = state.to;
              info.actualArrival = state.to;
            }
            if (state.fltNbr && state.fltNbr !== "------") info.flightNo = state.fltNbr;
            if (state.squawk) info.squawk = state.squawk;
          } catch (_e) {}
        } else if (withCoords.length) {
          setMessage("SB " + withCoords.length + " WPTS (FP LOCKED?)");
        } else {
          setMessage("SB " + (state.from || "----") + "/" + (state.to || "----") + " (NO COORDS)");
        }
        renderScreen();
      })
      .catch((err) => {
        console.warn("[MCDU] SimBrief import failed", err);
        setMessage("SB FAIL");
        renderScreen();
      });
  }

  /**
   * Push waypoints into native GeoFS flight plan UI.
   * Resolves missing airport ICAO coords via mainAirportList, then writes
   * geofs.flightPlan.waypointArray and calls refreshWaypoints() (scitor-style).
   */
  function tryPushToGeofsFlightPlan(wps) {
    const fp = getGeofsFlightPlan();
    if (!fp) {
      console.warn("[MCDU] geofs.flightPlan missing — open NAV → Flight plan once");
      return 0;
    }
    if (!Array.isArray(wps) || !wps.length) return 0;

    const enriched = enrichWaypointsWithCoords(wps);
    const mapped = [];
    let i = 0;
    for (const w of enriched) {
      let lat = Number(w.lat);
      let lon = Number(w.lon);
      if (!Number.isFinite(lat) || !Number.isFinite(lon)) continue;
      if (Math.abs(lat) > 90 || Math.abs(lon) > 180) continue;

      // Unique micro-offset so GeoFS refreshes markers (scitor appends index digits)
      const latStr = String(lat) + String(i);
      const lonStr = String(lon) + String(i);
      i++;
      const lat2 = parseFloat(latStr);
      const lon2 = parseFloat(lonStr);

      const ident = String(w.ident || w.name || "FIX").toUpperCase().slice(0, 12);
      if (ident === "PRESENT POS") continue; // skip pseudo leg for native FP

      let alt = w.alt;
      if (alt == null || alt === "") alt = "";
      else {
        const ai = parseInt(alt, 10);
        alt = Number.isFinite(ai) ? ai : String(alt);
      }
      let spd = w.spd;
      if (spd == null || spd === "") spd = "";
      else spd = String(spd);

      mapped.push({
        ident: ident,
        lat: Number.isFinite(lat2) ? lat2 : lat,
        lon: Number.isFinite(lon2) ? lon2 : lon,
        alt: alt,
        spd: spd,
        type: w.type || "FIX",
      });
    }

    if (!mapped.length) {
      console.warn("[MCDU] zero usable waypoints for native FP (need lat/lon or known ICAO)");
      return 0;
    }

    try {
      fp.waypointArray = mapped;
      if (typeof fp.refreshWaypoints === "function") {
        fp.refreshWaypoints();
      } else {
        console.warn("[MCDU] refreshWaypoints missing");
      }

      // Native import if present (GeoFS file loader / geofs-save / meatbroc)
      try {
        if (typeof fp.import === "function") {
          if (!fp.waypointArray || fp.waypointArray.length < mapped.length) {
            fp.import(mapped);
          }
        }
      } catch (e2) {
        try {
          fp.import(JSON.stringify(mapped));
        } catch (e3) {
          console.warn("[MCDU] import() fallback failed", e3);
        }
      }

      // Optional update methods seen in some GeoFS builds
      try {
        if (typeof fp.update === "function") fp.update();
        if (typeof fp.updateWaypoints === "function") fp.updateWaypoints();
        if (typeof fp.draw === "function") fp.draw();
      } catch (_e) {}

      try {
        if (fp.isOpen === false && typeof fp.toggle === "function") fp.toggle();
      } catch (_e) {}

      const n = Array.isArray(fp.waypointArray) ? fp.waypointArray.length : 0;
      console.log("[MCDU] GeoFS native FP now has", n, "waypoints (pushed", mapped.length + ")");
      return n > 0 ? n : mapped.length;
    } catch (e) {
      console.warn("[MCDU] native FP push failed", e);
      return 0;
    }
  }


  function pad(s, n, align) {
    s = String(s == null ? "" : s);
    if (s.length > n) return s.slice(0, n);
    const sp = " ".repeat(n - s.length);
    return align === "right" ? sp + s : s + sp;
  }


  // ---------------------------------------------------------------------------
  // Nearby airport COM frequencies (SkyVector source)
  // ---------------------------------------------------------------------------
  function getGeoFSGlobal() {
    // Tampermonkey runs granted scripts in an isolated world; GeoFS lives in the page world.
    try {
      if (typeof unsafeWindow !== "undefined" && unsafeWindow.geofs) return unsafeWindow.geofs;
    } catch (_) {}
    return window.geofs || null;
  }

  function getAircraftLatLon() {
    const g = getGeoFSGlobal();
    const aircraft = g && g.aircraft && g.aircraft.instance;
    if (!aircraft) return null;
    const candidates = [aircraft.lastLlaLocation, aircraft.llaLocation,
      aircraft.location, aircraft.lla];
    for (const lla of candidates) {
      if (!lla || lla.length < 2) continue;
      const lat = Number(lla[0]);
      const lon = Number(lla[1]);
      if (Number.isFinite(lat) && Number.isFinite(lon) && Math.abs(lat) <= 90 && Math.abs(lon) <= 180) {
        return { lat, lon };
      }
    }
    return null;
  }

  function bearingDeg(a, b) {
    const rad = Math.PI / 180;
    const p1 = a.lat * rad, p2 = b.lat * rad, dl = (b.lon - a.lon) * rad;
    const y = Math.sin(dl) * Math.cos(p2);
    const x = Math.cos(p1) * Math.sin(p2) - Math.sin(p1) * Math.cos(p2) * Math.cos(dl);
    return (Math.atan2(y, x) * 180 / Math.PI + 360) % 360;
  }

  function getGroundSpeedKt() {
    const g = getGeoFSGlobal();
    const a = g && g.aircraft && g.aircraft.instance;
    const candidates = [a && a.groundSpeed, a && a.groundspeed, a && a.speed, g && g.animation && g.animation.values && g.animation.values.groundSpeed];
    for (const value of candidates) {
      const n = Number(value);
      if (Number.isFinite(n) && n >= 0 && n < 1000) return n > 300 ? n / 1.852 : n;
    }
    return null;
  }

  function distanceNm(a, b) {
    const rad = Math.PI / 180;
    const dLat = (b.lat - a.lat) * rad;
    const dLon = (b.lon - a.lon) * rad;
    const x = Math.sin(dLat / 2) ** 2 +
      Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin(dLon / 2) ** 2;
    return 3440.065 * 2 * Math.atan2(Math.sqrt(x), Math.sqrt(1 - x));
  }

  function findNearbyAirports(limit) {
    const g = getGeoFSGlobal();
    const pos = getAircraftLatLon();
    const list = g && g.mainAirportList;
    if (!pos || !list) return [];
    return Object.keys(list).map(code => {
      const ap = list[code];
      if (!ap || !Number.isFinite(Number(ap[0])) || !Number.isFinite(Number(ap[1]))) return null;
      return { code: String(code).toUpperCase(), lat: Number(ap[0]), lon: Number(ap[1]),
        distance: distanceNm(pos, { lat: Number(ap[0]), lon: Number(ap[1]) }) };
    }).filter(Boolean).sort((a, b) => a.distance - b.distance).slice(0, limit || 6);
  }

  const AIRPORT_FREQUENCIES_CSV_URL =
    "https://davidmegginson.github.io/ourairports-data/airport-frequencies.csv";
  let airportFrequencyRows = null;
  let airportFrequencyLoadPromise = null;

  function parseCsvLine(line) {
    const fields = [];
    let value = "";
    let quoted = false;
    for (let i = 0; i < line.length; i++) {
      const ch = line[i];
      if (ch === '"') {
        if (quoted && line[i + 1] === '"') { value += '"'; i++; }
        else quoted = !quoted;
      } else if (ch === "," && !quoted) {
        fields.push(value); value = "";
      } else value += ch;
    }
    fields.push(value);
    return fields;
  }

  function loadAirportFrequencyDatabase() {
    if (airportFrequencyRows) return Promise.resolve(airportFrequencyRows);
    if (airportFrequencyLoadPromise) return airportFrequencyLoadPromise;
    airportFrequencyLoadPromise = new Promise((resolve, reject) => {
      if (typeof GM_xmlhttpRequest !== "function") {
        reject(new Error("Tampermonkey cross-origin request unavailable"));
        return;
      }
      GM_xmlhttpRequest({
        method: "GET",
        url: AIRPORT_FREQUENCIES_CSV_URL,
        timeout: 30000,
        onload: response => {
          if (response.status < 200 || response.status >= 300) {
            reject(new Error("Airport frequency database HTTP " + response.status));
            return;
          }
          try {
            const lines = String(response.responseText || "").replace(/^\uFEFF/, "").split(/\r?\n/);
            if (!lines.length) throw new Error("Airport frequency database is empty");
            const header = parseCsvLine(lines.shift()).map(x => x.trim().toLowerCase());
            const identIndex = header.indexOf("airport_ident");
            const typeIndex = header.indexOf("type");
            const descIndex = header.indexOf("description");
            const freqIndex = header.indexOf("frequency_mhz");
            if ([identIndex, typeIndex, freqIndex].some(x => x < 0)) {
              throw new Error("Airport frequency CSV columns are missing");
            }
            const rows = [];
            for (const line of lines) {
              if (!line.trim()) continue;
              const cols = parseCsvLine(line);
              const ident = String(cols[identIndex] || "").trim().toUpperCase();
              const frequency = Number(cols[freqIndex]);
              if (!ident || !Number.isFinite(frequency) || frequency < 118 || frequency > 137.995) continue;
              rows.push({
                code: ident,
                service: String(cols[typeIndex] || cols[descIndex] || "COM").trim().toUpperCase().replace(/[_-]+/g, " ").slice(0, 18),
                frequency: frequency.toFixed(3)
              });
            }
            airportFrequencyRows = rows;
            console.log("[MCDU] Airport frequency database loaded:", rows.length, "VHF entries");
            resolve(rows);
          } catch (error) { reject(error); }
        },
        onerror: () => reject(new Error("Airport frequency database request failed")),
        ontimeout: () => reject(new Error("Airport frequency database request timed out"))
      });
    }).catch(error => {
      airportFrequencyLoadPromise = null;
      throw error;
    });
    return airportFrequencyLoadPromise;
  }

  async function requestAirportFrequencies(code) {
    const ident = String(code || "").trim().toUpperCase();
    if (!ident) return [];
    const rows = await loadAirportFrequencyDatabase();
    const matched = rows.filter(row => row.code === ident);
    const seen = new Set();
    return matched.filter(row => {
      const key = row.service + "|" + row.frequency;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  }

  async function loadComAirport(airport) {
    if (!airport) return;
    state.comSelectedAirport = airport;
    state.comFrequencies = [];
    state.comLoading = true;
    state.page = "COM FREQUENCIES";
    renderScreen();
    try {
      const frequencies = await requestAirportFrequencies(airport.code);
      state.comFrequencies = frequencies;
      if (!state.comFrequencies.length) setMessage("NO VHF COM FREQS");
    } catch (e) {
      console.warn("[MCDU] Airport frequency database lookup failed:", e);
      setMessage(("FREQ DATA " + (e && e.message ? e.message : "ERROR")).toUpperCase().slice(0, 24));
    } finally {
      state.comLoading = false;
      renderScreen();
    }
  }

  function tuneNativeCom(frequency) {
    const freq = Number(frequency);
    if (!Number.isFinite(freq) || freq < 118 || freq > 137.995) {
      setMessage("INVALID COM FREQ");
      return false;
    }
    // GeoFS 4.0 COM UI may expose its active frequency as a native input.
    const selectors = [
      '.geofs-com-frequency input',
      '.geofs-radio-com input',
      'input[name="COMFrequency"]',
      'input[name="COM1Frequency"]',
      'input[name="COM1"]',
      'input[data-radio="COM"]'
    ];
    let input = null;
    for (const selector of selectors) {
      input = document.querySelector(selector);
      if (input) break;
    }
    if (!input) {
      setMessage("GEOfS COM CONTROL NOT FOUND");
      console.warn("[MCDU] Native COM input not found; no frequency changed.");
      return false;
    }
    const value = freq.toFixed(3);
    input.focus();
    const setter = Object.getOwnPropertyDescriptor(Object.getPrototypeOf(input), "value");
    if (setter && setter.set) setter.set.call(input, value);
    else input.value = value;
    input.dispatchEvent(new Event("input", { bubbles: true }));
    input.dispatchEvent(new Event("change", { bubbles: true }));
    input.dispatchEvent(new Event("blur", { bubbles: true }));
    setMessage("COM SET " + value);
    return true;
  }

  function computeProgress() {
    const pos = getAircraftLatLon();
    const valid = state.fpln.filter(w => Number.isFinite(w.lat) && Number.isFinite(w.lon));
    if (!pos || !valid.length) return null;
    let nextIndex = valid.findIndex(w => distanceNm(pos, w) > 0.5);
    if (nextIndex < 0) nextIndex = valid.length - 1;
    const next = valid[nextIndex];
    let remaining = distanceNm(pos, next);
    for (let i = nextIndex; i < valid.length - 1; i++) remaining += distanceNm(valid[i], valid[i + 1]);
    const speed = getGroundSpeedKt();
    const mins = speed && speed > 20 ? remaining / speed * 60 : null;
    const eta = mins == null ? "--:--" : new Date(Date.now() + mins * 60000).toISOString().slice(11, 16);
    return { next: next.name, bearing: Math.round(bearingDeg(pos, next)), distNext: distanceNm(pos, next), dest: valid[valid.length - 1].name, distDest: remaining, eta, speed };
  }

  function routeToNative(legs) {
    const mapped = (legs || []).filter(w => Number.isFinite(Number(w.lat)) && Number.isFinite(Number(w.lon))).map(w => ({
      ident: String(w.name || w.ident || "FIX").toUpperCase().slice(0, 12),
      lat: Number(w.lat), lon: Number(w.lon), alt: w.alt == null ? "" : w.alt,
      spd: w.spd == null ? "" : String(w.spd), type: "FIX"
    }));
    if (mapped.length < 1) return 0;
    return tryPushToGeofsFlightPlan(mapped);
  }

  function activateDirectTo(ident) {
    const target = String(ident || "").trim().toUpperCase();
    const index = state.fpln.findIndex(w => w.name.toUpperCase() === target);
    if (index < 0) { setMessage("NOT IN F-PLN"); return false; }
    const pos = getAircraftLatLon();
    const rest = state.fpln.slice(index).map(w => ({...w}));
    const route = pos ? [{ name: "PRESENT POS", lat: pos.lat, lon: pos.lon, alt: "", spd: "" }, ...rest] : rest;
    const pushed = routeToNative(route);
    if (!pushed) { setMessage("NO GEOFS POSITION/FP"); return false; }
    setFplnFromWaypoints(route, "DIR TO");
    state.fplnScroll = 0;
    state.page = "F-PLN";
    setMessage("DIR TO " + target + " INSERTED");
    return true;
  }

  function pageLines() {
    // Returns array of 14 lines (title + 12 content slots conceptually + scratchpad handled separate)
    // We render 6 left label/data pairs and 6 right label/data pairs in a fixed grid.
    const blank = () => ({ L: "", R: "", Ll: "", Rl: "" });
    const rows = [blank(), blank(), blank(), blank(), blank(), blank()];
    let title = state.page;

    switch (state.page) {
      case "MCDU MENU":
        title = "MCDU MENU";
        rows[0] = { Ll: "", L: "<FMGC", Lc: "cyan", Rl: "", R: "ATS U>" };
        rows[1] = { Ll: "", L: "<DATA LINK", Lc: "cyan", Rl: "", R: "" };
        rows[2] = { Ll: "", L: "<AIDS", Lc: "cyan", Rl: "", R: "" };
        rows[3] = { Ll: "", L: "<CFDS", Lc: "cyan", Rl: "", R: "" };
        rows[5] = { Ll: "", L: "", Rl: "", R: "RETURN>" };
        break;

      case "MAINTENANCE":
        title = state.maintenancePage === "INDEX" ? "MAINTENANCE MENU" : "MAINTENANCE " + state.maintenancePage;
        if (state.maintenancePage === "INDEX") {
          rows[0] = { Ll: "MCDU IDENT", L: "<DISPLAY", Lc: "cyan", Rl: "STATUS", R: "OPERATIONAL", Rc: "green" };
          rows[1] = { Ll: "BITE REPORT", L: "<VIEW", Lc: "cyan", Rl: "KEY TEST", R: "START>", Rc: "cyan" };
          rows[2] = { Ll: "DISPLAY TEST", L: "<START", Lc: "cyan", Rl: "SOFTWARE", R: "GEOFS SIM", Rc: "green" };
          rows[3] = { Ll: "FLIGHT DATA", L: "<STATUS", Lc: "cyan", Rl: "DISPATCH", R: state.dispatchSource || "NONE", Rc: "green" };
          rows[5] = { Ll: "", L: "<RETURN", Lc: "cyan", Rl: "", R: "" };
        } else if (state.maintenancePage === "IDENT") {
          rows[0] = { Ll: "EQUIPMENT", L: "MCDU 1", Rl: "TYPE", R: "SIMULATED" };
          rows[1] = { Ll: "MANUFACTURER", L: "SPERRY", Rl: "AIRCRAFT", R: "A320 STYLE" };
          rows[2] = { Ll: "SOFTWARE", L: "GEOFS MCDU", Rl: "VERSION", R: "2.2.0" };
          rows[3] = { Ll: "DISPLAY", L: "ONLINE", Lc: "green", Rl: "INPUT", R: "ONLINE", Rc: "green" };
          rows[5] = { Ll: "", L: "<BACK", Lc: "cyan" };
        } else if (state.maintenancePage === "BITE") {
          rows[0] = { Ll: "BITE STATUS", L: "SIMULATED", Lc: "green", Rl: "FAULTS", R: "0" };
          rows[1] = { Ll: "DISPLAY", L: "NO FAULT", Lc: "green", Rl: "KEY INPUT", R: "NO FAULT", Rc: "green" };
          rows[2] = { Ll: "FLIGHT PLAN", L: state.fpln.length ? "DATA PRESENT" : "NO DATA", Lc: state.fpln.length ? "green" : "amber", Rl: "SOURCE", R: state.fplnSource || "—" };
          rows[3] = { Ll: "LAST CHECK", L: "POWER-UP", Rl: "RESULT", R: "PASS", Rc: "green" };
          rows[5] = { Ll: "", L: "<BACK", Lc: "cyan" };
        } else if (state.maintenancePage === "DISPLAY") {
          rows[0] = { Ll: "DISPLAY TEST", L: "SIMULATED", Lc: "green", Rl: "RESULT", R: state.maintenanceTest, Rc: "green" };
          rows[1] = { Ll: "COLOUR", L: "WHT/CYN/GRN", Rl: "BRIGHTNESS", R: Math.round(state.brightness * 100) + "%" };
          rows[2] = { Ll: "PIXELS", L: "NOT HARDWARE", Rl: "STATUS", R: "VISUAL ONLY", Rc: "amber" };
          rows[3] = { Ll: "NOTE", L: "GEOFS SIM ONLY", Lc: "amber" };
          rows[5] = { Ll: "", L: "<BACK", Lc: "cyan" };
        } else if (state.maintenancePage === "KEY TEST") {
          rows[0] = { Ll: "KEY TEST", L: "SIMULATED", Lc: "green", Rl: "LAST KEY", R: state.maintenanceTest };
          rows[1] = { Ll: "INPUT", L: "MCDU KEYS", Rl: "STATUS", R: "ACTIVE", Rc: "green" };
          rows[2] = { Ll: "NOTE", L: "PRESS A KEY", Lc: "cyan", Rl: "TO EXIT", R: "BACK>" };
          rows[5] = { Ll: "", L: "<BACK", Lc: "cyan" };
        }
        break;

      case "INIT": {
        // INIT A / INIT B — Airbus two-page INIT sequence (A320 colour rules).
        // Amber = mandatory empty boxes; cyan = pilot-modifiable; green = computed.
        const isEmpty = (v) => !v || /^[-_]+$/.test(String(v).trim()) || /^[▯]+$/.test(String(v));
        const boxes = (value, count) => {
          const v = String(value || "").trim();
          return isEmpty(v) ? "▯".repeat(count) : v;
        };
        const fieldColor = (value, mandatory) => {
          if (mandatory && isEmpty(value)) return "amber";
          return isEmpty(value) ? "cyan" : "cyan";
        };
        title = state.initPage === "B" ? "INIT" : "INIT";
        if (state.initPage === "B") {
          const b = state.initB;
          const zfwDisp = isEmpty(b.zfw) ? "▯▯▯.▯/▯▯.▯" : (b.zfw + "/" + (isEmpty(b.zfwcg) ? "▯▯.▯" : b.zfwcg));
          const blockDisp = isEmpty(b.block) ? "▯▯.▯" : b.block;
          rows[0] = { Ll: "ZFW/ZFWCG", L: zfwDisp, Lc: fieldColor(b.zfw, true), Rl: "BLOCK", R: blockDisp, Rc: fieldColor(b.block, true) };
          rows[1] = { Ll: "TAXI", L: b.taxi, Lc: "cyan", Rl: "", R: "" };
          rows[2] = { Ll: "TRIP/TIME", L: (isEmpty(b.trip) ? "---.-" : b.trip) + "/----", Lc: "green", Rl: "RTE RSV/%", R: b.routeRsv, Rc: "cyan" };
          rows[3] = { Ll: "ALTN/TIME", L: (isEmpty(b.altn) ? "---.-" : b.altn) + "/----", Lc: "green", Rl: "FINAL/TIME", R: (isEmpty(b.final) ? "---.-" : b.final) + "/0030", Rc: "cyan" };
          rows[4] = { Ll: "MIN DEST FOB", L: isEmpty(b.minDest) ? "---.-" : b.minDest, Lc: "green", Rl: "EXTRA/TIME", R: (isEmpty(b.extra) ? "---.-" : b.extra) + "/----", Rc: "cyan" };
          rows[5] = blank();
          break;
        }
        // INIT A
        const fromToEmpty = (state.from === "----" || !state.from) && (state.to === "----" || !state.to);
        const fromTo = fromToEmpty ? "▯▯▯▯/▯▯▯▯" : (state.from + "/" + state.to);
        const coRte = boxes(state.coRoute, 10);
        const flt = boxes(state.fltNbr, 8);
        rows[0] = {
          Ll: "CO RTE", L: coRte, Lc: isEmpty(state.coRoute) ? "amber" : "cyan",
          Rl: "FROM/TO", R: fromTo, Rc: fromToEmpty ? "amber" : "cyan"
        };
        rows[1] = {
          Ll: "ALTN/CO RTE", L: (state.altn === "----" || !state.altn ? "----" : state.altn) + "/",
          Lc: "white", Rl: "INIT", R: "REQUEST*", Rc: "cyan"
        };
        rows[2] = { Ll: "FLT NBR", L: flt, Lc: isEmpty(state.fltNbr) ? "amber" : "cyan", Rl: "WIND", R: "REQUEST*", Rc: "cyan" };
        rows[3] = blank();
        rows[4] = {
          Ll: "COST INDEX", L: isEmpty(state.costIndex) ? "---" : state.costIndex, Lc: "cyan",
          Rl: "TROPO", R: state.tropo, Rc: "cyan"
        };
        const crz = (isEmpty(state.crzFl) ? "-----" : state.crzFl) + "/" + (isEmpty(state.crzTemp) ? "---" : state.crzTemp);
        rows[5] = {
          Ll: "CRZ FL/TEMP", L: crz, Lc: "cyan",
          Rl: "GND TEMP", R: isEmpty(state.gndTemp) ? "---" : state.gndTemp, Rc: "cyan"
        };
        break;
      }

      case "F-PLN":
        title = "FROM " + (state.from || "----");
        {
          if (state.fplnSource === "GeoFS") syncFromGeofsFlightPlan(true);
          const start = state.fplnScroll;
          const n = state.fpln.length;
          for (let i = 0; i < 6; i++) {
            const wp = state.fpln[start + i];
            if (!wp) {
              rows[i] = blank();
              continue;
            }
            const isFirst = start + i === 0;
            const isLast = start + i === n - 1;
            // Primary F-PLN: green waypoints (active), white labels
            rows[i] = {
              Ll: isFirst ? "FROM" : (isLast ? "DEST" : ""),
              L: wp.name,
              Lc: "green",
              Rl: (wp.spd || wp.alt) ? "SPD/ALT" : "",
              R: [wp.spd, wp.alt].filter(Boolean).join("/") || "",
              Rc: "cyan",
            };
          }
        }
        break;

      case "PERF":
      case "TAKE OFF": {
        // A320 PERF TAKE OFF — amber boxes until V-speeds entered
        title = state.perfPhase || "TAKE OFF";
        const v1s = state.v1 != null ? String(state.v1) : "▯▯▯";
        const vrs = state.vr != null ? String(state.vr) : "▯▯▯";
        const v2s = state.v2 != null ? String(state.v2) : "▯▯▯";
        const v1c = state.v1 != null ? "cyan" : "amber";
        const vrc = state.vr != null ? "cyan" : "amber";
        const v2c = state.v2 != null ? "cyan" : "amber";
        const flapsThs = (state.flaps || "[]") + "/" + (state.ths || "[]");
        const flex = state.flexTemp ? (state.flexTemp + "°") : "[ ]°";
        const thrAcc = (state.thrRed || "-----") + "/" + (state.acc || "-----");
        rows[0] = { Ll: "V1", L: v1s, Lc: v1c, Rl: "TO SHIFT", R: state.toShift || "[M][]", Rc: "cyan" };
        rows[1] = { Ll: "VR", L: vrs, Lc: vrc, Rl: "FLAPS/THS", R: flapsThs, Rc: "cyan" };
        rows[2] = { Ll: "V2", L: v2s, Lc: v2c, Rl: "FLEX TO TEMP", R: flex, Rc: "cyan" };
        rows[3] = { Ll: "TRANS ALT", L: state.transAlt || "-----", Lc: "cyan", Rl: "", R: "" };
        rows[4] = { Ll: "THR RED/ACC", L: thrAcc, Lc: "cyan", Rl: "ENG OUT ACC", R: state.engOutAcc || "-----", Rc: "cyan" };
        rows[5] = { Ll: "", L: "<TO DATA", Lc: "cyan", Rl: "NEXT", R: "PHASE>", Rc: "cyan" };
        break;
      }

      case "PROG": {
        title = "PROGRESS";
        const p = computeProgress();
        const gs = p && p.speed != null ? String(Math.round(p.speed)) : "---";
        rows[0] = { Ll: "CRZ FL", L: state.crzFl || "-----", Rl: "GS", R: gs, Rc: "green" };
        rows[1] = { Ll: "NEXT WPT", L: p ? p.next : "----", Rl: "BRG", R: p ? String(p.bearing).padStart(3,"0") + "°" : "---°" };
        rows[2] = { Ll: "DIST", L: p ? p.distNext.toFixed(1) + " NM" : "---.-", Rl: "UTC", R: p ? new Date().toISOString().slice(11,16) : "--:--" };
        rows[3] = { Ll: "DEST", L: p ? p.dest : (state.to || "----"), Rl: "TTG", R: p ? p.eta : "--:--" };
        rows[4] = { Ll: "DIST TO DEST", L: p ? p.distDest.toFixed(1) + " NM" : "---.-", Rl: "GS", R: gs };
        rows[5] = { Ll: "POSITION", L: getAircraftLatLon() ? "NAV VALID" : "NOT AVAILABLE", Lc: getAircraftLatLon() ? "green" : "amber", Rl: "EFOB", R: "--.-" };
        break;
      }

      case "DIR":
        title = "DIR TO";
        rows[0] = { Ll: "WAYPOINT", L: state.dirTarget || "[    ]", Lc: "cyan", Rl: "", R: "" };
        rows[1] = { Ll: "FROM", L: "PRESENT POS", Rl: "TO", R: state.dirTarget || "-----" };
        rows[5] = { Ll: "", L: "<F-PLN", Rl: "", R: "INSERT*" };
        break;

      case "DATA":
        title = "DATA INDEX";
        rows[0] = { Ll: "", L: "<A/C STATUS", Rl: "", R: "POSITION>" };
        rows[1] = { Ll: "DISPATCH", L: state.dispatchSource || "SIMBRIEF", Lc: "cyan", Rl: "SB USER", R: state.simbriefUser || "--------", Rc: "cyan" };
        rows[2] = { Ll: "<SELECT DISPATCH", L: "", Lc: "cyan", Rl: "SET USER>", R: "", Rc: "cyan" };
        rows[3] = { Ll: "FP SOURCE", L: state.fplnSource, Rl: "LEGS", R: String(state.fpln.length) };
        rows[4] = { Ll: "<EXEC DISPATCH", L: "", Lc: "cyan", Rl: "STATUS", R: "READY", Rc: "green" };
        rows[5] = { Ll: "", L: "<RETURN", Rl: "", R: "" };
        break;

      case "RAD NAV":
        title = "RADIO NAV";
        rows[0] = { Ll: "VOR1/FREQ", L: state.vor1, Lc: "cyan", Rl: "FREQ/VOR2", R: state.vor2, Rc: "cyan" };
        rows[1] = { Ll: "CRS", L: state.vor1Crs, Lc: "cyan", Rl: "CRS", R: state.vor2Crs, Rc: "cyan" };
        rows[2] = { Ll: "ILS/FREQ", L: state.ils, Lc: "cyan", Rl: "FREQ", R: "---.-", Rc: "cyan" };
        rows[3] = { Ll: "CRS", L: state.ilsCrs, Lc: "cyan", Rl: "", R: "" };
        rows[4] = { Ll: "ADF1", L: state.adf1, Lc: "cyan", Rl: "ADF2", R: state.adf2, Rc: "cyan" };
        rows[5] = { Ll: "", L: "", Rl: "", R: "" };
        break;

      case "FUEL PRED": {
        // INIT FUEL PRED — arranged like the Airbus A320 MCDU reference.
        title = "INIT FUEL PRED";
        const f = state.fuelPred;
        rows[0] = { Ll: "TAXI", L: f.taxi, Lc: "cyan", Rl: "ZFW/ZFWCG", R: f.zfw + "/" + f.zfwcg, Rc: "amber" };
        rows[1] = { Ll: "TRIP /TIME", L: f.trip + "/" + f.tripTime, Lc: "cyan", Rl: "BLOCK", R: f.block, Rc: "amber" };
        rows[2] = { Ll: "RTE RSV/%", L: "---/" + f.reserve, Lc: "cyan", Rl: "", R: "" };
        rows[3] = { Ll: "ALTN /TIME", L: f.altn + "/" + f.altnTime, Lc: "cyan", Rl: "TOW/   LW", R: "---.-/---.-", Rc: "white" };
        rows[4] = { Ll: "FINAL/TIME", L: f.final + "/" + f.finalTime, Lc: "cyan", Rl: "TRIP WIND", R: f.tripWind, Rc: "cyan" };
        rows[5] = { Ll: "MIN DEST FOB", L: f.minDest, Lc: "cyan", Rl: "EXTRA/TIME", R: f.extra + "/" + f.extraTime, Rc: "cyan" };
        break;
      }

      case "SEC F-PLN": {
        title = "SEC F-PLN";
        rows[0] = { Ll: "", L: "<COPY ACTIVE", Lc: "cyan", Rl: "", R: "ACTIVATE>" };
        rows[1] = { Ll: "", L: "<DELETE SEC", Lc: "cyan", Rl: "LEGS", R: String(state.secFpln.length) };
        for (let i = 0; i < 3; i++) {
          const w = state.secFpln[state.secFplnScroll + i];
          if (w) rows[i + 2] = { Ll: "", L: w.name, Lc: "cyan", Rl: w.spd || "", R: w.alt || "" };
        }
        rows[5] = { Ll: "<RETURN", L: "", Rl: "", R: "PAGE>" };
        break;
      }

      case "ATC COMM": {
        title = "ATC COMM";
        const fr = isFlightRadarLoaded() ? getFlightRadarInfo() : null;
        const st = flightRadarStatusLine();
        const dep = (fr && fr.departure) || state.from || "----";
        const arr = (fr && fr.arrival) || state.to || "----";
        const flt = (fr && fr.flightNo) || state.fltNbr || "------";
        const sq = (fr && fr.squawk) || state.squawk || "----";
        rows[0] = {
          Ll: "STATUS",
          L: st,
          Lc: st.indexOf("XMIT") >= 0 ? "green" : st.indexOf("NOT") >= 0 ? "amber" : "cyan",
          Rl: "RADAR",
          R: isFlightRadarLoaded() ? "ONLINE" : "OFFLINE",
          Rc: isFlightRadarLoaded() ? "green" : "amber",
        };
        rows[1] = { Ll: "FROM/TO", L: dep + "/" + arr, Lc: "cyan", Rl: "FLT NBR", R: flt, Rc: "cyan" };
        rows[2] = { Ll: "SQUAWK", L: sq, Lc: "cyan", Rl: "", R: "OPEN ATC>" };
        rows[3] = { Ll: "", L: "<PUSH TO RADAR", Lc: "cyan", Rl: "", R: "FETCH FP>" };
        rows[4] = { Ll: "", L: "<SYNC MCDU→FR", Lc: "cyan", Rl: "", R: "NEARBY COM>" };
        rows[5] = { Ll: "", L: "<RETURN", Rl: "", R: "" };
        break;
      }


      case "COM AIRPORTS": {
        title = "NEARBY COM AIRPORTS";
        const airports = state.comAirports.length ? state.comAirports : findNearbyAirports(6);
        if (!state.comAirports.length) state.comAirports = airports;
        if (!airports.length) {
          rows[0] = { Ll: "POSITION", L: "NOT READY", Lc: "amber" };
        } else {
          rows.forEach((row, i) => {
            const left = airports[i * 2];
            const right = airports[i * 2 + 1];
            if (left) rows[i] = { Ll: left.code, L: left.distance.toFixed(1) + " NM", Lc: "cyan" };
            if (right) { rows[i].Rl = right.code; rows[i].R = right.distance.toFixed(1) + " NM"; rows[i].Rc = "cyan"; }
          });
        }
        rows[5].Ll = "<RETURN";
        break;
      }

      case "COM FREQUENCIES": {
        const ap = state.comSelectedAirport;
        title = ap ? "COM " + ap.code : "COM FREQUENCIES";
        rows[0] = { Ll: "AIRPORT", L: ap ? ap.code : "----", Lc: "cyan", Rl: "DIST", R: ap ? ap.distance.toFixed(1) + " NM" : "---" };
        if (state.comLoading) {
          rows[1] = { Ll: "AIRPORT DB", L: "LOADING...", Lc: "amber" };
        } else if (!state.comFrequencies.length) {
          rows[1] = { Ll: "FREQUENCIES", L: "NOT AVAILABLE", Lc: "amber" };
        } else {
          // Keep the COM page on the standard 14-row MCDU grid:
          // title + six label/data pairs + scratchpad. Row 0 is airport info,
          // rows 1-4 hold up to eight frequencies, and row 5 is the footer.
          for (let i = 0; i < 4; i++) {
            const a = state.comFrequencies[i * 2];
            const b = state.comFrequencies[i * 2 + 1];
            const row = {};
            if (a) {
              row.Ll = a.service.slice(0, 12);
              row.L = a.frequency;
              row.Lc = "cyan";
            }
            if (b) {
              row.Rl = b.service.slice(0, 12);
              row.R = b.frequency;
              row.Rc = "cyan";
            }
            rows[i + 1] = row;
          }
        }
        rows[5] = { Ll: "<AIRPORTS", L: "", Rl: "REFRESH", R: ">" };
        break;
      }

      case "AIRPORT":
        title = "AIRPORT";
        rows[0] = { Ll: "DEP", L: state.from || "----", Rl: "ARR", R: state.to || "----" };
        rows[1] = { Ll: "RWY", L: "----", Rl: "RWY", R: "----" };
        rows[2] = { Ll: "SID", L: "------", Rl: "STAR", R: "------" };
        rows[3] = { Ll: "TRANS", L: "------", Rl: "TRANS", R: "------" };
        break;

      default:
        title = state.page;
        rows[0] = { Ll: "", L: "PAGE NOT", Rl: "", R: "" };
        rows[1] = { Ll: "", L: "IMPLEMENTED", Rl: "", R: "" };
        break;
    }

    return { title, rows };
  }

  // ---------------------------------------------------------------------------
  // DOM construction
  // ---------------------------------------------------------------------------
  let panelEl = null;
  let screenEl = null;
  let scratchEl = null;
  let titleEl = null;
  let lineEls = [];

  function pct(px, total) {
    return ((px / total) * 100).toFixed(4) + "%";
  }

  function buildPanel() {
    if (panelEl) return;

    // Airbus B612 Mono — official cockpit display family (closest public match to real MCDU glyphs)
    if (!document.getElementById("geofs-mcdu-font")) {
      const fontLink = document.createElement("link");
      fontLink.id = "geofs-mcdu-font";
      fontLink.rel = "stylesheet";
      fontLink.href =
        "https://fonts.googleapis.com/css2?family=B612+Mono:wght@400;700&display=swap";
      document.head.appendChild(fontLink);
    }

    const style = document.createElement("style");
    style.id = "geofs-mcdu-style";
    style.textContent = `
      #geofs-mcdu-panel {
        position: fixed;
        z-index: 99999;
        width: min(420px, 92vw);
        aspect-ratio: ${LAYOUT_W} / ${LAYOUT_H};
        max-height: 92vh;
        left: 12px;
        bottom: 72px;
        background: transparent url("${LAYOUT_URL}") center / 100% 100% no-repeat;
        border-radius: 6px;
        box-shadow: 0 8px 32px rgba(0,0,0,0.65);
        user-select: none;
        display: none;
        overflow: hidden;
        touch-action: none;
        cursor: grab;
      }
      #geofs-mcdu-panel.open { display: block; }
      /* A320 MCDU: ONE typeface (B612 Mono), TWO sizes — same horizontal pitch.
         Large font = title, data lines, scratchpad
         Small font = field labels (row above each data line) */
      #geofs-mcdu-panel .mcdu-screen {
        position: absolute;
        left: ${pct(SCREEN.left, LAYOUT_W)};
        top: ${pct(SCREEN.top, LAYOUT_H)};
        width: ${pct(SCREEN_W, LAYOUT_W)};
        height: ${pct(SCREEN_H, LAYOUT_H)};
        display: grid;
        grid-template-rows: minmax(0, 1fr) minmax(0, 12fr) minmax(0, 1fr);
        grid-template-columns: minmax(0, 1fr);
        background: #020604;
        color: #dce8df;
        font-family: "B612 Mono", "Lucida Console", "Consolas", "Courier New", monospace;
        /* Base = LARGE font size */
        font-size: calc(var(--mcdu-w, 420px) * 0.0265);
        font-weight: 400;
        line-height: 1;
        letter-spacing: 0.015em;
        font-variant-ligatures: none;
        font-feature-settings: "tnum" 1;
        padding: 1.8% 2.2% 1.6%;
        box-sizing: border-box;
        overflow: hidden;
        cursor: grab;
        text-shadow: 0 0 2px rgba(80, 255, 150, 0.12);
        box-shadow: inset 0 0 22px rgba(0,0,0,0.92), inset 0 0 2px rgba(120,180,140,0.18);
      }
      #geofs-mcdu-panel .mcdu-screen::after {
        content: "";
        pointer-events: none;
        position: absolute;
        inset: 0;
        background: repeating-linear-gradient(to bottom, transparent 0, transparent 2px, rgba(0,0,0,0.08) 2px, rgba(0,0,0,0.08) 3px);
        opacity: 0.2;
      }
      /* LARGE font — page title */
      #geofs-mcdu-panel .mcdu-title {
        display: flex;
        align-items: center;
        justify-content: center;
        color: #f2f4f2;
        font-weight: 700;
        white-space: pre;
        font-size: 1em;
        letter-spacing: 0.04em;
        overflow: hidden;
        position: relative;
        z-index: 1;
      }
      /* 13 horizontal rows total: title plus 6 label/data pairs; scratchpad is separate. */
      #geofs-mcdu-panel .mcdu-rows {
        position: relative;
        z-index: 1;
        display: grid;
        grid-template-rows: repeat(6, minmax(0, 0.72fr) minmax(0, 1fr));
        min-height: 0;
        min-width: 0;
      }
      #geofs-mcdu-panel .mcdu-line {
        display: grid;
        grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
        min-width: 0;
        align-items: center;
        height: 100%;
        white-space: pre;
        overflow: hidden;
      }
      #geofs-mcdu-panel .mcdu-cell {
        display: block;
        width: 100%;
        min-width: 0;
        overflow: hidden;
        white-space: pre;
        font: inherit;
        line-height: 1;
        font-variant-ligatures: none;
      }
      #geofs-mcdu-panel .mcdu-cell.left { text-align: left; }
      #geofs-mcdu-panel .mcdu-cell.right { text-align: right; }
      /* SMALL font — labels only (≈ 2/3 height of large, same mono pitch) */
      #geofs-mcdu-panel .mcdu-cell.label {
        color: #e8ebe8;
        font-size: 0.65em;
        font-weight: 400;
        letter-spacing: 0.04em;
        transform: translateY(0.05em);
      }
      /* LARGE font — data values */
      #geofs-mcdu-panel .mcdu-cell.data {
        color: #00df70;
        font-size: 1em;
        font-weight: 700;
        letter-spacing: 0.015em;
      }
      #geofs-mcdu-panel .mcdu-cell.cyan { color: #25d9e8; }
      #geofs-mcdu-panel .mcdu-cell.amber { color: #ffb13b; }
      #geofs-mcdu-panel .mcdu-cell.green { color: #00df70; }
      #geofs-mcdu-panel .mcdu-cell.white { color: #f2f4f2; }
      #geofs-mcdu-panel .mcdu-cell.magenta { color: #e58cff; }
      #geofs-mcdu-panel .mcdu-cell.red { color: #ff5a5a; }
      /* LARGE font — scratchpad */
      #geofs-mcdu-panel .mcdu-scratch {
        display: flex;
        align-items: center;
        min-width: 0;
        overflow: hidden;
        color: #00df70;
        white-space: pre;
        font: inherit;
        font-size: 1em;
        font-weight: 700;
        line-height: 1;
        letter-spacing: 0.015em;
        position: relative;
        z-index: 2;
      }
      #geofs-mcdu-panel .mcdu-scratch.msg { color: #ffb13b; }
      /* Resize handle — bottom-right corner */
      #geofs-mcdu-panel .mcdu-resize {
        position: absolute;
        right: 0;
        bottom: 0;
        width: 18px;
        height: 18px;
        cursor: nwse-resize;
        z-index: 6;
        background:
          linear-gradient(135deg, transparent 0 55%, rgba(255,255,255,0.35) 55% 62%, transparent 62% 72%, rgba(255,255,255,0.35) 72% 78%, transparent 78%);
      }
      #geofs-mcdu-panel .mcdu-resize:hover {
        background:
          linear-gradient(135deg, transparent 0 50%, rgba(255,255,255,0.6) 50% 58%, transparent 58% 68%, rgba(255,255,255,0.6) 68% 75%, transparent 75%);
      }
      #geofs-mcdu-panel .mcdu-btn {
        position: absolute;
        background-color: transparent !important;
        background-size: 100% 100%;
        background-repeat: no-repeat;
        background-position: center;
        cursor: pointer;
        opacity: 1;
        transition: filter 0.08s, transform 0.05s;
        border: none !important;
        outline: none !important;
        padding: 0 !important;
        margin: 0 !important;
        box-shadow: none !important;
        appearance: none !important;
        -webkit-appearance: none !important;
        -moz-appearance: none !important;
        image-rendering: auto;
        /* kill any UA button chrome / white fill */
        color: transparent;
        font-size: 0;
        line-height: 0;
      }
      #geofs-mcdu-panel .mcdu-btn::-moz-focus-inner { border: 0; padding: 0; }
      #geofs-mcdu-panel .mcdu-btn:active {
        filter: brightness(1.35);
        transform: scale(0.96);
      }
      #geofs-mcdu-panel .mcdu-btn:focus { outline: none !important; }
      #geofs-mcdu-panel .mcdu-drag-handle {
        position: absolute;
        left: 0; right: 0; top: 0;
        height: 6%;
        cursor: move;
        z-index: 4;
        background: transparent;
      }
      #geofs-mcdu-close {
        position: absolute;
        top: 4px; right: 6px;
        z-index: 5;
        background: rgba(0,0,0,0.55);
        color: #ccc;
        border: 1px solid #555;
        border-radius: 3px;
        font-size: 11px;
        line-height: 1;
        padding: 3px 6px;
        cursor: pointer;
      }
      #geofs-mcdu-close:hover { color: #fff; border-color: #888; }
      #geofs-mcdu-toolbar-btn {
        margin-left: 4px;
      }
    `;
    document.head.appendChild(style);

    panelEl = document.createElement("div");
    panelEl.id = "geofs-mcdu-panel";
    panelEl.setAttribute("data-noblur", "true");

    const closeBtn = document.createElement("button");
    closeBtn.id = "geofs-mcdu-close";
    closeBtn.type = "button";
    closeBtn.textContent = "✕";
    closeBtn.title = "Close MCDU";
    closeBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      setOpen(false);
    });
    panelEl.appendChild(closeBtn);

    // Screen (A320-style 6 LSK pairs + title + scratchpad)
    screenEl = document.createElement("div");
    screenEl.className = "mcdu-screen";
    titleEl = document.createElement("div");
    titleEl.className = "mcdu-title";
    screenEl.appendChild(titleEl);

    const rowsWrap = document.createElement("div");
    rowsWrap.className = "mcdu-rows";
    lineEls = [];
    for (let i = 0; i < 12; i++) {
      const line = document.createElement("div");
      line.className = "mcdu-line";
      const left = document.createElement("span");
      left.className = "mcdu-cell left";
      const right = document.createElement("span");
      right.className = "mcdu-cell right";
      line.appendChild(left);
      line.appendChild(right);
      rowsWrap.appendChild(line);
      lineEls.push({ left, right });
    }
    screenEl.appendChild(rowsWrap);

    scratchEl = document.createElement("div");
    scratchEl.className = "mcdu-scratch";
    screenEl.appendChild(scratchEl);
    panelEl.appendChild(screenEl);

    // Resize handle (bottom-right)
    const resizeHandle = document.createElement("div");
    resizeHandle.className = "mcdu-resize";
    resizeHandle.title = "Drag to resize";
    panelEl.appendChild(resizeHandle);
    makeResizable(panelEl, resizeHandle);

    // Buttons — use <div> (not <button>) so no UA white/grey chrome shows through transparent PNGs
    BUTTONS.forEach((b) => {
      const el = document.createElement("div");
      el.className = "mcdu-btn";
      el.role = "button";
      el.tabIndex = 0;
      el.dataset.id = b.id;
      el.title = b.id;
      el.style.left = pct(b.left, LAYOUT_W);
      el.style.top = pct(b.top, LAYOUT_H);
      el.style.width = pct(b.w, LAYOUT_W);
      el.style.height = pct(b.h, LAYOUT_H);
      el.style.backgroundImage = `url("${BTN(b.file)}")`;
      el.style.backgroundColor = "transparent";
      const fire = (e) => {
        e.preventDefault();
        e.stopPropagation();
        handleButton(b);
      };
      el.addEventListener("click", fire);
      el.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") fire(e);
      });
      // Stop drag / GeoFS handlers when pressing a key
      el.addEventListener("mousedown", (e) => e.stopPropagation());
      el.addEventListener("pointerdown", (e) => e.stopPropagation());
      panelEl.appendChild(el);
    });

    // Drag from bezel / screen (not from keys or close)
    makeDraggable(panelEl);

    document.body.appendChild(panelEl);
    renderScreen();
  }

  function makeDraggable(el) {
    let dragging = false;
    let ox = 0, oy = 0;
    let pointerId = null;

    function isInteractive(t) {
      if (!t || !t.closest) return false;
      return !!(t.closest(".mcdu-btn") || t.closest(".mcdu-resize") || t.id === "geofs-mcdu-close" || t.closest("#geofs-mcdu-close"));
    }

    el.addEventListener("pointerdown", (e) => {
      if (e.button != null && e.button !== 0) return;
      if (isInteractive(e.target)) return;
      const rect = el.getBoundingClientRect();
      dragging = true;
      pointerId = e.pointerId;
      ox = e.clientX - rect.left;
      oy = e.clientY - rect.top;
      el.style.cursor = "grabbing";
      try { el.setPointerCapture(e.pointerId); } catch (_) {}
      e.preventDefault();
      e.stopPropagation();
    });

    el.addEventListener("pointermove", (e) => {
      if (!dragging) return;
      if (pointerId != null && e.pointerId !== pointerId) return;
      const x = Math.min(window.innerWidth - 40, Math.max(0, e.clientX - ox));
      const y = Math.min(window.innerHeight - 40, Math.max(0, e.clientY - oy));
      el.style.left = x + "px";
      el.style.top = y + "px";
      el.style.bottom = "auto";
      el.style.right = "auto";
    });

    function endDrag(e) {
      if (!dragging) return;
      if (pointerId != null && e && e.pointerId != null && e.pointerId !== pointerId) return;
      dragging = false;
      pointerId = null;
      el.style.cursor = "";
      try { if (e && e.pointerId != null) el.releasePointerCapture(e.pointerId); } catch (_) {}
    }

    el.addEventListener("pointerup", endDrag);
    el.addEventListener("pointercancel", endDrag);
    el.addEventListener("lostpointercapture", () => {
      dragging = false;
      pointerId = null;
      el.style.cursor = "";
    });
  }

  function makeResizable(el, handle) {
    let resizing = false;
    let startX = 0, startW = 0;
    const minW = 280;
    const maxW = Math.min(720, window.innerWidth * 0.95);
    const ratio = LAYOUT_H / LAYOUT_W;

    handle.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      e.stopPropagation();
      resizing = true;
      startX = e.clientX;
      startW = el.getBoundingClientRect().width;
      handle.setPointerCapture(e.pointerId);
    });
    handle.addEventListener("pointermove", (e) => {
      if (!resizing) return;
      const dx = e.clientX - startX;
      let w = Math.max(minW, Math.min(maxW, startW + dx));
      el.style.width = w + "px";
      el.style.height = (w * ratio) + "px";
      el.style.aspectRatio = "auto";
      el.style.maxHeight = "none";
      el.style.setProperty("--mcdu-w", w + "px");
    });
    function endResize(e) {
      if (!resizing) return;
      resizing = false;
      try { if (e && e.pointerId != null) handle.releasePointerCapture(e.pointerId); } catch (_) {}
      if (panelEl) panelEl.style.setProperty("--mcdu-w", el.offsetWidth + "px");
    }
    handle.addEventListener("pointerup", endResize);
    handle.addEventListener("pointercancel", endResize);
  }

  function renderScreen() {
    if (!screenEl) return;
    const { title, rows } = pageLines();
    titleEl.textContent = title;

    rows.forEach((r, i) => {
      const labelLine = lineEls[i * 2];
      const dataLine = lineEls[i * 2 + 1];
      labelLine.left.textContent = pad(r.Ll || "", 12, "left");
      labelLine.right.textContent = pad(r.Rl || "", 12, "right");
      labelLine.left.className = "mcdu-cell left label";
      labelLine.right.className = "mcdu-cell right label";
      dataLine.left.textContent = pad(r.L || "", 12, "left");
      dataLine.right.textContent = pad(r.R || "", 12, "right");
      dataLine.left.className = "mcdu-cell left data" + (r.Lc ? " " + r.Lc : "");
      dataLine.right.className = "mcdu-cell right data" + (r.Rc ? " " + r.Rc : "");
    });

    const sp = state.message || state.scratchpad || "";
    scratchEl.textContent = pad(sp, 24, "left");
    scratchEl.classList.toggle("msg", !!state.message);
    screenEl.style.filter = `brightness(${state.brightness})`;
    // keep font size in sync with panel width
    if (panelEl) panelEl.style.setProperty("--mcdu-w", panelEl.offsetWidth + "px");
    if (winctrlDevice && winctrlDevice.opened) winctrlFlushFrame();
  }

  // ---------------------------------------------------------------------------
  // Input handling
  // ---------------------------------------------------------------------------
  function setMessage(msg) {
    state.message = msg;
    setTimeout(() => {
      if (state.message === msg) {
        state.message = "";
        renderScreen();
      }
    }, 2500);
    renderScreen();
  }

  function handleButton(b) {
    switch (b.action) {
      case "char":
        if (state.message) state.message = "";
        if (state.scratchpad.length < 22) {
          state.scratchpad += b.arg;
        }
        break;
      case "clr":
        if (state.message) {
          state.message = "";
        } else if (state.scratchpad.length) {
          state.scratchpad = state.scratchpad.slice(0, -1);
        } else {
          // empty CLR → show CLR in scratchpad (Airbus behaviour)
          state.scratchpad = "CLR";
        }
        break;
      case "plusminus":
        if (state.scratchpad.startsWith("-")) {
          state.scratchpad = state.scratchpad.slice(1);
        } else if (state.scratchpad.length) {
          state.scratchpad = "-" + state.scratchpad;
        } else {
          state.scratchpad = "-";
        }
        break;
      case "page":
        if (b.arg === "INIT" && state.page === "INIT") {
          state.initPage = state.initPage === "A" ? "B" : "A";
        } else {
          state.page = b.arg;
          if (b.arg === "INIT") state.initPage = "A";
        }
        state.message = "";
        break;
      case "lsk":
        handleLsk(b.arg);
        break;
      case "slew":
        if (state.page === "F-PLN") {
          if (b.arg === "up") state.fplnScroll = Math.max(0, state.fplnScroll - 1);
          if (b.arg === "down") state.fplnScroll = Math.min(Math.max(0, state.fpln.length - 6), state.fplnScroll + 1);
        } else if (state.page === "SEC F-PLN") {
          if (b.arg === "up") state.secFplnScroll = Math.max(0, state.secFplnScroll - 1);
          if (b.arg === "down") state.secFplnScroll = Math.min(Math.max(0, state.secFpln.length - 3), state.secFplnScroll + 1);
        } else if (b.arg === "left" || b.arg === "right") {
          const pages = ["DIR","PROG","PERF","INIT","DATA","F-PLN","RAD NAV","FUEL PRED","SEC F-PLN","ATC COMM","MCDU MENU","AIRPORT"];
          const i = Math.max(0, pages.indexOf(state.page));
          state.page = pages[(i + (b.arg === "right" ? 1 : pages.length - 1)) % pages.length];
        }
        break;
      case "brt":
        state.brightness = Math.min(1.4, state.brightness + 0.1);
        break;
      case "dim":
        state.brightness = Math.max(0.4, state.brightness - 0.1);
        break;
      case "ovfy":
        if (state.page === "F-PLN") setMessage("OVFY: SELECT LEG FIRST");
        else setMessage("OVFY NOT AVAILABLE HERE");
        break;
      case "noop":
      default:
        break;
    }
    renderScreen();
  }

  function takeScratch() {
    const v = state.scratchpad.trim();
    state.scratchpad = "";
    return v;
  }

  function handleLsk(key) {
    const sp = state.scratchpad.trim();
    const isClr = sp === "CLR";

    if (state.page === "MCDU MENU") {
      if (key === "1L") { state.page = "INIT"; state.scratchpad = ""; return; }
      if (key === "6R" && sp.toUpperCase() === "SPERRY") {
        state.page = "MAINTENANCE";
        state.maintenancePage = "INDEX";
        state.scratchpad = "";
        state.message = "";
        renderScreen();
        return;
      }
      if (key === "6R") { state.page = "MCDU MENU"; return; }
      return;
    }

    if (state.page === "MAINTENANCE") {
      if (key === "6L") {
        if (state.maintenancePage === "INDEX") state.page = "MCDU MENU";
        else state.maintenancePage = "INDEX";
        state.scratchpad = "";
        renderScreen();
        return;
      }
      if (state.maintenancePage === "INDEX") {
        if (key === "1L") state.maintenancePage = "IDENT";
        else if (key === "2L") state.maintenancePage = "BITE";
        else if (key === "3L") { state.maintenancePage = "DISPLAY"; state.maintenanceTest = "PASS"; }
        else if (key === "2R") { state.maintenancePage = "KEY TEST"; state.maintenanceTest = "WAIT"; }
      } else if (state.maintenancePage === "KEY TEST") {
        state.maintenanceTest = key;
      }
      renderScreen();
      return;
    }

    if (state.page === "INIT" && state.initPage === "B") {
      const map = { "1L": ["zfw", "zfwcg"], "1R": ["block"], "2R": ["taxi"], "3L": ["trip"], "3R": ["routeRsv"], "4L": ["final"], "4R": ["minDest"], "5L": ["altn"], "5R": ["extra"] };
      const fields = map[key];
      if (fields) {
        if (isClr) {
          fields.forEach(field => state.initB[field] = field === "taxi" ? "0.2" : (field === "routeRsv" ? "5.0" : (field === "zfwcg" ? "--.-" : "---.-")));
          state.scratchpad = "";
        } else if (sp) {
          const parts = sp.toUpperCase().split("/");
          fields.forEach((field, i) => { const v = (parts[i] || (i === 0 ? parts[0] : "")).replace(/[^A-Z0-9.\-]/g, ""); if (v) state.initB[field] = v.slice(0, 5); });
          takeScratch();
        }
        renderScreen();
      }
      return;
    }

    if (state.page === "INIT") {
      // INIT A field entry follows the physical Airbus left/right LSK positions.
      if (key === "1L") {
        if (isClr) { state.scratchpad = ""; setMessage("CO RTE CLR"); }
        else if (sp) { state.coRoute = sp.toUpperCase().slice(0, 12); takeScratch(); }
        return;
      }
      if (key === "1R") {
        if (isClr) { state.from = "----"; state.to = "----"; state.scratchpad = ""; }
        else if (sp) {
          const parts = sp.toUpperCase().split("/");
          if (parts[0]) state.from = parts[0].replace(/[^A-Z0-9]/g, "").slice(0, 4) || state.from;
          if (parts[1]) state.to = parts[1].replace(/[^A-Z0-9]/g, "").slice(0, 4) || state.to;
          takeScratch();
          // Push DEP/DEST into native GeoFS flight plan when both ICAOs are set
          if (state.from && state.to && state.from !== "----" && state.to !== "----") {
            const n = pushFromToToNativeFp();
            if (n > 0) setMessage("FP " + state.from + "/" + state.to + " → GEOFS");
            else setMessage("FP COORDS MISSING");
          }
        }
        renderScreen(); return;
      }
      if (key === "2L") {
        if (isClr) { state.altn = "----"; state.scratchpad = ""; }
        else if (sp) { state.altn = sp.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 4); takeScratch(); }
        renderScreen(); return;
      }
      if (key === "2R") {
        // INIT REQUEST* loads the selected dispatch into the INIT FROM/TO fields.
        setMessage("INIT REQUEST*");
        if (state.dispatchSource === "SIMBRIEF") {
          importFromSimBrief();
        } else if (state.dispatchSource === "GEOFS") {
          const ok = syncFromGeofsFlightPlan(false);
          if (ok) setMessage("INIT " + state.from + "/" + state.to);
          else setMessage("NO GEOFS FP");
          renderScreen();
        } else if (state.dispatchSource === "RANDOM JOBS") {
          const ok = importFromRandomJobs(false);
          if (!ok) renderScreen();
        }
        return;
      }
      if (key === "3L") {
        if (isClr) { state.fltNbr = "------"; state.scratchpad = ""; }
        else if (sp) { state.fltNbr = sp.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 8); takeScratch(); }
        renderScreen(); return;
      }
      if (key === "3R") { setMessage("WIND REQUEST*"); return; }
      if (key === "5L") {
        if (isClr) { state.costIndex = "---"; state.scratchpad = ""; }
        else if (sp) {
          const n = parseInt(sp, 10);
          if (Number.isFinite(n) && n >= 0 && n <= 999 && /^\\d{1,3}$/.test(sp)) {
            state.costIndex = String(n);
            takeScratch();
          } else {
            setMessage("FORMAT ERROR");
          }
        }
        renderScreen(); return;
      }
      if (key === "4R") {
        if (isClr) { state.tropo = "36090"; state.scratchpad = ""; }
        else if (sp) { state.tropo = sp.replace(/[^0-9]/g, "").slice(0, 5); takeScratch(); }
        renderScreen(); return;
      }
      if (key === "5L") {
        if (isClr) { state.crzFl = "-----"; state.crzTemp = "---"; state.scratchpad = ""; }
        else if (sp) { const p = sp.toUpperCase().split("/"); if (p[0]) state.crzFl = p[0].slice(0, 5); if (p[1]) state.crzTemp = p[1].slice(0, 3); takeScratch(); }
        renderScreen(); return;
      }
      if (key === "5R") {
        if (isClr) { state.gndTemp = "---"; state.scratchpad = ""; }
        else if (sp) { state.gndTemp = sp.toUpperCase().slice(0, 3); takeScratch(); }
        renderScreen(); return;
      }
      // Bottom LSK pair is intentionally blank on the reference INIT page.
      if (key === "6L" || key === "6R") return;
      return;
    }

    if (state.page === "FUEL PRED") {
      const fuelMap = {
        "1L": ["taxi"], "1R": ["zfw", "zfwcg"], "2L": ["trip", "tripTime"],
        "2R": ["block"], "3L": ["reserve"], "4L": ["altn", "altnTime"],
        "5L": ["final", "finalTime"], "5R": ["tripWind"], "6L": ["minDest"],
        "6R": ["extra", "extraTime"]
      };
      const fields = fuelMap[key];
      if (fields) {
        if (isClr) {
          for (const field of fields) {
            state.fuelPred[field] = field === "reserve" ? "5.0" : (field === "tripWind" ? "HD000" : "--.-");
          }
          state.scratchpad = "";
        } else if (sp) {
          const parts = sp.toUpperCase().split("/");
          fields.forEach((field, index) => {
            const value = (parts[index] || (index === 0 ? parts[0] : "")).replace(/[^A-Z0-9.\-]/g, "");
            if (value) state.fuelPred[field] = value.slice(0, field.toLowerCase().includes("time") ? 4 : 5);
          });
          takeScratch();
        }
        renderScreen();
        return;
      }
    }

    if (state.page === "DIR") {
      if (key === "1L" && sp && !isClr) {
        state.dirTarget = sp.toUpperCase().trim();
        takeScratch();
        renderScreen();
        return;
      }
      if (key === "6R" || (key === "6L" && state.dirTarget)) {
        if (state.dirTarget) activateDirectTo(state.dirTarget);
        else setMessage("ENTER WAYPOINT");
        return;
      }
      if (key === "6L") { state.page = "F-PLN"; return; }
      return;
    }


    if (state.page === "COM AIRPORTS") {
      if (key === "6L") { state.page = "ATC COMM"; return; }
      const index = key === "1L" ? 0 : key === "1R" ? 1 : key === "2L" ? 2 :
        key === "2R" ? 3 : key === "3L" ? 4 : key === "3R" ? 5 : -1;
      if (index >= 0) {
        const airport = state.comAirports[index];
        if (airport) loadComAirport(airport);
        return;
      }
      if (key === "4L") { state.comAirports = findNearbyAirports(6); renderScreen(); return; }
      return;
    }

    if (state.page === "COM FREQUENCIES") {
      if (key === "6L") { state.page = "COM AIRPORTS"; return; }
      if (key === "6R") {
        if (state.comSelectedAirport) loadComAirport(state.comSelectedAirport);
        return;
      }
      // Row 1 is airport information, so frequency selection starts at 2L/2R.
      // Each visible frequency row maps directly to its matching LSK pair.
      const index = key === "2L" ? 0 : key === "2R" ? 1 :
        key === "3L" ? 2 : key === "3R" ? 3 :
        key === "4L" ? 4 : key === "4R" ? 5 :
        key === "5L" ? 6 : key === "5R" ? 7 : -1;
      if (index >= 0) {
        const item = state.comFrequencies[index];
        if (item) tuneNativeCom(item.frequency);
        return;
      }
      return;
    }

    if (state.page === "ATC COMM") {
      // 1L SQUAWK entry
      if (key === "1L" || key === "3L") {
        if (isClr) {
          state.squawk = "2000";
          const info = getFlightRadarInfo();
          info.squawk = "2000";
          state.scratchpad = "";
          setMessage("SQUAWK 2000");
        } else if (sp) {
          const sq = sp.replace(/\D/g, "").slice(0, 4);
          if (sq.length >= 1) {
            state.squawk = ("0000" + sq).slice(-4);
            try { localStorage.setItem("geofsMcduSquawk", state.squawk); } catch (_) {}
            const info = getFlightRadarInfo();
            info.squawk = state.squawk;
            takeScratch();
            setMessage("SQUAWK " + state.squawk);
          } else {
            setMessage("INVALID SQK");
          }
        }
        return;
      }
      // 2L FROM/TO override e.g. EGLL/LFPG
      if (key === "2L" && sp && sp.includes("/")) {
        const parts = sp.toUpperCase().split("/");
        if (parts[0]) state.from = parts[0].replace(/[^A-Z0-9]/g, "").slice(0, 4);
        if (parts[1]) state.to = parts[1].replace(/[^A-Z0-9]/g, "").slice(0, 4);
        takeScratch();
        return;
      }
      // 2R FLT NBR
      if (key === "2R") {
        if (isClr) { state.fltNbr = "------"; state.scratchpad = ""; }
        else if (sp) { state.fltNbr = sp.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 8); takeScratch(); }
        return;
      }
      // 3R open ATC screen
      if (key === "3R") {
        try {
          window.open("https://geofs-flightradar.duckdns.org/", "_blank", "noopener");
          setMessage("ATC SCREEN OPEN");
        } catch (e) {
          setMessage("POPUP BLOCKED");
        }
        return;
      }
      // 4L / 5L push MCDU → Flight Radar
      if (key === "4L" || key === "5L") {
        if (!isFlightRadarLoaded()) {
          console.warn("[MCDU] FR check:", {
            config: !!window.geofsFlightRadarConfig,
            info: window.geofsFlightInfo,
            saveBtn: !!document.getElementById("saveBtn"),
            fetchPlanBtn: !!document.getElementById("fetchPlanBtn"),
          });
          setMessage("NO FR UI — PRESS W");
          return;
        }
        const info = pushToFlightRadar({});
        if (info.confirmed && info.flightNo) {
          setMessage("FR " + info.flightNo + " " + info.departure + "/" + info.arrival);
        } else if (info.confirmed) {
          setMessage("OK DEP/ARR — SET FLT");
        } else {
          setMessage("NEED DEP/ARR");
        }
        return;
      }
      // 5R nearby airports and published COM frequencies
      if (key === "5R") {
        state.comAirports = findNearbyAirports(6);
        state.page = "COM AIRPORTS";
        renderScreen();
        return;
      }
      // 4R fetch from GeoFS FP first/last
      if (key === "4R") {
        const fp = getGeofsFlightPlan();
        const arr = fp && Array.isArray(fp.waypointArray) ? fp.waypointArray : [];
        if (arr.length >= 2) {
          const a = arr[0];
          const b = arr[arr.length - 1];
          const dep = (a.ident || a.navaid?.ident || "").toString().toUpperCase().slice(0, 4);
          const dst = (b.ident || b.navaid?.ident || "").toString().toUpperCase().slice(0, 4);
          if (dep) state.from = dep;
          if (dst) state.to = dst;
          setMessage("FP " + (dep || "----") + "/" + (dst || "----"));
        } else {
          setMessage("NO GEOFS FP");
        }
        return;
      }
      if (key === "6L") {
        state.page = "MCDU MENU";
        state.scratchpad = "";
        return;
      }
      return;
    }

    if (state.page === "DATA") {
      if (key === "2L") {
        const choices = ["SIMBRIEF", "GEOFS", "RANDOM JOBS"];
        const typed = sp.toUpperCase().replace(/[^A-Z ]/g, "").trim();
        if (!isClr && typed) {
          const match = choices.find(x => x === typed || x.startsWith(typed));
          if (!match) { setMessage("USE SIMBRIEF/GEOFS/RJ"); return; }
          state.dispatchSource = match;
          try { localStorage.setItem("geofsMcduDispatchSource", match); } catch (_) {}
          takeScratch();
        } else {
          const index = choices.indexOf(state.dispatchSource);
          state.dispatchSource = choices[(index + 1) % choices.length];
          try { localStorage.setItem("geofsMcduDispatchSource", state.dispatchSource); } catch (_) {}
          if (isClr) state.scratchpad = "";
        }
        renderScreen();
        return;
      }
      if (key === "2R") {
        if (sp && !isClr) {
          state.simbriefUser = sp.trim().slice(0, 32);
          try { localStorage.setItem("geofsMcduSimbriefUser", state.simbriefUser); } catch (_) {}
          takeScratch();
          setMessage("SB USER SET");
        } else {
          setMessage(state.simbriefUser ? "SB " + state.simbriefUser : "ENTER SB USER");
        }
        return;
      }
      if (key === "5L") {
        if (state.dispatchSource === "SIMBRIEF") importFromSimBrief();
        else if (state.dispatchSource === "GEOFS") {
          const ok = syncFromGeofsFlightPlan(false);
          setMessage(ok ? "GEOFS FP LOADED" : "NO GEOFS FP");
        } else if (state.dispatchSource === "RANDOM JOBS") importFromRandomJobs(true);
        return;
      }
      if (key === "6L") { state.page = "MCDU MENU"; return; }
    }

    if (state.page === "PERF" || state.page === "TAKE OFF") {
      // A320 PERF TAKE OFF LSK map
      // 1L V1  2L VR  3L V2  4L TRANS ALT  5L THR RED/ACC
      // 1R TO SHIFT  2R FLAPS/THS  3R FLEX  4R (blank)  5R ENG OUT ACC  6R NEXT PHASE
      const speedKey = { "1L": "v1", "2L": "vr", "3L": "v2" }[key];
      if (speedKey) {
        if (isClr) {
          state[speedKey] = null;
          state.scratchpad = "";
          publishTakeoffSpeeds();
          renderScreen();
          return;
        }
        if (sp) {
          const n = parseInt(sp.replace(/[^0-9]/g, ""), 10);
          if (Number.isFinite(n) && n >= 30 && n <= 250) {
            state[speedKey] = n;
            takeScratch();
            publishTakeoffSpeeds();
            // Validate V1 ≤ VR ≤ V2
            if (state.v1 != null && state.vr != null && state.v1 > state.vr) setMessage("V1/VR/V2 DISAGREE");
            else if (state.vr != null && state.v2 != null && state.vr > state.v2) setMessage("V1/VR/V2 DISAGREE");
            else setMessage(speedKey.toUpperCase() + " " + n);
          } else {
            setMessage("FORMAT ERROR");
            state.scratchpad = "";
          }
        }
        return;
      }
      if (key === "1R") {
        if (isClr) { state.toShift = ""; state.scratchpad = ""; }
        else if (sp) { state.toShift = sp.replace(/[^0-9]/g, "").slice(0, 5); takeScratch(); }
        return;
      }
      if (key === "2R") {
        if (isClr) { state.flaps = ""; state.ths = ""; state.scratchpad = ""; }
        else if (sp) {
          const p = sp.toUpperCase().split("/");
          if (p[0]) state.flaps = p[0].replace(/[^0-9]/g, "").slice(0, 1);
          if (p[1]) state.ths = p[1].slice(0, 6);
          takeScratch();
        }
        return;
      }
      if (key === "3R") {
        if (isClr) { state.flexTemp = ""; state.scratchpad = ""; }
        else if (sp) {
          const n = parseInt(sp.replace(/[^0-9\-]/g, ""), 10);
          if (Number.isFinite(n) && n >= -20 && n <= 99) { state.flexTemp = String(n); takeScratch(); }
          else setMessage("FORMAT ERROR");
        }
        return;
      }
      if (key === "4L") {
        if (isClr) { state.transAlt = "-----"; state.scratchpad = ""; }
        else if (sp) { state.transAlt = sp.replace(/[^0-9]/g, "").slice(0, 5) || "-----"; takeScratch(); }
        return;
      }
      if (key === "5L") {
        if (isClr) { state.thrRed = "-----"; state.acc = "-----"; state.scratchpad = ""; }
        else if (sp) {
          const p = sp.split("/");
          if (p[0]) state.thrRed = p[0].replace(/[^0-9]/g, "").slice(0, 5);
          if (p[1]) state.acc = p[1].replace(/[^0-9]/g, "").slice(0, 5);
          takeScratch();
        }
        return;
      }
      if (key === "5R") {
        if (isClr) { state.engOutAcc = "-----"; state.scratchpad = ""; }
        else if (sp) { state.engOutAcc = sp.replace(/[^0-9]/g, "").slice(0, 5) || "-----"; takeScratch(); }
        return;
      }
      if (key === "6R") {
        // NEXT PHASE — cycle TAKE OFF → CLB (simplified)
        state.perfPhase = state.perfPhase === "TAKE OFF" ? "CLB" : "TAKE OFF";
        setMessage(state.perfPhase);
        return;
      }
      return;
    }

    if (state.page === "RAD NAV") {
      const map = {
        "1L": "vor1", "1R": "vor2", "2L": "vor1Crs", "2R": "vor2Crs",
        "3L": "ils", "4L": "ilsCrs", "5L": "adf1", "5R": "adf2"
      };
      const field = map[key];
      if (field) {
        if (isClr) {
          state[field] = field.includes("Crs") || field.startsWith("adf") ? (field.startsWith("adf") ? "----" : "---") : "---.-";
          state.scratchpad = "";
        } else if (sp) {
          state[field] = sp.toUpperCase().replace(/[^0-9A-Z.\-]/g, "").slice(0, 6);
          takeScratch();
        }
        return;
      }
    }

    if (state.page === "SEC F-PLN") {
      if (key === "1L") {
        state.secFpln = state.fpln.map(w => ({...w}));
        setMessage("SEC F-PLN COPIED");
        return;
      }
      if (key === "1R") {
        if (!state.secFpln.length) { setMessage("NO SEC F-PLN"); return; }
        const old = state.fpln.map(w => ({...w}));
        state.fpln = state.secFpln.map(w => ({...w}));
        state.secFpln = old;
        state.fplnSource = "SEC F-PLN";
        const n = routeToNative(state.fpln);
        setMessage(n ? "SEC F-PLN ACTIVATED" : "ROUTE NOT PUSHED");
        state.page = "F-PLN";
        return;
      }
      if (key === "2L") { state.secFpln = []; setMessage("SEC F-PLN DELETED"); return; }
      if (key === "6L") { state.page = "MCDU MENU"; return; }
      return;
    }

    if (state.page === "F-PLN") {
      const row = parseInt(key[0], 10) - 1;
      const idx = state.fplnScroll + row;
      if (sp && !isClr && row >= 0 && row < 6) {
        const existing = state.fpln[idx];
        if (!existing) { setMessage("NO WAYPOINT"); return; }
        const replacement = sp.toUpperCase().trim();
        const match = state.fpln.find(w => w.name.toUpperCase() === replacement);
        if (!match) { setMessage("WPT NOT IN DB"); return; }
        state.fpln[idx] = {...match};
        const n = routeToNative(state.fpln);
        takeScratch();
        setMessage(n ? "F-PLN UPDATED" : "ROUTE NOT PUSHED");
      } else if (isClr && row >= 0 && row < 6 && state.fpln[idx]) {
        state.fpln.splice(idx, 1);
        routeToNative(state.fpln);
        state.scratchpad = "";
        setMessage("WPT DELETED");
      }
      return;
    }

    // Generic: LSK with scratchpad shows a feedback message
    if (sp) {
      setMessage(sp.toUpperCase() + " → " + key);
      takeScratch();
    }
  }

  /** Publish V1/VR/V2 for the Takeoff Callouts userscript (and others). */
  function publishTakeoffSpeeds() {
    const payload = {
      v1: state.v1,
      rotate: state.vr, // VR = rotate
      vr: state.vr,
      v2: state.v2,
      source: "GeoFS-Better-MCDU",
      updatedAt: Date.now()
    };
    window.GeoFSTakeoffSpeeds = payload;
    window.geofsMcduTakeoffSpeeds = payload;
    try {
      window.dispatchEvent(new CustomEvent("geofs-mcdu-speeds", { detail: payload }));
    } catch (_) {}
  }

  // Keyboard support when panel is open
  function onKeyDown(e) {
    if (!state.open) return;
    // Don't capture if user is typing in a normal GeoFS field
    const tag = (e.target && e.target.tagName) || "";
    if (tag === "INPUT" || tag === "TEXTAREA") return;

    const k = e.key;
    if (state.page === "MAINTENANCE" && state.maintenancePage === "KEY TEST" && k.length === 1) {
      state.maintenanceTest = k.toUpperCase();
      renderScreen();
    }
    if (k.length === 1 && /[A-Za-z0-9.\/ \-]/.test(k)) {
      e.preventDefault();
      e.stopPropagation();
      if (state.message) state.message = "";
      if (state.scratchpad.length < 22) {
        state.scratchpad += k.toUpperCase() === k || /[0-9.\/ \-]/.test(k) ? k.toUpperCase() : k.toUpperCase();
        // normalize space
        if (k === " ") state.scratchpad = state.scratchpad.slice(0, -1) + " ";
      }
      renderScreen();
      return;
    }
    if (k === "Backspace") {
      e.preventDefault();
      handleButton({ action: "clr" });
      return;
    }
    if (k === "Escape") {
      e.preventDefault();
      setOpen(false);
      return;
    }
  }


  // ---------------------------------------------------------------------------
  // WINCTRL / WinWing physical MCDU — WebHID display output
  // Protocol constants and initialization bytes ported from the user's
  // uploaded mcdu-driver.py. Hardware output only; see limitations below.
  // ---------------------------------------------------------------------------
  const WINCTRL_VID = 0x4098;
  const WINCTRL_PID = 0xBB36;
  const WINCTRL_ROWS = 14;
  const WINCTRL_COLS = 24;
  const WINCTRL_BUFFER_SIZE = 1024;
  const WINCTRL_PACKET_PACING_MS = 2;
  const WINCTRL_CMD_CURSOR_HOME = [240,0,1,56,50,187,0,0,30,1,0,0,196,36,10,0,0,0,0,0,0,50,187,0,0,24,1,0,0,196,36,10,0,0,8,0,0,0,52,0,24,0,14,0,24,0,50,187,0,0,25,1,0,0,196,36,10,0,0,14,0,0,0,0];
  const WINCTRL_INIT_SEQUENCE = [[240,0,1,56,50,187,0,0,30,1,0,0,196,36,10,0,0,0,0,0,0,50,187,0,0,24,1,0,0,196,36,10,0,0,8,0,0,0,52,0,24,0,14,0,24,0,50,187,0,0,25,1,0,0,196,36,10,0,0,14,0,0,0,0],[240,0,2,56,0,0,0,1,0,5,0,0,0,2,0,0,0,0,0,0,0,50,187,0,0,25,1,0,0,196,36,10,0,0,14,0,0,0,1,0,6,0,0,0,3,0,0,0,0,0,0,0,50,187,0,0,25,1,0,0,0,0,0,0],[240,0,3,56,118,114,25,0,0,14,0,0,0,2,0,0,0,0,255,4,0,0,0,0,0,0,0,50,187,0,0,25,1,0,0,118,114,25,0,0,14,0,0,0,2,0,0,165,255,255,5,0,0,0,0,0,0,0,50,187,0,0,0,0],[240,0,4,56,0,0,25,1,0,0,118,114,25,0,0,14,0,0,0,2,0,255,255,255,255,6,0,0,0,0,0,0,0,50,187,0,0,25,1,0,0,118,114,25,0,0,14,0,0,0,2,0,255,255,0,255,7,0,0,0,0,0,0,0],[240,0,5,56,0,0,0,0,50,187,0,0,25,1,0,0,118,114,25,0,0,14,0,0,0,2,0,61,255,0,255,8,0,0,0,0,0,0,0,50,187,0,0,25,1,0,0,118,114,25,0,0,14,0,0,0,2,0,255,99,0,0,0,0],[240,0,6,56,255,255,9,0,0,0,0,0,0,0,50,187,0,0,25,1,0,0,118,114,25,0,0,14,0,0,0,2,0,0,0,255,255,10,0,0,0,0,0,0,0,50,187,0,0,25,1,0,0,118,114,25,0,0,14,0,0,0,0,0],[240,0,7,56,0,0,2,0,0,255,255,255,11,0,0,0,0,0,0,0,50,187,0,0,25,1,0,0,118,114,25,0,0,14,0,0,0,2,0,66,92,97,255,12,0,0,0,0,0,0,0,50,187,0,0,25,1,0,0,118,0,0,0,0],[240,0,8,56,114,25,0,0,14,0,0,0,2,0,119,119,119,255,13,0,0,0,0,0,0,0,50,187,0,0,25,1,0,0,118,114,25,0,0,14,0,0,0,2,0,94,115,121,255,14,0,0,0,0,0,0,0,50,187,0,0,0,0,0],[240,0,9,56,0,25,1,0,0,118,114,25,0,0,14,0,0,0,3,0,32,32,32,255,15,0,0,0,0,0,0,0,50,187,0,0,25,1,0,0,118,114,25,0,0,14,0,0,0,3,0,0,165,255,255,16,0,0,0,0,0,0,0,0],[240,0,10,56,0,0,0,50,187,0,0,25,1,0,0,118,114,25,0,0,14,0,0,0,3,0,255,255,255,255,17,0,0,0,0,0,0,0,50,187,0,0,25,1,0,0,118,114,25,0,0,14,0,0,0,3,0,255,255,0,0,0,0,0],[240,0,11,56,255,18,0,0,0,0,0,0,0,50,187,0,0,25,1,0,0,118,114,25,0,0,14,0,0,0,3,0,61,255,0,255,19,0,0,0,0,0,0,0,50,187,0,0,25,1,0,0,118,114,25,0,0,14,0,0,0,0,0,0],[240,0,12,56,0,3,0,255,99,255,255,20,0,0,0,0,0,0,0,50,187,0,0,25,1,0,0,118,114,25,0,0,14,0,0,0,3,0,0,0,255,255,21,0,0,0,0,0,0,0,50,187,0,0,25,1,0,0,118,114,0,0,0,0],[240,0,13,56,25,0,0,14,0,0,0,3,0,0,255,255,255,22,0,0,0,0,0,0,0,50,187,0,0,25,1,0,0,118,114,25,0,0,14,0,0,0,3,0,66,92,97,255,23,0,0,0,0,0,0,0,50,187,0,0,0,0,0,0],[240,0,14,56,25,1,0,0,118,114,25,0,0,14,0,0,0,3,0,119,119,119,255,24,0,0,0,0,0,0,0,50,187,0,0,25,1,0,0,118,114,25,0,0,14,0,0,0,3,0,94,115,121,255,25,0,0,0,0,0,0,0,0,0],[240,0,15,56,0,0,50,187,0,0,25,1,0,0,118,114,25,0,0,14,0,0,0,4,0,0,0,0,0,26,0,0,0,0,0,0,0,50,187,0,0,25,1,0,0,118,114,25,0,0,14,0,0,0,4,0,1,0,0,0,0,0,0,0],[240,0,16,56,27,0,0,0,0,0,0,0,50,187,0,0,25,1,0,0,118,114,25,0,0,14,0,0,0,4,0,2,0,0,0,28,0,0,0,0,0,0,0,50,187,0,0,26,1,0,0,118,114,25,0,0,1,0,0,0,0,0,0,0],[240,0,17,18,2,50,187,0,0,28,1,0,0,118,114,25,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0]];
  const WINCTRL_COLORS = { green: 0x0084, white: 0x0042, cyan: 0x0063, amber: 0x0021, magenta: 0x00A5, red: 0x00C6 };
  let winctrlDevice = null;
  let winctrlBusy = false;
  let winctrlLastFrame = '';
  let winctrlInputHandler = null;
  const winctrlInputReports = [];

  function winctrlSetStatus(message) {
    const el = document.getElementById('geofs-mcdu-winctrl-status');
    if (el) el.textContent = message;
  }

  function winctrlColor(code) {
    if (code === 'cyan') return WINCTRL_COLORS.cyan;
    if (code === 'amber') return WINCTRL_COLORS.amber;
    if (code === 'red') return WINCTRL_COLORS.red;
    if (code === 'magenta') return WINCTRL_COLORS.magenta;
    if (code === 'white') return WINCTRL_COLORS.white;
    return WINCTRL_COLORS.green;
  }

  function winctrlPutLine(buffer, row, text, color) {
    const value = String(text == null ? '' : text).toUpperCase().slice(0, WINCTRL_COLS).padEnd(WINCTRL_COLS, ' ');
    for (let col = 0; col < WINCTRL_COLS; col++) {
      const offset = (row * WINCTRL_COLS + col) * 3;
      const c = color & 0xffff;
      buffer[offset] = c & 0xff;
      buffer[offset + 1] = (c >> 8) & 0xff;
      const code = value.charCodeAt(col);
      buffer[offset + 2] = code >= 0x20 && code <= 0x7e ? code : 0x20;
    }
  }

  function winctrlBuildFrame() {
    const frame = new Uint8Array(WINCTRL_BUFFER_SIZE);
    // Match the driver's white-space initialization, including the 16-byte tail.
    for (let i = 0; i < frame.length; i += 3) {
      if (i + 2 < frame.length) {
        frame[i] = 0x42; frame[i + 1] = 0x00; frame[i + 2] = 0x20;
      }
    }
    const model = pageLines();
    winctrlPutLine(frame, 0, pad(model.title, 24, 'left'), WINCTRL_COLORS.white);
    model.rows.forEach((r, i) => {
      const labelLine = pad(r.Ll || '', 12, 'left') + pad(r.Rl || '', 12, 'right');
      const dataLine = pad(r.L || '', 12, 'left') + pad(r.R || '', 12, 'right');
      winctrlPutLine(frame, 1 + i * 2, labelLine, WINCTRL_COLORS.white);
      // Data colours can differ between left and right halves.
      winctrlPutLine(frame, 2 + i * 2, pad(r.L || '', 12, 'left') + pad(r.R || '', 12, 'right'), WINCTRL_COLORS.green);
      const leftColor = winctrlColor(r.Lc);
      const rightColor = winctrlColor(r.Rc);
      for (let col = 0; col < 24; col++) {
        const offset = ((2 + i * 2) * 24 + col) * 3;
        const c = col < 12 ? leftColor : rightColor;
        frame[offset] = c & 255; frame[offset + 1] = (c >> 8) & 255;
      }
    });
    const scratch = state.message || state.scratchpad || '';
    winctrlPutLine(frame, 13, pad(scratch, 24, 'left'), state.message ? WINCTRL_COLORS.amber : WINCTRL_COLORS.green);
    return frame;
  }

  function winctrlSendReport(reportId, payload) {
    // hidapi device.write() takes [report ID, payload...]. WebHID separates
    // that first byte into sendReport(reportId, payload), so do not send the
    // report-ID byte twice.
    return winctrlDevice.sendReport(reportId, payload);
  }

  async function winctrlSendRawCommand(command) {
    if (!command || !command.length) return;
    await winctrlSendReport(command[0], new Uint8Array(command.slice(1)));
  }

  function winctrlAttachInputMonitor(device) {
    if (winctrlInputHandler && winctrlDevice) {
      try { winctrlDevice.removeEventListener('inputreport', winctrlInputHandler); } catch (_) {}
    }
    winctrlInputHandler = event => {
      const bytes = [];
      for (let i = 0; i < event.data.byteLength; i++) bytes.push(event.data.getUint8(i));
      const report = { reportId: event.reportId, data: bytes, time: Date.now() };
      winctrlInputReports.push(report);
      if (winctrlInputReports.length > 40) winctrlInputReports.shift();
      // The supplied Python file documents display output, not keypad input.
      // Keep raw reports visible so a real device can be mapped without guessing.
      console.log('[MCDU WINCTRL INPUT] reportId=' + event.reportId + ' data=' + bytes.map(v => v.toString(16).padStart(2, '0')).join(' '));
    };
    device.addEventListener('inputreport', winctrlInputHandler);
    window.geofsMcdu = window.geofsMcdu || {};
    window.geofsMcdu.getWinCtrlInputReports = () => winctrlInputReports.slice();
  }

  async function winctrlInitialize() {
    // Mirror mcdu-driver.py: sanitize, configure, brightness, cursor-home.
    const emptyPayload = new Uint8Array(63);
    for (let i = 0; i < 20; i++) {
      await winctrlSendReport(0xF2, emptyPayload);
      await new Promise(resolve => setTimeout(resolve, 1));
    }
    await new Promise(resolve => setTimeout(resolve, 100));
    for (const command of WINCTRL_INIT_SEQUENCE) {
      await winctrlSendRawCommand(command);
      await new Promise(resolve => setTimeout(resolve, 10));
    }
    await winctrlSendRawCommand([0x02,0x32,0xbb,0,0,3,0x49,0,255,0,0,0,0,0]);
    await winctrlSendRawCommand([0x02,0x32,0xbb,0,0,3,0x49,1,255,0,0,0,0,0]);
    await new Promise(resolve => setTimeout(resolve, 200));
    await winctrlSendRawCommand(WINCTRL_CMD_CURSOR_HOME);
    await new Promise(resolve => setTimeout(resolve, 200));
  }

  async function winctrlFlushFrame() {
    if (!winctrlDevice || !winctrlDevice.opened || winctrlBusy) return;
    winctrlBusy = true;
    try {
      const frame = winctrlBuildFrame();
      const signature = Array.from(frame).join(',');
      if (signature === winctrlLastFrame) return;
      let ptr = 0;
      while (ptr < frame.length) {
        const count = Math.min(63, frame.length - ptr);
        const payload = new Uint8Array(63);
        payload.set(frame.subarray(ptr, ptr + count));
        await winctrlSendReport(0xF2, payload);
        ptr += count;
        await new Promise(resolve => setTimeout(resolve, WINCTRL_PACKET_PACING_MS));
      }
      winctrlLastFrame = signature;
    } catch (error) {
      console.error('[MCDU WINCTRL] Display write failed:', error);
      winctrlSetStatus('WINCTRL write error — reconnect');
    } finally {
      winctrlBusy = false;
    }
  }

  async function winctrlConnect() {
    if (!navigator.hid) {
      winctrlSetStatus('WebHID unavailable — use Chrome or Edge on HTTPS');
      return;
    }
    try {
      let devices = await navigator.hid.getDevices();
      let device = devices.find(d => d.vendorId === WINCTRL_VID && d.productId === WINCTRL_PID);
      if (!device) {
        const selected = await navigator.hid.requestDevice({ filters: [{ vendorId: WINCTRL_VID, productId: WINCTRL_PID }] });
        device = selected && selected[0];
      }
      if (!device) return;
      if (!device.opened) await device.open();
      winctrlDevice = device;
      winctrlLastFrame = '';
      winctrlAttachInputMonitor(device);
      await winctrlInitialize();
      await winctrlFlushFrame();
      winctrlSetStatus('WINCTRL connected — display active; keypad reports monitored');
      console.log('[MCDU WINCTRL] Connected:', device.productName || 'WINCTRL MCDU');
    } catch (error) {
      console.error('[MCDU WINCTRL] Connection failed:', error);
      winctrlSetStatus('WINCTRL connection failed: ' + (error && error.message ? error.message : 'unknown error'));
    }
  }

  function winctrlDisconnect() {
    if (winctrlDevice) {
      if (winctrlInputHandler) {
        try { winctrlDevice.removeEventListener('inputreport', winctrlInputHandler); } catch (_) {}
      }
      try { winctrlDevice.close(); } catch (_) {}
    }
    winctrlInputHandler = null;
    winctrlDevice = null;
    winctrlLastFrame = '';
    winctrlSetStatus('WINCTRL disconnected');
  }

  if (navigator.hid && navigator.hid.addEventListener) {
    navigator.hid.addEventListener('disconnect', event => {
      if (winctrlDevice && event.device === winctrlDevice) {
        if (winctrlInputHandler) {
          try { event.device.removeEventListener('inputreport', winctrlInputHandler); } catch (_) {}
        }
        winctrlInputHandler = null;
        winctrlDevice = null;
        winctrlLastFrame = '';
        winctrlSetStatus('WINCTRL disconnected');
      }
    });
  }

  // ---------------------------------------------------------------------------
  // Open / close + toolbar button
  // ---------------------------------------------------------------------------
  function setOpen(open) {
    state.open = open;
    buildPanel();
    panelEl.classList.toggle("open", open);
    if (open) {
      panelEl.style.setProperty("--mcdu-w", panelEl.offsetWidth + "px");
      renderScreen();
    }
  }

  function toggle() {
    setOpen(!state.open);
  }

  function addToolbarButton() {
    const bottom = document.querySelector(".geofs-ui-bottom");
    if (!bottom) return false;
    if (document.getElementById("geofs-mcdu-toolbar-btn")) return true;

    const btn = document.createElement("button");
    btn.id = "geofs-mcdu-toolbar-btn";
    btn.type = "button";
    btn.className = "mdl-button mdl-js-button geofs-f-standard-ui";
    btn.textContent = "GeoFS FMC/MCDU";
    btn.title = "Open Airbus-style MCDU";
    btn.addEventListener("click", (e) => {
      e.preventDefault();
      e.stopPropagation();
      toggle();
    });

    // Prefer inserting among existing UI buttons rather than floating centre
    bottom.appendChild(btn);

    const hw = document.createElement("button");
    hw.id = "geofs-mcdu-winctrl-btn";
    hw.type = "button";
    hw.className = "mdl-button mdl-js-button geofs-f-standard-ui";
    hw.textContent = "Connect WINCTRL";
    hw.title = "Connect a WINCTRL / WinWing MCDU display using WebHID";
    hw.addEventListener("click", (e) => {
      e.preventDefault(); e.stopPropagation();
      winctrlConnect();
    });
    bottom.appendChild(hw);

    const status = document.createElement("span");
    status.id = "geofs-mcdu-winctrl-status";
    status.textContent = "WINCTRL not connected";
    status.style.cssText = "display:inline-block;margin:0 8px;font-size:11px;color:#ddd;vertical-align:middle;";
    bottom.appendChild(status);
    return true;
  }

  // ---------------------------------------------------------------------------
  // Boot: wait for GeoFS UI
  // ---------------------------------------------------------------------------
  function tryInit() {
    if (addToolbarButton()) {
      buildPanel();
      document.addEventListener("keydown", onKeyDown, true);
      console.log("[GeoFS Better MCDU] loaded v2.2.0 (A320 colour model + interactive INIT/PERF/RAD NAV + SimBrief + WINCTRL)");
      publishTakeoffSpeeds();
      window.geofsMcdu = window.geofsMcdu || {};
      window.geofsMcdu.getTakeoffSpeeds = function () {
        return {
          v1: state.v1,
          rotate: state.vr,
          vr: state.vr,
          v2: state.v2
        };
      };
      window.geofsMcdu.setTakeoffSpeeds = function (v1, vr, v2) {
        if (v1 != null) state.v1 = v1;
        if (vr != null) state.vr = vr;
        if (v2 != null) state.v2 = v2;
        publishTakeoffSpeeds();
        renderScreen();
      };
      window.geofsMcdu.pushToFlightRadar = function (opts) {
        return pushToFlightRadar(opts || {});
      };
      window.geofsMcdu.getFlightRadarInfo = function () {
        return getFlightRadarInfo();
      };
      window.geofsMcdu.isFlightRadarLoaded = isFlightRadarLoaded;

      // Flight Radar loads async via GM_xmlhttpRequest + eval — poll and refresh ATC page
      let lastRadar = isFlightRadarLoaded();
      setInterval(function () {
        const now = isFlightRadarLoaded();
        if (now !== lastRadar) {
          lastRadar = now;
          console.log("[MCDU] Flight Radar detection →", now);
          if (state.open && state.page === "ATC COMM") renderScreen();
        }
      }, 1500);

      console.log("[MCDU] Flight Radar present on init?", isFlightRadarLoaded());
      return;
    }
    setTimeout(tryInit, 1000);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => setTimeout(tryInit, 1500));
  } else {
    setTimeout(tryInit, 1500);
  }
})();