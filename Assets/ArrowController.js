// ArrowController.js
// Drives a 3D arrow that points toward a selected GPS target and shows distance text.
//
// Attach to: NavigationArrow (your existing object)
// Requires: Location permission on device.
//
// @input SceneObject arrowVisual            // The 3D arrow object (enable/disable this)
// @input Component.Text distanceText        // Text component used for "→ Place · 200m"
// @input float arriveDistanceMeters = 25.0  // Hide arrow when within this distance
// @input float updateIntervalSeconds = 1.0  // How often to refresh GPS position (0.5–2s typical)
// @input float modelYawOffsetDegrees = 0.0  // If your mesh points the wrong way, tweak this (e.g. 90, -90, 180)

var script = script;

var _locationService = null;
var _lastGeoPos = null;     // GeoPosition
var _headingRad = null;     // radians, 0 = north, clockwise positive
var _hasTarget = false;

var _targetName = "";
var _targetLat = 0.0;
var _targetLng = 0.0;

var _nextGpsUpdateTime = 0.0;

// Public API callable from other scripts (e.g. CardTapHandler)
script.api.setTarget = function (placeName, latitude, longitude) {
    _targetName = placeName || "Destination";
    _targetLat = latitude;
    _targetLng = longitude;
    _hasTarget = true;

    // Show visuals immediately on selection
    if (script.arrowVisual) {
        script.arrowVisual.enabled = true;
    }
    if (script.distanceText) {
        script.distanceText.getSceneObject().enabled = true;
    }

    // Force an immediate GPS fetch
    _nextGpsUpdateTime = 0.0;
};

script.api.clearTarget = function () {
    _hasTarget = false;

    if (script.arrowVisual) {
        script.arrowVisual.enabled = false;
    }
    if (script.distanceText) {
        script.distanceText.getSceneObject().enabled = false;
    }
};

function _ensureServices() {
    if (_locationService) {
        return;
    }

    // LocationService / GeoLocation are part of Lens Studio Location API
    _locationService = GeoLocation.createLocationService();

    // Best-effort: set accuracy if available in your runtime
    // (Some runtimes expose GeoLocationAccuracy; if not, this line can be removed.)
    try {
        _locationService.accuracy = GeoLocationAccuracy.Navigation;
    } catch (e) {
        // ignore if enum/property not present
    }

    // Heading updates (north-aligned orientation)
    _locationService.onNorthAlignedOrientationUpdate.add(function (northAlignedQuat) {
        _headingRad = GeoLocation.getNorthAlignedHeading(northAlignedQuat);
    });
}

function _requestGpsUpdate() {
    if (!_locationService) { return; }

    _locationService.getCurrentPosition(function (geoPosition) {
        _lastGeoPos = geoPosition;
    }, function (err) {
        // You can add print(err) for debugging if desired
    });
}

function _degToRad(d) { return d * Math.PI / 180.0; }
function _radToDeg(r) { return r * 180.0 / Math.PI; }

// Bearing from point A to point B in radians, relative to true north, clockwise positive
function _bearingRad(lat1, lon1, lat2, lon2) {
    var φ1 = _degToRad(lat1);
    var φ2 = _degToRad(lat2);
    var Δλ = _degToRad(lon2 - lon1);

    var y = Math.sin(Δλ) * Math.cos(φ2);
    var x = Math.cos(φ1) * Math.sin(φ2) - Math.sin(φ1) * Math.cos(φ2) * Math.cos(Δλ);
    return Math.atan2(y, x); // -PI..PI
}

// Haversine distance in meters
function _distanceMeters(lat1, lon1, lat2, lon2) {
    var R = 6371000.0;
    var φ1 = _degToRad(lat1);
    var φ2 = _degToRad(lat2);
    var Δφ = _degToRad(lat2 - lat1);
    var Δλ = _degToRad(lon2 - lon1);

    var a = Math.sin(Δφ / 2.0) * Math.sin(Δφ / 2.0) +
        Math.cos(φ1) * Math.cos(φ2) *
        Math.sin(Δλ / 2.0) * Math.sin(Δλ / 2.0);

    var c = 2.0 * Math.atan2(Math.sqrt(a), Math.sqrt(1.0 - a));
    return R * c;
}

// Normalize angle to [-PI, PI]
function _wrapPi(a) {
    while (a > Math.PI) a -= Math.PI * 2.0;
    while (a < -Math.PI) a += Math.PI * 2.0;
    return a;
}

function _setVisible(isVisible) {
    if (script.arrowVisual) {
        script.arrowVisual.enabled = isVisible;
    }
    if (script.distanceText) {
        script.distanceText.getSceneObject().enabled = isVisible;
    }
}

function _updateArrow() {
    if (!_hasTarget || !_lastGeoPos || _headingRad === null) {
        return;
    }

    var userLat = _lastGeoPos.latitude;
    var userLng = _lastGeoPos.longitude;

    var distM = _distanceMeters(userLat, userLng, _targetLat, _targetLng);

    // Arrived?
    if (distM <= script.arriveDistanceMeters) {
        _setVisible(false);
        return;
    } else {
        _setVisible(true);
    }

    // Update distance label: "→ Place Name · 200m"
    if (script.distanceText) {
        var rounded = Math.round(distM);
        script.distanceText.text = "→ " + _targetName + " · " + rounded + "m";
    }

    // Compute yaw: relative bearing = bearingToTarget - deviceHeading
    var bearingToTarget = _bearingRad(userLat, userLng, _targetLat, _targetLng);
    var relative = _wrapPi(bearingToTarget - _headingRad);

    // Convert to degrees for quat.fromEulerAngles (radians!)
    // We rotate around Y (yaw). Sign can depend on your mesh forward direction.
    // If arrow points backwards, use modelYawOffsetDegrees = 180.
    var yawRad = relative + _degToRad(script.modelYawOffsetDegrees);

    // Apply rotation to the arrowVisual object
    if (script.arrowVisual) {
        var t = script.arrowVisual.getTransform();
        // Only yaw; keep pitch/roll at 0 for a stable "compass-like" arrow
        t.setLocalRotation(quat.fromEulerAngles(0, -yawRad, 0));
    }
}

script.createEvent("OnStartEvent").bind(function () {
    _ensureServices();
    _setVisible(false);
});

script.createEvent("UpdateEvent").bind(function () {
    _ensureServices();

    if (_hasTarget) {
        // periodic GPS refresh
        var t = getTime();
        if (t >= _nextGpsUpdateTime) {
            _requestGpsUpdate();
            _nextGpsUpdateTime = t + Math.max(0.1, script.updateIntervalSeconds);
        }

        _updateArrow();
    }
});