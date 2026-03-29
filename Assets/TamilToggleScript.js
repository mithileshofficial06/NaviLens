// Tamil toggle button handler. Attach to the TamilToggle button object.

var uiOverlay = null;
var aiStory = null;
var cardScript = null;

function resolveRefs() {
  try {
    var btn = script.getSceneObject();

    // ✅ FIX: guard every step — scene may not be fully built at init time
    if (!btn) return false;

    uiOverlay = btn.getParent();
    if (!uiOverlay) return false;

    var fullFrame = uiOverlay.getParent();
    if (!fullFrame) return false;

    var discoveryCards = fullFrame.findChild("DiscoveryCards");

    // ✅ FIX: use getAllComponents to get the right ScriptComponent, not just the first one
    var comps = [];
    if (uiOverlay) {
      var count = uiOverlay.getComponentCount
        ? uiOverlay.getComponentCount("Component.ScriptComponent")
        : 0;
      for (var i = 0; i < count; i++) {
        var c = uiOverlay.getComponentByIndex("Component.ScriptComponent", i);
        if (c && typeof c.generateStory === "function") {
          aiStory = c;
        }
      }
      // fallback
      if (!aiStory) {
        aiStory = uiOverlay.getComponent("Component.ScriptComponent");
      }
    }

    if (discoveryCards) {
      cardScript = discoveryCards.getComponent("Component.ScriptComponent");
    }

    return true;
  } catch (e) {
    print("TamilToggleScript resolveRefs error: " + e);
    return false;
  }
}

function updateButtonLabel() {
  try {
    if (!uiOverlay) return;
    var toggle = uiOverlay.findChild("TamilToggle");
    if (!toggle) return;
    var label = toggle.findChild("TamilToggleLabel");
    if (!label) return;
    var txt = label.getComponent("Component.Text");
    if (!txt) return;
    // ✅ FIX: use global.POIData safely
    var isTamil = (typeof global !== "undefined" && global.POIData)
      ? global.POIData.isTamil
      : false;
    txt.text = isTamil ? "EN" : "தமிழ்";
  } catch (e) {
    print("TamilToggleScript updateButtonLabel error: " + e);
  }
}

function onTap() {
  resolveRefs();
  if (aiStory && typeof aiStory.toggleLanguage === "function") {
    aiStory.toggleLanguage();
  }
  if (cardScript && typeof cardScript.toggleLanguage === "function") {
    cardScript.toggleLanguage();
  }
  if (aiStory && typeof aiStory.regenerateLastStory === "function") {
    aiStory.regenerateLastStory();
  }
  updateButtonLabel();
}

function init() {
  // ✅ FIX: don't crash if resolveRefs fails on init — onTap will retry
  resolveRefs();
  updateButtonLabel();

  try {
    var inter = script.getSceneObject().getComponent("Component.InteractionComponent");
    if (inter && inter.onTap && inter.onTap.add) {
      inter.onTap.add(onTap);
    }
  } catch (e) {
    print("TamilToggleScript init error: " + e);
  }
}

// ✅ FIX: delay init by one frame so scene objects are all awake
var startEvent = script.createEvent("OnStartEvent");
startEvent.bind(function () {
  init();
});