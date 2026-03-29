// CardTapHandler.js
// Attach to each POI Card (e.g. Card_Marina) that already has an InteractionComponent.
//
// @input Component.InteractionComponent interaction
// @input Component.ScriptComponent arrowControllerScript
// @input string placeName
// @input float latitude
// @input float longitude

var script = script;

function _onTapped() {
    if (!script.arrowControllerScript || !script.arrowControllerScript.api || !script.arrowControllerScript.api.setTarget) {
        // If you want, uncomment for debugging:
        // print("CardTapHandler: ArrowController script/api not wired.");
        return;
    }

    script.arrowControllerScript.api.setTarget(script.placeName, script.latitude, script.longitude);
}

script.createEvent("OnStartEvent").bind(function () {
    if (!script.interaction) {
        // print("CardTapHandler: Missing InteractionComponent input.");
        return;
    }

    script.interaction.onTap.add(function (eventArgs) {
        _onTapped();
    });
});