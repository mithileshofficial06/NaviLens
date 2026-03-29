// GPS + compass for NaviLens. Exposes LocationManager.* and ticks every frame.

var LocationManager = {};

// ✅ FIX: bootDone and bootTimer must be outside the IIFE so the UpdateEvent closure can access them
var bootDone = false;
var bootTimer = 0;

(function () {
  var userLat = 0;
  var userLng = 0;
  var userHeading = 0;
  var locationReady = false;
  var demoMode = false;

  // Chennai demo anchor — used if GPS is not available in preview / denied permission
  var DEMO_LAT = 13.0651;
  var DEMO_LNG = 80.2686;

  LocationManager.getDistance = function (lat1, lng1, lat2, lng2) {
    var R = 6371000;
    var dLat = (lat2 - lat1) * Math.PI / 180;
    var dLng = (lng2 - lng1) * Math.PI / 180;
    var a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos((lat1 * Math.PI) / 180) *
        Math.cos((lat2 * Math.PI) / 180) *
        Math.sin(dLng / 2) *
        Math.sin(dLng / 2);
    return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  };

  LocationManager.getBearing = function (lat1, lng1, lat2, lng2) {
    var dLng = (lng2 - lng1) * Math.PI / 180;
    var r1 = (lat1 * Math.PI) / 180;
    var r2 = (lat2 * Math.PI) / 180;
    var y = Math.sin(dLng) * Math.cos(r2);
    var x =
      Math.cos(r1) * Math.sin(r2) -
      Math.sin(r1) * Math.cos(r2) * Math.cos(dLng);
    return ((Math.atan2(y, x) * 180) / Math.PI + 360) % 360;
  };

  LocationManager.formatDistance = function (metres) {
    if (metres < 1000) {
      return Math.round(metres) + "m";
    }
    return (metres / 1000).toFixed(1) + "km";
  };

  LocationManager.isReady = function () {
    return locationReady;
  };

  LocationManager.isDemoMode = function () {
    return demoMode;
  };

  LocationManager.enableDemoMode = function () {
    demoMode = true;
    locationReady = true;
    userLat = DEMO_LAT;
    userLng = DEMO_LNG;
    userHeading = 0;
    print("NaviLens: demo location active (near Parthasarathy Temple). Grant Location in Snapchat for live GPS.");
  };

  LocationManager.getUserLat = function () { return userLat; };
  LocationManager.getUserLng = function () { return userLng; };
  LocationManager.getUserHeading = function () { return userHeading; };

  LocationManager.updateLocation = function () {
    try {
      var loc = null;
      if (typeof GeoLocation !== "undefined" && GeoLocation.getCurrentPosition) {
        loc = GeoLocation.getCurrentPosition();
      }
      if (loc && typeof loc.latitude === "number" && typeof loc.longitude === "number") {
        userLat = loc.latitude;
        userLng = loc.longitude;
        locationReady = true;
        demoMode = false;
      }

      if (typeof DeviceMotion !== "undefined" && DeviceMotion.rotation) {
        var rot = DeviceMotion.rotation;
        userHeading = (rot.y * 180) / Math.PI;
      }
    } catch (e) {
      print("LocationManager.updateLocation error: " + e);
    }
  };
})();

// ✅ Expose to global so all other scripts can access via global.LocationManager
if (typeof global !== "undefined") {
  global.LocationManager = LocationManager;
}

// Legacy script.* exports
script.getDistance = LocationManager.getDistance;
script.getBearing = LocationManager.getBearing;
script.formatDistance = LocationManager.formatDistance;
script.isReady = LocationManager.isReady;
script.getUserLat = LocationManager.getUserLat;
script.getUserLng = LocationManager.getUserLng;
script.getUserHeading = LocationManager.getUserHeading;
script.updateLocation = LocationManager.updateLocation;

var locEvent = script.createEvent("UpdateEvent");
locEvent.bind(function (ev) {
  LocationManager.updateLocation();

  // ✅ FIX: bootDone is now in outer scope, accessible here
  if (!bootDone) {
    bootTimer += ev.getDeltaTime();
    if (LocationManager.isReady() && !LocationManager.isDemoMode()) {
      bootDone = true;
      print("NaviLens: live GPS locked.");
    } else if (bootTimer > 2.5) {
      if (!LocationManager.isReady()) {
        LocationManager.enableDemoMode();
      }
      bootDone = true;
    }
  }
});