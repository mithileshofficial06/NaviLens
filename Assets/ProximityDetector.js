// Proximity pop: when user enters a food POI radius, reveal rich badge line (serendipity).
// Attach to POI_Cards (or any object under scene root).

var activeCards = {};
var checkInterval = 1.0;
var timer = 0;
var hidInitialBadges = false;

var POI_ID_TO_CARD = {
  marina: "Card_Marina",
  murugan: "Card_Murugan",
  maaran: "Card_Maaran",
  parthasarathy: "Card_Temple",
};

function sceneRootFrom(so) {
  var o = so;
  while (o.getParent()) {
    o = o.getParent();
  }
  return o;
}

function getDiscoveryCards() {
  return sceneRootFrom(script.getSceneObject()).findChild("DiscoveryCards");
}

function findCardForPoiId(poiId) {
  var dc = getDiscoveryCards();
  if (!dc) return null;
  var name = POI_ID_TO_CARD[poiId];
  if (!name) return null;
  return dc.findChild(name);
}

function isOpenNow(poi) {
  var h = new Date().getHours();
  if (poi.closes < poi.opens) {
    return h >= poi.opens || h < poi.closes;
  }
  return h >= poi.opens && h < poi.closes;
}

function checkProximity() {
  var lm = global.LocationManager;
  if (!lm || !lm.isReady()) return;

  // ✅ FIX: use global.POIData instead of bare POIData
  var data = global.POIData;
  if (!data) return;

  var uLat = lm.getUserLat();
  var uLng = lm.getUserLng();

  var list = data.pois;
  for (var j = 0; j < list.length; j++) {
    var poi = list[j];
    var dist = lm.getDistance(uLat, uLng, poi.lat, poi.lng);

    if (dist <= poi.radius) {
      if (!activeCards[poi.id]) {
        showPOICard(poi, dist);
        activeCards[poi.id] = true;
      }
    } else if (dist > poi.radius + 80) {
      if (activeCards[poi.id]) {
        hidePOICard(poi);
        activeCards[poi.id] = false;
      }
    }
  }
}

function showPOICard(poi, dist) {
  var card = findCardForPoiId(poi.id);
  if (!card) return;
  var badgeObj = card.findChild("CardBadge");
  if (!badgeObj) return;
  if (poi.category === "food") {
    badgeObj.enabled = true;
    var bt = badgeObj.getComponent("Component.Text");
    if (bt) {
      var status = isOpenNow(poi) ? "Open now" : "Closed";
      bt.text = poi.badge + " · " + status;
    }
  }
}

function hidePOICard(poi) {
  var card = findCardForPoiId(poi.id);
  if (!card) return;
  var badgeObj = card.findChild("CardBadge");
  if (badgeObj && poi.category === "food") {
    badgeObj.enabled = false;
  }
}

function hideAllFoodBadges() {
  // ✅ FIX: use global.POIData safely
  var data = global.POIData;
  if (!data) return;
  var list = data.pois;
  for (var i = 0; i < list.length; i++) {
    var poi = list[i];
    if (poi.category !== "food") continue;
    var card = findCardForPoiId(poi.id);
    if (!card) continue;
    var badgeObj = card.findChild("CardBadge");
    if (badgeObj) badgeObj.enabled = false;
  }
}

function onUpdate(e) {
  if (!hidInitialBadges) {
    // ✅ FIX: only run once global.POIData is available
    if (typeof global !== "undefined" && global.POIData) {
      hidInitialBadges = true;
      hideAllFoodBadges();
    }
  }
  timer += e.getDeltaTime();
  if (timer >= checkInterval) {
    timer = 0;
    checkProximity();
  }
}

var updateEvent = script.createEvent("UpdateEvent");
updateEvent.bind(onUpdate);