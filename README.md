# NaviLens

An augmented reality city guide for Chennai, built as a Snapchat Lens in **Lens Studio**. Point your phone at the street and a 3D arrow guides you to local landmarks and food spots, with details that appear as you get close and AI-written stories about each place, in English or Tamil.

![Lens Studio](https://img.shields.io/badge/Lens_Studio-FFFC00?logo=snapchat&logoColor=black)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?logo=javascript&logoColor=black)
![Gemini](https://img.shields.io/badge/Google_Gemini-4285F4?logo=google&logoColor=white)

## Features

- **GPS and compass navigation:** a 3D arrow turns toward the selected place and shows the live distance, then hides on arrival.
- **Discovery cards:** nearby places listed with name and distance; tap a card to set it as the target.
- **Proximity reveals:** walking into a place's radius reveals extra details, such as how long a restaurant has been running.
- **AI stories:** Gemini writes a short story about the place you are heading to.
- **Tamil toggle:** switches names and text between English and Tamil.
- **Demo mode:** falls back to a fixed Chennai location when GPS is unavailable, for example in the Lens Studio preview.

Included places: Marina Beach, Parthasarathy Temple, Murugan Idly and Maaran Parotta.

## How it is built

| Script | Role |
|---|---|
| `LocationManager.js` | GPS position and compass heading, with demo-mode fallback |
| `POIData.js` | Places of interest: coordinates, Tamil names, categories, descriptions |
| `ArrowController.js` | Points the 3D arrow at the target and updates distance text |
| `CardController.js`, `CardTapHandler.js` | Discovery list and tap-to-navigate |
| `ProximityDetector.js` | Reveals details when the user enters a place's radius |
| `AIStoryGenerator.js` | Requests a story about the current place from Gemini |
| `TamilToggleScript.js` | Language switch |

## Running it

1. Open `NaviLens.esproj` in Lens Studio 5.x.
2. To enable AI stories, set your Gemini API key in `Assets/AIStoryGenerator.js`. Do not commit a real key.
3. Preview in Lens Studio (demo mode), or push the Lens to a paired phone to test with live GPS.
