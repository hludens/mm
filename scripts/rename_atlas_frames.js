/**
 * Скрипт для переименования кадров в buildings_sheet64.json
 * Формат: allBuildings6400XX -> {atlasName}_{frame}
 * Каждое здание имеет 7 кадров (00-06)
 */
const fs = require("fs");
const path = require("path");

const ATLAS_NAMES = [
  "launcher",   // 0 - LANCHER
  "pro",         // 1 - PRO
  "zenit",       // 2 - ZENIT
  "vpp",         // 3 - VPP
  "sea_platform",// 4 - SEA_PLAN
  "amis_ub",     // 5 - MIS_UB
  "radar",       // 6 - RADAR
  "money",       // 7 - MONEY
  "factory",     // 8 - BUILD
  "fuel",        // 9 - FUEL
  "base",        // 10 - BASE
  "base_ub",     // 11 - BASE_UB
];

const FRAMES_PER_BUILDING = 7;
const jsonPath = path.join(__dirname, "..", "assets", "sprites", "buildings", "buildings_sheet64.json");
const raw = fs.readFileSync(jsonPath, "utf8").replace(/^\uFEFF/, "");
const data = JSON.parse(raw);

const newFrames = {};
for (const [oldName, frameData] of Object.entries(data.frames)) {
  const match = oldName.match(/allBuildings64(\d+)/);
  if (!match) {
    newFrames[oldName] = frameData;
    continue;
  }
  const idx = parseInt(match[1], 10);
  const buildingType = Math.floor(idx / FRAMES_PER_BUILDING);
  const frameNumber = idx % FRAMES_PER_BUILDING;
  const atlasName = ATLAS_NAMES[buildingType];
  if (!atlasName) {
    console.warn(`Unknown building type ${buildingType} for index ${idx}, keeping old name`);
    newFrames[oldName] = frameData;
    continue;
  }
  const newName = `${atlasName}_${frameNumber.toString().padStart(2, "0")}`;
  newFrames[newName] = frameData;
}

data.frames = newFrames;
fs.writeFileSync(jsonPath, JSON.stringify(data, null, 2), "utf8");
console.log(`Renamed ${Object.keys(newFrames).length} frames successfully.`);
