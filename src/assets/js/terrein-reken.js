/* Rekenwerk voor "Past een bluswatertank op uw terrein?": van meters naar pixels en terug.
   Staat los van de pagina, zodat scripts/test-terrein.mjs de schaal met node kan narekenen. */
(function (root) {
  'use strict';
  var RAD = Math.PI / 180, AARDE = 6378137;
  root.EFTerrein = {
    /** Meter per pixel. De kaart is Web Mercator en tekent Nederland ruim 1,6 keer te groot; cos() rekent dat terug. */
    meterPerPx: function (lat, zoom) { return 156543.03392 * Math.cos(lat * RAD) / Math.pow(2, zoom); },
    /** Lengte- en breedtegraad → pixels op de wereldkaart (tegels van 256 px), en terug. */
    naarPx: function (p, zoom) {
      var n = 256 * Math.pow(2, zoom), s = Math.sin(p.lat * RAD);
      return { x: (p.lng + 180) / 360 * n, y: (.5 - Math.log((1 + s) / (1 - s)) / (4 * Math.PI)) * n };
    },
    naarGraden: function (x, y, zoom) {
      var n = 256 * Math.pow(2, zoom);
      return { lng: x / n * 360 - 180, lat: Math.atan(Math.sinh(Math.PI * (1 - 2 * y / n))) / RAD };
    },
    /** Verplaatst een punt een aantal meter naar rechts (oost) en omlaag (zuid). */
    verschuif: function (p, rechts, omlaag) {
      return { lng: p.lng + rechts / (AARDE * Math.cos(p.lat * RAD)) / RAD, lat: p.lat - omlaag / AARDE / RAD };
    },
    /** Hoeveel meter ligt b rechts van en onder a? */
    meters: function (a, b) { return { x: (b.lng - a.lng) * RAD * AARDE * Math.cos(a.lat * RAD), y: (a.lat - b.lat) * RAD * AARDE }; },
    /** Een punt om de oorsprong draaien, met de klok mee in graden. */
    draai: function (x, y, hoek) { var c = Math.cos(hoek * RAD), s = Math.sin(hoek * RAD); return { x: x * c - y * s, y: x * s + y * c }; },
    /** Hoek voor tekst langs een lijn: nooit op de kop. */
    rechtop: function (hoek) { var h = ((hoek + 90) % 180 + 180) % 180 - 90; return h; },
    /** Ruimte die een tank inneemt, met aan alle kanten evenveel vrije ruimte. */
    vlak: function (l, b, vrij) { return { l: l + 2 * vrij, b: b + 2 * vrij }; },
    /** Schaalbalk: de grootste ronde lengte in meters die binnen `max` pixels past. */
    schaalbalk: function (mpp, max) {
      var m = [1, 2, 5, 10, 20, 50, 100, 200, 500].filter(function (x) { return x / mpp <= max; }).pop() || 1;
      return { m: m, px: m / mpp };
    }
  };
})(typeof window === 'undefined' ? globalThis : window);
