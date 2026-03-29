var GEMINI_API_KEY = "Your API KEY HERE";
var GEMINI_URL =
  "https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key=";
var isGenerating = false;
var lastStoryPoi = null;

function getStoryTextComponent() {
  var overlay = script.getSceneObject();
  var storyObj = overlay.findChild("StoryText");
  if (storyObj) {
    return storyObj.getComponent("Component.Text");
  }
  return overlay.getComponent("Component.Text");
}

function getStoryLabel(poi) {
  // ✅ FIX: use global.POIData safely
  var data = (typeof global !== "undefined") ? global.POIData : null;
  var isTamil = data ? data.isTamil : false;
  return isTamil ? poi.name_tamil : poi.name;
}

function generateStory(poi) {
  if (isGenerating) return;
  isGenerating = true;
  lastStoryPoi = poi;

  var data = (typeof global !== "undefined") ? global.POIData : null;
  var isTamil = data ? data.isTamil : false;
  var lang = isTamil ? "Tamil language only" : "English language";
  var label = getStoryLabel(poi);

  var prompt =
    "You are a passionate Chennai heritage expert. " +
    "In exactly 3 sentences, tell the story of " +
    label +
    " in Chennai. Include its age, historical significance, " +
    "and why locals love it. Use " +
    lang +
    ". Make it vivid and emotional.";

  var requestBody = {
    contents: [{ parts: [{ text: prompt }] }],
  };

  fetch(GEMINI_URL + GEMINI_API_KEY, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(requestBody),
  })
    .then(function (response) { return response.json(); })
    .then(function (data) {
      var story = data.candidates[0].content.parts[0].text;
      typewriterEffect(story);
      isGenerating = false;
    })
    .catch(function (err) {
      var fallback =
        label +
        " has stood in Chennai for generations, a silent witness to the city's soul. Every stone here tells a story older than memory itself.";
      typewriterEffect(fallback);
      isGenerating = false;
    });
}

function typewriterEffect(text) {
  var storyText = getStoryTextComponent();
  if (!storyText) {
    print("AIStoryGenerator: add child 'StoryText' with Text component under UI_Overlay.");
    return;
  }
  storyText.text = "";

  var words = text.split(" ");
  var index = 0;
  var displayed = "";

  var interval = script.createEvent("UpdateEvent");
  interval.bind(function () {
    if (index < words.length) {
      displayed += words[index] + " ";
      storyText.text = displayed;
      index++;
    }
  });
}

function toggleLanguage() {
  // ✅ FIX: use global.POIData safely
  var data = (typeof global !== "undefined") ? global.POIData : null;
  if (data) data.isTamil = !data.isTamil;
}

function regenerateLastStory() {
  if (!lastStoryPoi) return;
  isGenerating = false;
  generateStory(lastStoryPoi);
}

script.generateStory = generateStory;
script.toggleLanguage = toggleLanguage;
script.regenerateLastStory = regenerateLastStory;