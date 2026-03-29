// Discovery list: minimal "Name · distance" lines + Tamil fade. Attach to DiscoveryCards.

var FADE_HALF = 0.15;
var CARD_POI_MAP = {
  Card_Marina: "marina",
  Card_Murugan: "murugan",
  Card_Maaran: "maaran",
  Card_Temple: "parthasarathy",
};

var fadeState = null;
var refreshTimer = 0;

function getPoi(id) {
  // ✅ use global.POIData safely
  var data = (typeof global !== "undefined") ? global.POIData : null;
  if (!data) return null;
  var list = data.pois;
  for (var i = 0; i < list.length; i++) {
    if (list[i].id === id) return list[i];
  }
  return null;
}

function getCardRoots() {
  var out = [];
  var root = script.getSceneObject();
  var n = root.getChildrenCount();
  for (var i = 0; i < n; i++) {
    out.push(root.getChild(i));
  }
  return out;
}

function cardDisplayLine(poi) {
  // ✅ use global.LocationManager and global.POIData safely
  var lm = (typeof global !== "undefined") ? global.LocationManager : null;
  var data = (typeof global !== "undefined") ? global.POIData : null;
  var label = (data && data.isTamil) ? poi.name_tamil : poi.name;
  if (!lm || !lm.isReady()) {
    return label + " · …";
  }
  var dist = lm.getDistance(
    lm.getUserLat(), lm.getUserLng(),
    poi.lat, poi.lng
  );
  return label + " · " + lm.formatDistance(dist);
}

function setMinimalChrome(cardRoot) {
  var distO = cardRoot.findChild("CardDistance");
  if (distO) distO.enabled = false;
}

script.refreshDiscoveryLines = function () {
  if (fadeState) return;
  var lm = (typeof global !== "undefined") ? global.LocationManager : null;
  if (!lm || !lm.isReady()) return;

  var cards = getCardRoots();
  for (var i = 0; i < cards.length; i++) {
    var card = cards[i];
    var pid = CARD_POI_MAP[card.name];
    if (!pid) continue;
    var poi = getPoi(pid);
    if (!poi) continue;
    setMinimalChrome(card);
    var nameObj = card.findChild("CardName");
    if (!nameObj) continue;
    var t = nameObj.getComponent("Component.Text");
    if (t) t.text = cardDisplayLine(poi);
  }
};

function setImageAlpha(so, alpha) {
  var img = so.getComponent("Component.Image");
  if (img && img.mainPass) {
    var c = img.mainPass.baseColor;
    c.w = alpha;
    img.mainPass.baseColor = c;
  }
}

function setTextAlpha(so, alpha) {
  var txt = so.getComponent("Component.Text");
  if (txt) {
    var tf = txt.textFill;
    var col = tf.color;
    col.w = alpha;
    tf.color = col;
    txt.textFill = tf;
  }
  var n = so.getChildrenCount();
  for (var i = 0; i < n; i++) {
    setTextAlpha(so.getChild(i), alpha);
  }
}

function setCardVisualAlpha(cardRoot, alpha) {
  setImageAlpha(cardRoot, alpha);
  setTextAlpha(cardRoot, alpha);
}

function setAllCardsAlpha(alpha) {
  var cards = getCardRoots();
  for (var i = 0; i < cards.length; i++) {
    setCardVisualAlpha(cards[i], alpha);
  }
}

function applyCardTexts() {
  var cards = getCardRoots();
  for (var i = 0; i < cards.length; i++) {
    var card = cards[i];
    var pid = CARD_POI_MAP[card.name];
    if (!pid) continue;
    var poi = getPoi(pid);
    if (!poi) continue;
    setMinimalChrome(card);
    var nameObj = card.findChild("CardName");
    if (!nameObj) continue;
    var t = nameObj.getComponent("Component.Text");
    if (t) t.text = cardDisplayLine(poi);
  }
}

function toggleLanguage() {
  if (fadeState) return;
  fadeState = { t: 0, phase: "out" };
}

function onFadeUpdate(ev) {
  if (fadeState) {
    var dt = ev.getDeltaTime();
    fadeState.t += dt;
    if (fadeState.phase === "out") {
      var p = Math.min(1, fadeState.t / FADE_HALF);
      setAllCardsAlpha(1 - p);
      if (p >= 1) {
        applyCardTexts();
        fadeState.phase = "in";
        fadeState.t = 0;
      }
    } else {
      var p2 = Math.min(1, fadeState.t / FADE_HALF);
      setAllCardsAlpha(p2);
      if (p2 >= 1) {
        fadeState = null;
      }
    }
  }

  refreshTimer += ev.getDeltaTime();
  if (refreshTimer >= 0.5) {
    refreshTimer = 0;
    script.refreshDiscoveryLines();
  }
}

script.toggleLanguage = toggleLanguage;

var fadeEvent = script.createEvent("UpdateEvent");
fadeEvent.bind(onFadeUpdate);