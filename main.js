import * as THREE from "https://esm.sh/three@0.161.0";
import { OrbitControls } from "https://esm.sh/three@0.161.0/examples/jsm/controls/OrbitControls.js";
import { Line2 } from "https://esm.sh/three@0.161.0/examples/jsm/lines/Line2.js";
import { LineGeometry } from "https://esm.sh/three@0.161.0/examples/jsm/lines/LineGeometry.js";
import { LineMaterial } from "https://esm.sh/three@0.161.0/examples/jsm/lines/LineMaterial.js";

const AU_KM = 149_597_870.7;
const MAIN_BELT_INNER_AU = 2.06;
const MAIN_BELT_OUTER_AU = 3.27;
const FOLLOW_TRACK_SMOOTH_SPEED_MIN = 6.5;
const FOLLOW_TRACK_SMOOTH_SPEED_MAX = 16;
const FOLLOW_SPEED_REFERENCE_DISTANCE_AU = 42;
const FOCUS_DISTANCE_BLEND_SECONDS = 0.9;
const OVERVIEW_TRANSITION_SECONDS = 1.05;
const DEFAULT_FOCUS_FILL_RATIO = 0.34;
const DYNAMIC_FOLLOW_SCALE_FACTOR = 0.6;
const DYNAMIC_FOLLOW_SCALE_MAX_EXTRA = 2.0;
const DYNAMIC_SCALE_SMOOTH_SPEED = 5.5;
const LABEL_BASE_FONT_SIZE_PX = 11.5;
const LABEL_MAX_FONT_SIZE_PX = 15.5;
const LABEL_NEAR_RADIUS_PX = 30;
const SATELLITE_LABEL_TEXT_RISE_PX = 3;
const BELT_EDGE_ACTIVATE_RATIO = 0.46;
const ORBIT_OPACITY_NEAR = 0.62;
const ORBIT_OPACITY_FAR = 0.9;
const ORBIT_WIDTH_NEAR_PX = 1.0;
const ORBIT_WIDTH_FAR_PX = 1.0;
const ASTEROID_OPACITY_NEAR = 0.42;
const ASTEROID_OPACITY_FAR = 0.16;
const ASTEROID_SIZE_NEAR_PX = 1.45;
const ASTEROID_SIZE_FAR_PX = 0.72;
const ASTEROID_HAZE_OPACITY_NEAR = 0.035;
const ASTEROID_HAZE_OPACITY_FAR = 0.078;

const celestialData = [
  {
    key: "sun",
    name: "太阳",
    labelEn: "Sun",
    color: 0xffd45d,
    radiusKm: 696_340,
    semiMajorAxisAu: 0,
    orbitalPeriodDays: Infinity,
    rotationHours: 609.12,
    axialTiltDeg: 7.25,
    inclinationDeg: 0
  },
  {
    key: "mercury",
    name: "水星",
    labelEn: "Mercury",
    color: 0x9c918a,
    radiusKm: 2_439.7,
    semiMajorAxisAu: 0.387_098_93,
    orbitalPeriodDays: 87.9691,
    rotationHours: 1_407.6,
    axialTiltDeg: 0.034,
    inclinationDeg: 7.005
  },
  {
    key: "venus",
    name: "金星",
    labelEn: "Venus",
    color: 0xd9b37e,
    radiusKm: 6_051.8,
    semiMajorAxisAu: 0.723_331_99,
    orbitalPeriodDays: 224.701,
    rotationHours: -5_832.5,
    axialTiltDeg: 177.36,
    inclinationDeg: 3.39458
  },
  {
    key: "earth",
    name: "地球",
    labelEn: "Earth",
    color: 0x4b9dff,
    radiusKm: 6_371.0,
    semiMajorAxisAu: 1.000_000_11,
    orbitalPeriodDays: 365.25636,
    rotationHours: 23.9345,
    axialTiltDeg: 23.439,
    inclinationDeg: 0.00005
  },
  {
    key: "mars",
    name: "火星",
    labelEn: "Mars",
    color: 0xc55d3e,
    radiusKm: 3_389.5,
    semiMajorAxisAu: 1.523_662_31,
    orbitalPeriodDays: 686.98,
    rotationHours: 24.6229,
    axialTiltDeg: 25.19,
    inclinationDeg: 1.85061
  },
  {
    key: "jupiter",
    name: "木星",
    labelEn: "Jupiter",
    color: 0xc9a26b,
    radiusKm: 69_911,
    semiMajorAxisAu: 5.203_363_01,
    orbitalPeriodDays: 4_332.59,
    rotationHours: 9.925,
    axialTiltDeg: 3.13,
    inclinationDeg: 1.303
  },
  {
    key: "saturn",
    name: "土星",
    labelEn: "Saturn",
    color: 0xdbc38a,
    radiusKm: 58_232,
    semiMajorAxisAu: 9.537_070_32,
    orbitalPeriodDays: 10_759.22,
    rotationHours: 10.656,
    axialTiltDeg: 26.73,
    inclinationDeg: 2.485
  },
  {
    key: "uranus",
    name: "天王星",
    labelEn: "Uranus",
    color: 0x87e3f2,
    radiusKm: 25_362,
    semiMajorAxisAu: 19.191_263_93,
    orbitalPeriodDays: 30_688.5,
    rotationHours: -17.24,
    axialTiltDeg: 97.77,
    inclinationDeg: 0.773
  },
  {
    key: "neptune",
    name: "海王星",
    labelEn: "Neptune",
    color: 0x4d79ff,
    radiusKm: 24_622,
    semiMajorAxisAu: 30.068_963_48,
    orbitalPeriodDays: 60_182,
    rotationHours: 16.11,
    axialTiltDeg: 28.32,
    inclinationDeg: 1.77
  },
  {
    key: "pluto",
    name: "冥王星",
    labelEn: "Pluto",
    color: 0xb39a82,
    radiusKm: 1_188.3,
    semiMajorAxisAu: 39.482_116_75,
    orbitalPeriodDays: 90_560,
    rotationHours: -153.2928,
    axialTiltDeg: 122.53,
    inclinationDeg: 17.16
  }
];

const satelliteData = [
  { key: "moon", name: "月球", labelEn: "Moon", parentKey: "earth", color: 0xc9cdd6, radiusKm: 1_737.4, semiMajorAxisKm: 384_399, orbitalPeriodDays: 27.321661, rotationHours: 655.72, inclinationDeg: 5.145, labelOrbitThresholdPx: 16 },
  { key: "phobos", name: "火卫一", labelEn: "Phobos", parentKey: "mars", color: 0x8f7f72, radiusKm: 11.3, semiMajorAxisKm: 9_376, orbitalPeriodDays: 0.31891, rotationHours: 7.65, inclinationDeg: 1.1, labelOrbitThresholdPx: 28 },
  { key: "deimos", name: "火卫二", labelEn: "Deimos", parentKey: "mars", color: 0x9d8f80, radiusKm: 6.2, semiMajorAxisKm: 23_463, orbitalPeriodDays: 1.26244, rotationHours: 30.3, inclinationDeg: 1.8, labelOrbitThresholdPx: 26 },
  { key: "io", name: "木卫一", labelEn: "Io", parentKey: "jupiter", color: 0xe4c07f, radiusKm: 1_821.6, semiMajorAxisKm: 421_700, orbitalPeriodDays: 1.769, rotationHours: 42.46, inclinationDeg: 0.05, labelOrbitThresholdPx: 14 },
  { key: "europa", name: "木卫二", labelEn: "Europa", parentKey: "jupiter", color: 0xd5d0bf, radiusKm: 1_560.8, semiMajorAxisKm: 671_034, orbitalPeriodDays: 3.551, rotationHours: 85.22, inclinationDeg: 0.47, labelOrbitThresholdPx: 14 },
  { key: "ganymede", name: "木卫三", labelEn: "Ganymede", parentKey: "jupiter", color: 0xb7a58f, radiusKm: 2_634.1, semiMajorAxisKm: 1_070_412, orbitalPeriodDays: 7.1546, rotationHours: 171.71, inclinationDeg: 0.2, labelOrbitThresholdPx: 14 },
  { key: "callisto", name: "木卫四", labelEn: "Callisto", parentKey: "jupiter", color: 0x8e7f73, radiusKm: 2_410.3, semiMajorAxisKm: 1_882_709, orbitalPeriodDays: 16.689, rotationHours: 400.54, inclinationDeg: 0.28, labelOrbitThresholdPx: 14 },
  { key: "amalthea", name: "木卫五", labelEn: "Amalthea", parentKey: "jupiter", color: 0xa97f66, radiusKm: 83.5, semiMajorAxisKm: 181_366, orbitalPeriodDays: 0.498, rotationHours: 11.95, inclinationDeg: 0.37, labelOrbitThresholdPx: 20 },
  { key: "himalia", name: "木卫六", labelEn: "Himalia", parentKey: "jupiter", color: 0x9a8b7b, radiusKm: 69.8, semiMajorAxisKm: 11_461_000, orbitalPeriodDays: 250.57, rotationHours: 185.0, inclinationDeg: 28.6, labelOrbitThresholdPx: 22 },
  { key: "elara", name: "木卫七", labelEn: "Elara", parentKey: "jupiter", color: 0x8f8174, radiusKm: 43.0, semiMajorAxisKm: 11_741_000, orbitalPeriodDays: 259.64, rotationHours: 190.0, inclinationDeg: 26.6, labelOrbitThresholdPx: 22 },
  { key: "pasiphae", name: "木卫八", labelEn: "Pasiphae", parentKey: "jupiter", color: 0x81756a, radiusKm: 28.9, semiMajorAxisKm: 23_609_000, orbitalPeriodDays: -743.63, rotationHours: 310.0, inclinationDeg: 151.4, labelOrbitThresholdPx: 24 },
  { key: "sinope", name: "木卫九", labelEn: "Sinope", parentKey: "jupiter", color: 0x847468, radiusKm: 19.0, semiMajorAxisKm: 23_939_000, orbitalPeriodDays: -758.9, rotationHours: 320.0, inclinationDeg: 158.1, labelOrbitThresholdPx: 24 },
  { key: "mimas", name: "土卫一", labelEn: "Mimas", parentKey: "saturn", color: 0xc7c9cb, radiusKm: 198.2, semiMajorAxisKm: 185_539, orbitalPeriodDays: 0.942, rotationHours: 22.61, inclinationDeg: 1.6, labelOrbitThresholdPx: 18 },
  { key: "enceladus", name: "土卫二", labelEn: "Enceladus", parentKey: "saturn", color: 0xe4e8ef, radiusKm: 252.1, semiMajorAxisKm: 237_948, orbitalPeriodDays: 1.37, rotationHours: 32.88, inclinationDeg: 0.0, labelOrbitThresholdPx: 18 },
  { key: "tethys", name: "土卫三", labelEn: "Tethys", parentKey: "saturn", color: 0xd9d7d2, radiusKm: 531.1, semiMajorAxisKm: 294_619, orbitalPeriodDays: 1.888, rotationHours: 45.31, inclinationDeg: 1.1, labelOrbitThresholdPx: 17 },
  { key: "dione", name: "土卫四", labelEn: "Dione", parentKey: "saturn", color: 0xc6c3c4, radiusKm: 561.4, semiMajorAxisKm: 377_396, orbitalPeriodDays: 2.737, rotationHours: 65.69, inclinationDeg: 0.0, labelOrbitThresholdPx: 17 },
  { key: "rhea", name: "土卫五", labelEn: "Rhea", parentKey: "saturn", color: 0xbab7b5, radiusKm: 763.8, semiMajorAxisKm: 527_108, orbitalPeriodDays: 4.518, rotationHours: 108.43, inclinationDeg: 0.35, labelOrbitThresholdPx: 16 },
  { key: "titan", name: "土卫六", labelEn: "Titan", parentKey: "saturn", color: 0xe0b07f, radiusKm: 2_574.7, semiMajorAxisKm: 1_221_870, orbitalPeriodDays: 15.945, rotationHours: 382.68, inclinationDeg: 0.33, labelOrbitThresholdPx: 14 },
  { key: "hyperion", name: "土卫七", labelEn: "Hyperion", parentKey: "saturn", color: 0x9a876f, radiusKm: 135.0, semiMajorAxisKm: 1_481_000, orbitalPeriodDays: 21.276, rotationHours: 315.0, inclinationDeg: 0.43, labelOrbitThresholdPx: 21 },
  { key: "iapetus", name: "土卫八", labelEn: "Iapetus", parentKey: "saturn", color: 0x8f8273, radiusKm: 734.5, semiMajorAxisKm: 3_560_820, orbitalPeriodDays: 79.3215, rotationHours: 1_903.72, inclinationDeg: 15.47, labelOrbitThresholdPx: 17 },
  { key: "phoebe", name: "土卫九", labelEn: "Phoebe", parentKey: "saturn", color: 0x81756a, radiusKm: 106.5, semiMajorAxisKm: 12_952_000, orbitalPeriodDays: -550.48, rotationHours: 9.27, inclinationDeg: 175.2, labelOrbitThresholdPx: 24 },
  { key: "miranda", name: "天卫五", labelEn: "Miranda", parentKey: "uranus", color: 0xd3d1cc, radiusKm: 235.8, semiMajorAxisKm: 129_900, orbitalPeriodDays: 1.413, rotationHours: 33.91, inclinationDeg: 4.3, labelOrbitThresholdPx: 18 },
  { key: "ariel", name: "天卫一", labelEn: "Ariel", parentKey: "uranus", color: 0xd7d7d5, radiusKm: 578.9, semiMajorAxisKm: 191_020, orbitalPeriodDays: 2.52, rotationHours: 60.48, inclinationDeg: 0.04, labelOrbitThresholdPx: 17 },
  { key: "umbriel", name: "天卫二", labelEn: "Umbriel", parentKey: "uranus", color: 0x9f9c98, radiusKm: 584.7, semiMajorAxisKm: 266_300, orbitalPeriodDays: 4.144, rotationHours: 99.46, inclinationDeg: 0.13, labelOrbitThresholdPx: 17 },
  { key: "titania", name: "天卫三", labelEn: "Titania", parentKey: "uranus", color: 0xc4bfb5, radiusKm: 788.9, semiMajorAxisKm: 435_910, orbitalPeriodDays: 8.706, rotationHours: 208.94, inclinationDeg: 0.08, labelOrbitThresholdPx: 16 },
  { key: "oberon", name: "天卫四", labelEn: "Oberon", parentKey: "uranus", color: 0xb4ada3, radiusKm: 761.4, semiMajorAxisKm: 583_520, orbitalPeriodDays: 13.463, rotationHours: 323.11, inclinationDeg: 0.07, labelOrbitThresholdPx: 16 },
  { key: "triton", name: "海卫一", labelEn: "Triton", parentKey: "neptune", color: 0xcfd5de, radiusKm: 1_353.4, semiMajorAxisKm: 354_759, orbitalPeriodDays: -5.876854, rotationHours: -141.04, inclinationDeg: 156.8, labelOrbitThresholdPx: 15 },
  { key: "proteus", name: "海卫八", labelEn: "Proteus", parentKey: "neptune", color: 0x8f8477, radiusKm: 210.0, semiMajorAxisKm: 117_647, orbitalPeriodDays: 1.122, rotationHours: 26.93, inclinationDeg: 0.52, labelOrbitThresholdPx: 20 },
  { key: "nereid", name: "海卫二", labelEn: "Nereid", parentKey: "neptune", color: 0x98908a, radiusKm: 170.0, semiMajorAxisKm: 5_513_400, orbitalPeriodDays: 360.13, rotationHours: 360.13 * 24, inclinationDeg: 7.2, labelOrbitThresholdPx: 23 },
  { key: "charon", name: "冥卫一", labelEn: "Charon", parentKey: "pluto", color: 0xb8b3ad, radiusKm: 606.0, semiMajorAxisKm: 19_571, orbitalPeriodDays: 6.38723, rotationHours: 153.29, inclinationDeg: 0.08, labelOrbitThresholdPx: 15 },
  { key: "styx", name: "冥卫五", labelEn: "Styx", parentKey: "pluto", color: 0x8a837e, radiusKm: 8.0, semiMajorAxisKm: 42_656, orbitalPeriodDays: 20.161, rotationHours: 20.161 * 24, inclinationDeg: 0.8, labelOrbitThresholdPx: 24 },
  { key: "nix", name: "冥卫二", labelEn: "Nix", parentKey: "pluto", color: 0x9a938d, radiusKm: 24.9, semiMajorAxisKm: 48_694, orbitalPeriodDays: 24.854, rotationHours: 24.854 * 24, inclinationDeg: 0.13, labelOrbitThresholdPx: 22 },
  { key: "kerberos", name: "冥卫四", labelEn: "Kerberos", parentKey: "pluto", color: 0x877f78, radiusKm: 19.0, semiMajorAxisKm: 57_783, orbitalPeriodDays: 32.167, rotationHours: 32.167 * 24, inclinationDeg: 0.39, labelOrbitThresholdPx: 23 },
  { key: "hydra", name: "冥卫三", labelEn: "Hydra", parentKey: "pluto", color: 0xa39b94, radiusKm: 30.1, semiMajorAxisKm: 64_738, orbitalPeriodDays: 38.201, rotationHours: 38.201 * 24, inclinationDeg: 0.24, labelOrbitThresholdPx: 22 }
];

const primarySatelliteOrbitByParent = new Map();
for (const moon of satelliteData) {
  if (moon.labelOrbitThresholdPx > 16) continue;
  const orbitAu = moon.semiMajorAxisKm / AU_KM;
  const previous = primarySatelliteOrbitByParent.get(moon.parentKey) ?? 0;
  primarySatelliteOrbitByParent.set(moon.parentKey, Math.max(previous, orbitAu));
}

const canvas = document.querySelector("#scene");
const timeScaleInput = document.querySelector("#timeScale");
const timeScaleNumber = document.querySelector("#timeScaleNumber");
const pauseBtn = document.querySelector("#pauseBtn");
const fitBtn = document.querySelector("#fitBtn");
const focusPanel = document.querySelector("#focusPanel");
const focusData = document.querySelector("#focusData");
const labelLines = document.querySelector("#labelLines");
const labelItems = document.querySelector("#labelItems");

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x000000);

const camera = new THREE.PerspectiveCamera(54, window.innerWidth / window.innerHeight, 0.00001, 500);
camera.position.set(0, 20, 96);

const textureLoader = new THREE.TextureLoader();
const textureCache = new Map();
const TEXTURE_BASE = "./assets/textures";
const textureConfigByKey = {
  sun: { map: `${TEXTURE_BASE}/sun.jpg` },
  mercury: { map: `${TEXTURE_BASE}/mercury.jpg` },
  venus: { map: `${TEXTURE_BASE}/venus.jpg` },
  earth: {
    map: `${TEXTURE_BASE}/earth.jpg`,
    bumpMap: `${TEXTURE_BASE}/earth_bump.jpg`,
    specularMap: `${TEXTURE_BASE}/earth_spec.jpg`
  },
  mars: { map: `${TEXTURE_BASE}/mars.jpg`, bumpMap: `${TEXTURE_BASE}/mars_bump.jpg` },
  jupiter: { map: `${TEXTURE_BASE}/jupiter.jpg` },
  saturn: { map: `${TEXTURE_BASE}/saturn.jpg` },
  uranus: { map: `${TEXTURE_BASE}/uranus.jpg` },
  neptune: { map: `${TEXTURE_BASE}/neptune.jpg` },
  pluto: { map: `${TEXTURE_BASE}/pluto.jpg` },
  moon: { map: `${TEXTURE_BASE}/moon.jpg`, bumpMap: `${TEXTURE_BASE}/earth_bump.jpg` },
  io: { map: `${TEXTURE_BASE}/venus.jpg` },
  europa: { map: `${TEXTURE_BASE}/moon.jpg` },
  ganymede: { map: `${TEXTURE_BASE}/mercury.jpg` },
  callisto: { map: `${TEXTURE_BASE}/pluto.jpg` },
  titan: { map: `${TEXTURE_BASE}/saturn.jpg` },
  triton: { map: `${TEXTURE_BASE}/moon.jpg` },
  charon: { map: `${TEXTURE_BASE}/moon.jpg` }
};
const labelThemeByKey = {
  sun: {
    bg: "rgba(197, 121, 34, 0.62)",
    line: "rgba(255, 196, 105, 0.82)"
  },
  mercury: {
    bg: "rgba(107, 99, 122, 0.62)",
    line: "rgba(190, 180, 206, 0.82)"
  },
  venus: {
    bg: "rgba(166, 113, 65, 0.62)",
    line: "rgba(230, 180, 124, 0.82)"
  },
  earth: {
    bg: "rgba(53, 103, 179, 0.62)",
    line: "rgba(131, 188, 255, 0.84)"
  },
  mars: {
    bg: "rgba(141, 64, 48, 0.62)",
    line: "rgba(233, 133, 111, 0.83)"
  },
  jupiter: {
    bg: "rgba(131, 95, 63, 0.62)",
    line: "rgba(215, 173, 130, 0.82)"
  },
  saturn: {
    bg: "rgba(145, 126, 80, 0.62)",
    line: "rgba(231, 207, 149, 0.84)"
  },
  uranus: {
    bg: "rgba(65, 129, 142, 0.62)",
    line: "rgba(145, 222, 236, 0.84)"
  },
  neptune: {
    bg: "rgba(60, 87, 169, 0.62)",
    line: "rgba(138, 165, 255, 0.84)"
  },
  pluto: {
    bg: "rgba(116, 88, 70, 0.62)",
    line: "rgba(202, 168, 144, 0.82)"
  }
};

function buildLabelThemeFromColor(hexColor) {
  const color = new THREE.Color(hexColor ?? 0x6b7fa8);
  const hsl = { h: 0, s: 0, l: 0 };
  color.getHSL(hsl);
  const bgColor = color.clone().setHSL(hsl.h, Math.min(0.6, hsl.s + 0.1), Math.max(0.25, hsl.l * 0.7 + 0.08));
  const lineColor = color.clone().setHSL(hsl.h, Math.max(0.2, hsl.s), Math.min(0.82, hsl.l + 0.22));
  return {
    bg: `rgba(${Math.round(bgColor.r * 255)}, ${Math.round(bgColor.g * 255)}, ${Math.round(bgColor.b * 255)}, 0.62)`,
    line: `rgba(${Math.round(lineColor.r * 255)}, ${Math.round(lineColor.g * 255)}, ${Math.round(lineColor.b * 255)}, 0.84)`
  };
}

const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, logarithmicDepthBuffer: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = false;
controls.minDistance = 0.00001;
controls.maxDistance = 5_000;
controls.zoomSpeed = 1.2;
controls.panSpeed = 0.8;

const ambient = new THREE.AmbientLight(0x7d8bc2, 0.3);
scene.add(ambient);

const sunLight = new THREE.PointLight(0xffffff, 6.2, 0, 1.2);
scene.add(sunLight);

const orbitLines = [];
const bodyMap = new Map();
const labelMap = new Map();
const tempLabelWorld = new THREE.Vector3();
const tempLabelScreen = new THREE.Vector3();
const tempOrbitCenter = new THREE.Vector3();
const tempParentWorld = new THREE.Vector3();
const tempParentScreen = new THREE.Vector3();

let simulationDaysPerSecond = Number(timeScaleInput.value);
let isPaused = false;
let asteroidGeometry = null;
let asteroidPoints = null;
let asteroidMeta = null;
let asteroidBand = null;
let asteroidInnerEdge = null;
let asteroidOuterEdge = null;
let asteroidVisualOpacity = 0.18;
let asteroidVisualSize = 0.82;
let followTargetKey = null;
let isUserInteracting = false;
let followBaseDistance = 0;
let smoothedFollowScale = 1;
let pointerIsDown = false;
let pointerMoved = false;
let pointerDownX = 0;
let pointerDownY = 0;
const followOffset = new THREE.Vector3();
const followDirection = new THREE.Vector3(1, 0, 0);
const followTargetPosition = new THREE.Vector3();
const followTargetPosition2 = new THREE.Vector3();
const followDesiredCamera = new THREE.Vector3();
const focusViewDirection = new THREE.Vector3();
const previousFollowTargetPosition = new THREE.Vector3();
const followTargetDelta = new THREE.Vector3();
let hasPreviousFollowTarget = false;
const focusDistanceBlend = {
  active: false,
  elapsed: 0,
  duration: FOCUS_DISTANCE_BLEND_SECONDS,
  startDistance: 0,
  endDistance: 0
};
const overviewTransition = {
  active: false,
  elapsed: 0,
  duration: OVERVIEW_TRANSITION_SECONDS,
  startPosition: new THREE.Vector3(),
  endPosition: new THREE.Vector3(),
  startTarget: new THREE.Vector3(),
  endTarget: new THREE.Vector3()
};

const FULL_SYSTEM_VIEW_DISTANCE_AU = celestialData[celestialData.length - 1].semiMajorAxisAu * 3;

renderer.domElement.addEventListener("pointerdown", (event) => {
  pointerIsDown = true;
  pointerMoved = false;
  pointerDownX = event.clientX;
  pointerDownY = event.clientY;
});

renderer.domElement.addEventListener("pointermove", (event) => {
  if (!pointerIsDown) return;
  const dx = event.clientX - pointerDownX;
  const dy = event.clientY - pointerDownY;
  if (dx * dx + dy * dy > 9) {
    pointerMoved = true;
  }
});

renderer.domElement.addEventListener("pointerup", () => {
  pointerIsDown = false;
});

renderer.domElement.addEventListener("pointercancel", () => {
  pointerIsDown = false;
});

controls.addEventListener("start", () => {
  isUserInteracting = true;
  focusDistanceBlend.active = false;
  overviewTransition.active = false;
});

controls.addEventListener("end", () => {
  // A plain click should not alter follow distance.
  if (!pointerMoved) {
    isUserInteracting = false;
    return;
  }
  pointerMoved = false;
  isUserInteracting = false;
  if (!followTargetKey) return;
  const body = bodyMap.get(followTargetKey);
  if (!body) return;
  body.root.getWorldPosition(followTargetPosition);
  followOffset.copy(camera.position).sub(followTargetPosition);
  const currentDistance = followOffset.length();
  // Preserve user zoom intent by removing current dynamic addition from base distance.
  followBaseDistance = clampFollowBaseDistance(body, currentDistance / Math.max(smoothedFollowScale, 1e-6));
  if (followBaseDistance > 1e-8) {
    followDirection.copy(followOffset).normalize();
  }
});

renderer.domElement.addEventListener(
  "wheel",
  (event) => {
    if (!followTargetKey) return;
    const body = bodyMap.get(followTargetKey);
    if (!body) return;

    // In follow mode we own zoom, so wheel always means "adjust follow distance".
    event.preventDefault();
    event.stopPropagation();
    event.stopImmediatePropagation();

    const zoomScale = Math.exp(event.deltaY * 0.0012);
    followBaseDistance = clampFollowBaseDistance(body, followBaseDistance * zoomScale);
    focusDistanceBlend.active = false;
  },
  { passive: false, capture: true }
);

for (const body of celestialData) {
  // Strict scale: both body size and orbital distance are converted into AU.
  const radiusAu = body.radiusKm / AU_KM;
  const bodyRoot = new THREE.Group();
  bodyRoot.rotation.z = THREE.MathUtils.degToRad(body.axialTiltDeg);
  const spinNode = new THREE.Group();
  bodyRoot.add(spinNode);

  const trueMaterial = makeBodyMaterial(body);

  const sphereSegments = getSphereSegments(radiusAu);
  const trueMesh = new THREE.Mesh(new THREE.SphereGeometry(radiusAu, sphereSegments, sphereSegments), trueMaterial);
  trueMesh.frustumCulled = false;
  spinNode.add(trueMesh);

  let orbitPlane = null;
  let pivot = null;

  if (body.key === "sun") {
    scene.add(bodyRoot);
    sunLight.position.copy(bodyRoot.position);
  } else {
    orbitPlane = new THREE.Group();
    orbitPlane.rotation.x = THREE.MathUtils.degToRad(body.inclinationDeg);
    scene.add(orbitPlane);

    pivot = new THREE.Object3D();
    orbitPlane.add(pivot);

    bodyRoot.position.x = body.semiMajorAxisAu;
    pivot.add(bodyRoot);

    const orbitLine = makeOrbitLine(body.semiMajorAxisAu, body.color);
    orbitPlane.add(orbitLine);
    orbitLines.push(orbitLine);
  }

  const bodyRecord = {
    ...body,
    radiusAu,
    root: bodyRoot,
    spinNode,
    mesh: trueMesh,
    orbitPlane,
    pivot,
    orbitAngle: Math.random() * Math.PI * 2,
    orbitSpeedRadPerDay: Number.isFinite(body.orbitalPeriodDays) ? (Math.PI * 2) / body.orbitalPeriodDays : 0,
    spinAngle: Math.random() * Math.PI * 2,
    spinSpeedRadPerDay: Number.isFinite(body.rotationHours) ? ((Math.PI * 2) / body.rotationHours) * 24 : 0
  };

  if (pivot) {
    pivot.rotation.y = bodyRecord.orbitAngle;
  }

  if (body.key === "saturn") {
    addSaturnRing(bodyRecord);
  }

  addBodyLabel(bodyRecord);

  bodyMap.set(body.key, bodyRecord);
}

addSatellites();
addAsteroidBelt();
addAsteroidBoundaries();
setupUI();
resizeLabelLayer();
fitWholeSystem(false);
renderFocusData(bodyMap.get("sun"));

const clock = new THREE.Clock();
renderer.setAnimationLoop(() => {
  const deltaSeconds = clock.getDelta();
  const simulationDays = isPaused ? 0 : deltaSeconds * simulationDaysPerSecond;

  for (const body of bodyMap.values()) {
    if (body.key !== "sun" && body.pivot) {
      body.orbitAngle += body.orbitSpeedRadPerDay * simulationDays;
      body.pivot.rotation.y = body.orbitAngle;
    }
    body.spinAngle += body.spinSpeedRadPerDay * simulationDays;
    if (body.spinNode) {
      body.spinNode.rotation.y = body.spinAngle;
    }
  }

  updateAsteroids(simulationDays);
  controls.update();
  updateFollowCamera(deltaSeconds);
  updateOverviewTransition(deltaSeconds);
  updateOrbitLineAppearance();
  renderer.render(scene, camera);
  updateLabels();
});

window.addEventListener("resize", () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
  for (const orbit of orbitLines) {
    if (orbit.material?.resolution) {
      orbit.material.resolution.set(window.innerWidth, window.innerHeight);
    }
  }
  resizeLabelLayer();
});

function setupUI() {
  setTimeScale(simulationDaysPerSecond);
  renderPauseButton();

  timeScaleInput.addEventListener("input", () => {
    setTimeScale(Number(timeScaleInput.value));
  });

  timeScaleNumber.addEventListener("input", () => {
    if (timeScaleNumber.value === "") return;
    const parsed = Number(timeScaleNumber.value);
    if (!Number.isFinite(parsed)) return;
    setTimeScale(parsed);
  });

  timeScaleNumber.addEventListener("blur", () => {
    setTimeScale(Number(timeScaleNumber.value));
  });

  pauseBtn.addEventListener("click", () => {
    isPaused = !isPaused;
    renderPauseButton();
  });

  fitBtn.addEventListener("click", () => {
    fitWholeSystem();
  });
}

function clampTimeScale(value) {
  const min = Number(timeScaleInput.min);
  const max = Number(timeScaleInput.max);
  const safe = Number.isFinite(value) ? value : simulationDaysPerSecond;
  return THREE.MathUtils.clamp(Math.round(safe), min, max);
}

function setTimeScale(value) {
  const next = clampTimeScale(value);
  simulationDaysPerSecond = next;
  timeScaleInput.value = String(next);
  timeScaleNumber.value = String(next);
  updateTimeScaleTrack();
}

function updateTimeScaleTrack() {
  const min = Number(timeScaleInput.min);
  const max = Number(timeScaleInput.max);
  const pct = ((simulationDaysPerSecond - min) / Math.max(1, max - min)) * 100;
  timeScaleInput.style.setProperty("--progress", `${THREE.MathUtils.clamp(pct, 0, 100)}%`);
}

function renderPauseButton() {
  pauseBtn.textContent = isPaused ? "▶" : "❚❚";
  pauseBtn.setAttribute("aria-label", isPaused ? "Play" : "Pause");
}

function focusBody(key) {
  const body = bodyMap.get(key);
  if (!body) return;
  overviewTransition.active = false;

  body.root.getWorldPosition(followTargetPosition);
  const currentCameraToTargetDistance = camera.position.distanceTo(controls.target);
  const desiredDistance = computeFocusDistance(body);

  focusViewDirection.subVectors(camera.position, followTargetPosition).normalize();
  if (focusViewDirection.lengthSq() < 0.0001) {
    focusViewDirection.set(1, 0.4, 1).normalize();
  }

  followOffset.copy(focusViewDirection).multiplyScalar(desiredDistance);
  followDirection.copy(focusViewDirection);
  followBaseDistance = clampFollowBaseDistance(body, desiredDistance);
  followTargetKey = body.key;
  smoothedFollowScale = 1;
  hasPreviousFollowTarget = false;
  focusDistanceBlend.active = true;
  focusDistanceBlend.elapsed = 0;
  focusDistanceBlend.duration = FOCUS_DISTANCE_BLEND_SECONDS;
  focusDistanceBlend.startDistance = clampFollowBaseDistance(body, currentCameraToTargetDistance);
  focusDistanceBlend.endDistance = desiredDistance;
  followBaseDistance = focusDistanceBlend.startDistance;

  renderFocusData(body);
}

function fitWholeSystem(animate = true) {
  const outermost = celestialData[celestialData.length - 1].semiMajorAxisAu;
  const targetTarget = new THREE.Vector3(0, 0, 0);
  const targetPosition = new THREE.Vector3(0, outermost * 0.42, outermost * 2.5);

  followTargetKey = null;
  hasPreviousFollowTarget = false;
  focusDistanceBlend.active = false;
  smoothedFollowScale = 1;
  setFocusPanelVisible(false);

  if (!animate) {
    overviewTransition.active = false;
    controls.target.copy(targetTarget);
    camera.position.copy(targetPosition);
    camera.near = 0.00001;
    camera.far = 500;
    camera.updateProjectionMatrix();
    controls.update();
    return;
  }

  overviewTransition.active = true;
  overviewTransition.elapsed = 0;
  overviewTransition.duration = OVERVIEW_TRANSITION_SECONDS;
  overviewTransition.startPosition.copy(camera.position);
  overviewTransition.endPosition.copy(targetPosition);
  overviewTransition.startTarget.copy(controls.target);
  overviewTransition.endTarget.copy(targetTarget);
}

function updateOverviewTransition(deltaSeconds) {
  if (!overviewTransition.active) return;
  overviewTransition.elapsed += deltaSeconds;
  const t = Math.min(1, overviewTransition.elapsed / Math.max(0.0001, overviewTransition.duration));
  const eased = t * t * (3 - 2 * t);

  camera.position.lerpVectors(overviewTransition.startPosition, overviewTransition.endPosition, eased);
  controls.target.lerpVectors(overviewTransition.startTarget, overviewTransition.endTarget, eased);
  controls.update();

  const distance = camera.position.distanceTo(controls.target);
  const desiredNear = Math.max(0.00001, distance / 180);
  const desiredFar = Math.max(500, distance * 80);
  if (Math.abs(camera.near - desiredNear) / Math.max(1e-8, camera.near) > 0.15 || Math.abs(camera.far - desiredFar) / Math.max(1e-8, camera.far) > 0.15) {
    camera.near = desiredNear;
    camera.far = desiredFar;
    camera.updateProjectionMatrix();
  }

  if (t >= 1) {
    overviewTransition.active = false;
    camera.position.copy(overviewTransition.endPosition);
    controls.target.copy(overviewTransition.endTarget);
  }
}

function renderFocusData(body) {
  if (!focusData || !body) return;
  const orbitKm = body.semiMajorAxisAu * AU_KM;
  const diameterKm = body.radiusKm * 2;
  const orbitYears = Number.isFinite(body.orbitalPeriodDays) ? body.orbitalPeriodDays / 365.25636 : 0;
  const rotationDays = body.rotationHours / 24;

  const lines = [
    `${body.labelEn ?? body.name}`,
    `Radius: ${formatNumber(body.radiusKm)} km`,
    `Diameter: ${formatNumber(diameterKm)} km`,
    `Axial Tilt: ${formatNumber(body.axialTiltDeg ?? 0)}°`,
    `Orbital Inclination: ${formatNumber(body.inclinationDeg ?? 0)}°`
  ];

  if (body.isSatellite) {
    lines.push(`Parent: ${body.parentName}`);
    lines.push(`Semi-major Axis (${body.parentName}): ${body.semiMajorAxisAu.toFixed(6)} AU`);
    lines.push(`Semi-major Axis (${body.parentName}): ${formatNumber(orbitKm)} km`);
    lines.push(`Orbital Period: ${formatNumber(body.orbitalPeriodDays)} days`);
  } else if (body.key !== "sun") {
    lines.push(`Semi-major Axis: ${body.semiMajorAxisAu.toFixed(6)} AU`);
    lines.push(`Semi-major Axis: ${formatNumber(orbitKm)} km`);
    lines.push(`Orbital Period: ${formatNumber(body.orbitalPeriodDays)} days (about ${orbitYears.toFixed(2)} years)`);
  }

  lines.push(`Rotation Period: ${formatNumber(body.rotationHours)} hours (about ${rotationDays.toFixed(2)} days)`);
  focusData.textContent = lines.join("\n");
  setFocusPanelVisible(Boolean(followTargetKey));
}

function setFocusPanelVisible(visible) {
  if (!focusPanel) return;
  focusPanel.classList.toggle("visible", visible);
}

function formatNumber(v) {
  return Number(v).toLocaleString("en-US", { maximumFractionDigits: 3 });
}

function makeBodyMaterial(body) {
  const textureConfig = textureConfigByKey[body.key] ?? (body.isSatellite ? { map: `${TEXTURE_BASE}/moon.jpg` } : null);
  const map = textureConfig?.map ? loadSurfaceTexture(textureConfig.map, { isColor: true }) : null;

  if (body.key === "sun") {
    return new THREE.MeshBasicMaterial({
      color: 0xffffff,
      map: map ?? null
    });
  }

  const material = new THREE.MeshStandardMaterial({
    color: body.isSatellite ? body.color ?? 0xffffff : 0xffffff,
    roughness: 0.9,
    metalness: 0.02,
    map: map ?? null
  });

  if (textureConfig?.bumpMap) {
    const bump = loadSurfaceTexture(textureConfig.bumpMap, { isColor: false });
    if (bump) {
      material.bumpMap = bump;
      material.bumpScale = body.key === "earth" ? 0.000004 : 0.000003;
    }
  }

  if (textureConfig?.specularMap) {
    const specular = loadSurfaceTexture(textureConfig.specularMap, { isColor: false });
    if (specular) {
      material.roughnessMap = specular;
      material.roughness = 0.7;
    }
  }

  return material;
}

function loadSurfaceTexture(path, options = { isColor: true }) {
  if (!path) return null;
  if (textureCache.has(path)) return textureCache.get(path);

  const texture = textureLoader.load(
    path,
    () => {},
    undefined,
    () => {
      textureCache.delete(path);
    }
  );
  texture.colorSpace = options.isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  texture.anisotropy = 8;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.ClampToEdgeWrapping;
  textureCache.set(path, texture);
  return texture;
}

function addSaturnRing(bodyRecord) {
  const inner = bodyRecord.radiusAu * 1.45;
  const outer = bodyRecord.radiusAu * 2.45;
  const ringGeometry = new THREE.RingGeometry(inner, outer, 256, 1);
  ringGeometry.rotateX(-Math.PI / 2);
  const ringPos = ringGeometry.attributes.position;
  const ringUv = ringGeometry.attributes.uv;
  const ringTemp = new THREE.Vector3();
  for (let i = 0; i < ringPos.count; i += 1) {
    ringTemp.fromBufferAttribute(ringPos, i);
    const t = (ringTemp.length() - inner) / (outer - inner);
    ringUv.setXY(i, THREE.MathUtils.clamp(t, 0, 1), 1);
  }
  ringUv.needsUpdate = true;
  const colorMap = loadSurfaceTexture(`${TEXTURE_BASE}/saturn_ring_color.jpg`);
  const alphaMap = textureLoader.load(`${TEXTURE_BASE}/saturn_ring_alpha.gif`);
  alphaMap.wrapS = THREE.ClampToEdgeWrapping;
  alphaMap.wrapT = THREE.ClampToEdgeWrapping;
  const ringMaterial = new THREE.MeshBasicMaterial({
    map: colorMap,
    alphaMap,
    transparent: true,
    opacity: 0.86,
    side: THREE.DoubleSide,
    depthWrite: false
  });
  const ringMesh = new THREE.Mesh(ringGeometry, ringMaterial);
  ringMesh.renderOrder = 2;
  bodyRecord.root.add(ringMesh);
}

function addSatellites() {
  for (const moon of satelliteData) {
    const parent = bodyMap.get(moon.parentKey);
    if (!parent) continue;

    const radiusAu = moon.radiusKm / AU_KM;
    const semiMajorAxisAu = moon.semiMajorAxisKm / AU_KM;
    const moonRoot = new THREE.Group();
    moonRoot.rotation.z = THREE.MathUtils.degToRad(moon.axialTiltDeg ?? 0);
    const spinNode = new THREE.Group();
    moonRoot.add(spinNode);

    const moonMaterial = makeBodyMaterial({ ...moon, isSatellite: true });
    const segments = getSphereSegments(radiusAu);
    const moonMesh = new THREE.Mesh(new THREE.SphereGeometry(radiusAu, segments, segments), moonMaterial);
    moonMesh.frustumCulled = false;
    spinNode.add(moonMesh);

    const orbitPlane = new THREE.Group();
    orbitPlane.rotation.x = THREE.MathUtils.degToRad(moon.inclinationDeg ?? 0);
    parent.root.add(orbitPlane);

    const pivot = new THREE.Object3D();
    orbitPlane.add(pivot);
    moonRoot.position.x = semiMajorAxisAu;
    pivot.add(moonRoot);

    const orbitLine = makeOrbitLine(semiMajorAxisAu, moon.color ?? parent.color, true);
    orbitPlane.add(orbitLine);
    orbitLines.push(orbitLine);

    const moonRecord = {
      ...moon,
      isSatellite: true,
      parentName: parent.labelEn ?? parent.name,
      semiMajorAxisAu,
      radiusAu,
      root: moonRoot,
      spinNode,
      mesh: moonMesh,
      orbitPlane,
      pivot,
      orbitAngle: Math.random() * Math.PI * 2,
      orbitSpeedRadPerDay: Number.isFinite(moon.orbitalPeriodDays) ? (Math.PI * 2) / moon.orbitalPeriodDays : 0,
      spinAngle: Math.random() * Math.PI * 2,
      spinSpeedRadPerDay: Number.isFinite(moon.rotationHours) ? ((Math.PI * 2) / moon.rotationHours) * 24 : 0
    };

    pivot.rotation.y = moonRecord.orbitAngle;
    addBodyLabel(moonRecord);
    bodyMap.set(moonRecord.key, moonRecord);
  }
}

function addBodyLabel(bodyRecord) {
  const label = document.createElement("div");
  label.className = "planet-label";
  if (bodyRecord.isSatellite) {
    label.classList.add("satellite");
  }
  label.textContent = bodyRecord.labelEn;
  const theme = labelThemeByKey[bodyRecord.key] ?? buildLabelThemeFromColor(bodyRecord.color);
  label.style.setProperty("--label-bg", theme.bg);
  label.addEventListener("click", (event) => {
    event.preventDefault();
    event.stopPropagation();
    focusBody(bodyRecord.key);
  });
  labelItems.append(label);

  const line = document.createElementNS("http://www.w3.org/2000/svg", bodyRecord.isSatellite ? "polyline" : "line");
  line.setAttribute("class", `planet-label-line${bodyRecord.isSatellite ? " satellite-label-line" : ""}`);
  if (bodyRecord.isSatellite) {
    line.setAttribute("fill", "none");
  }
  line.style.stroke = theme.line;
  labelLines.append(line);

  labelMap.set(bodyRecord.key, { label, line, body: bodyRecord });
}

function resizeLabelLayer() {
  labelLines.setAttribute("viewBox", `0 0 ${window.innerWidth} ${window.innerHeight}`);
  labelLines.setAttribute("width", String(window.innerWidth));
  labelLines.setAttribute("height", String(window.innerHeight));
}

function updateLabels() {
  const width = window.innerWidth;
  const height = window.innerHeight;
  const focalLengthPx = height / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov * 0.5)));
  const sun = bodyMap.get("sun");
  if (!sun) return;
  sun.root.getWorldPosition(tempOrbitCenter);
  const sunDistance = camera.position.distanceTo(tempOrbitCenter);
  const beltProjectedPx = (MAIN_BELT_OUTER_AU / Math.max(sunDistance, 1e-7)) * focalLengthPx;
  const includeInnerPlanets = beltProjectedPx >= Math.min(width, height) * BELT_EDGE_ACTIVATE_RATIO;
  const candidates = [];

  for (const entry of labelMap.values()) {
    entry.body.root.getWorldPosition(tempLabelWorld);
    tempLabelScreen.copy(tempLabelWorld).project(camera);

    const onScreen =
      tempLabelScreen.z > -1 &&
      tempLabelScreen.z < 1 &&
      tempLabelScreen.x > -1.15 &&
      tempLabelScreen.x < 1.15 &&
      tempLabelScreen.y > -1.15 &&
      tempLabelScreen.y < 1.15;

    if (!onScreen) {
      entry.label.style.display = "none";
      entry.line.setAttribute("visibility", "hidden");
      continue;
    }

    const sx = (tempLabelScreen.x * 0.5 + 0.5) * width;
    const sy = (-tempLabelScreen.y * 0.5 + 0.5) * height;
    const bodyDistance = camera.position.distanceTo(tempLabelWorld);
    const projectedRadiusPx = (entry.body.radiusAu / Math.max(bodyDistance, 1e-7)) * focalLengthPx;
    const isSatellite = Boolean(entry.body.isSatellite);
    const isInnerPlanet = !isSatellite && entry.body.key !== "sun" && entry.body.semiMajorAxisAu < MAIN_BELT_OUTER_AU;

    if (isSatellite) {
      const parent = bodyMap.get(entry.body.parentKey);
      if (!parent) {
        entry.label.style.display = "none";
        entry.line.setAttribute("visibility", "hidden");
        continue;
      }
      parent.root.getWorldPosition(tempParentWorld);
      tempParentScreen.copy(tempParentWorld).project(camera);
      const parentOnScreen =
        tempParentScreen.z > -1 &&
        tempParentScreen.z < 1 &&
        tempParentScreen.x > -1.2 &&
        tempParentScreen.x < 1.2 &&
        tempParentScreen.y > -1.2 &&
        tempParentScreen.y < 1.2;
      const parentDistance = camera.position.distanceTo(tempParentWorld);
      const projectedOrbitPx = (entry.body.semiMajorAxisAu / Math.max(parentDistance, 1e-7)) * focalLengthPx;
      const parentIsInner = parent.key !== "sun" && parent.semiMajorAxisAu < MAIN_BELT_OUTER_AU;
      const orbitThresholdPx = entry.body.labelOrbitThresholdPx ?? 18;
      const parentIsFocusTarget = followTargetKey === parent.key;
      if (
        (!includeInnerPlanets && parentIsInner) ||
        (!parentOnScreen && !parentIsFocusTarget && followTargetKey !== entry.body.key) ||
        (projectedOrbitPx < orbitThresholdPx && !parentIsFocusTarget && followTargetKey !== entry.body.key)
      ) {
        entry.label.style.display = "none";
        entry.line.setAttribute("visibility", "hidden");
        continue;
      }
    }

    if (!includeInnerPlanets && isInnerPlanet) {
      entry.label.style.display = "none";
      entry.line.setAttribute("visibility", "hidden");
      continue;
    }

    const parentIsFollowTarget = isSatellite && followTargetKey && followTargetKey === entry.body.parentKey;
    const priority =
      (followTargetKey === entry.body.key ? 1_000 : 0) +
      (entry.body.key === "sun" ? 700 : 0) +
      (isInnerPlanet ? 0 : 200) +
      (isSatellite ? -140 : 0) +
      (parentIsFollowTarget ? 780 : 0) +
      (isSatellite && entry.body.labelOrbitThresholdPx <= 16 ? 140 : 0) +
      projectedRadiusPx * 6;

    candidates.push({
      entry,
      sx,
      sy,
      bodyDistance,
      projectedRadiusPx,
      nearMode: !isSatellite && projectedRadiusPx >= LABEL_NEAR_RADIUS_PX,
      priority,
      parentIsFollowTarget
    });
  }

  candidates.sort((a, b) => b.priority - a.priority);
  const placedRects = [];

  for (const candidate of candidates) {
    const { entry, sx, sy, bodyDistance, projectedRadiusPx, nearMode, parentIsFollowTarget } = candidate;
    const isSatellite = Boolean(entry.body.isSatellite);
    const fontSize = nearMode
      ? THREE.MathUtils.clamp(LABEL_BASE_FONT_SIZE_PX + Math.log10(projectedRadiusPx + 1) * 2.4, LABEL_BASE_FONT_SIZE_PX, LABEL_MAX_FONT_SIZE_PX + 0.6)
      : THREE.MathUtils.clamp(LABEL_BASE_FONT_SIZE_PX + Math.log10(bodyDistance + 1) * 1.1, LABEL_BASE_FONT_SIZE_PX, LABEL_MAX_FONT_SIZE_PX - 0.2);
    const measured = measureLabel(entry.label, fontSize, nearMode);

    if (nearMode) {
      const x = sx - measured.width * 0.5;
      const y = sy - measured.height * 0.5 - THREE.MathUtils.clamp(projectedRadiusPx * 0.62, 12, 56);
      const rect = { left: x, right: x + measured.width, top: y, bottom: y + measured.height, isSatellite };
      if (!canPlaceRect(rect, placedRects, width, height, 3, parentIsFollowTarget && isSatellite)) {
        entry.label.style.display = "none";
        entry.line.setAttribute("visibility", "hidden");
        continue;
      }
      placedRects.push(rect);
      entry.label.classList.add("near");
      entry.label.style.display = "block";
      entry.label.style.visibility = "";
      entry.label.style.fontSize = `${fontSize.toFixed(2)}px`;
      entry.label.style.transform = `translate(${(x + measured.width * 0.5).toFixed(1)}px, ${(y + measured.height * 0.5).toFixed(1)}px) translate(-50%, -50%)`;
      entry.line.setAttribute("visibility", "hidden");
      continue;
    }

    entry.label.classList.remove("near");
    const offsets = [
      [1, -0.3],
      [1, 0.55],
      [-1, -0.3],
      [-1, 0.55],
      [0.45, -1],
      [-0.45, -1]
    ];

    let placed = false;
    const leaderLength = THREE.MathUtils.clamp(24 + projectedRadiusPx * 2.2, 24, 74);
    for (const [dx, dy] of offsets) {
      const len = Math.hypot(dx, dy) || 1;
      const nx = dx / len;
      const ny = dy / len;
      const anchorX = sx + nx * leaderLength;
      const anchorY = sy + ny * leaderLength;
      let x = nx >= 0 ? anchorX : anchorX - measured.width;
      let y = anchorY - measured.height * 0.5;
      let tailX = anchorX;
      let tailY = anchorY;

      if (isSatellite) {
        const underlineStartX = nx >= 0 ? anchorX : anchorX - measured.width;
        const underlineEndX = nx >= 0 ? anchorX + measured.width : anchorX;
        x = underlineStartX;
        y = anchorY - measured.height - SATELLITE_LABEL_TEXT_RISE_PX;
        tailX = nx >= 0 ? underlineEndX : underlineStartX;
        tailY = anchorY;
      }

      const rect = { left: x, right: x + measured.width, top: y, bottom: y + measured.height, isSatellite };
      if (!canPlaceRect(rect, placedRects, width, height, 3, parentIsFollowTarget && isSatellite)) continue;

      placedRects.push(rect);
      entry.label.style.display = "block";
      entry.label.style.visibility = "";
      entry.label.style.fontSize = `${fontSize.toFixed(2)}px`;
      entry.label.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
      entry.line.setAttribute("visibility", "visible");
      if (isSatellite) {
        entry.line.setAttribute(
          "points",
          `${sx.toFixed(1)},${sy.toFixed(1)} ${anchorX.toFixed(1)},${anchorY.toFixed(1)} ${tailX.toFixed(1)},${tailY.toFixed(1)}`
        );
      } else {
        entry.line.setAttribute("x1", sx.toFixed(1));
        entry.line.setAttribute("y1", sy.toFixed(1));
        entry.line.setAttribute("x2", (nx >= 0 ? x : x + measured.width).toFixed(1));
        entry.line.setAttribute("y2", (y + measured.height * 0.5).toFixed(1));
      }
      placed = true;
      break;
    }

    if (!placed) {
      entry.label.style.display = "none";
      entry.line.setAttribute("visibility", "hidden");
    }
  }
}

function updateOrbitLineAppearance() {
  const viewportHeight = window.innerHeight;
  const focalLengthPx = viewportHeight / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov * 0.5)));

  for (const orbit of orbitLines) {
    const radius = orbit.userData.radiusAu;
    if (!radius || !orbit.material) continue;
    if (orbit.material.resolution) {
      orbit.material.resolution.set(window.innerWidth, window.innerHeight);
    }
    const center = orbit.parent ? orbit.parent.getWorldPosition(tempOrbitCenter) : tempOrbitCenter.set(0, 0, 0);
    const centerDistance = camera.position.distanceTo(center);
    const projectedRadiusPx = (radius / Math.max(centerDistance, 1e-7)) * focalLengthPx;
    const t = THREE.MathUtils.clamp((projectedRadiusPx - 24) / 460, 0, 1);
    // Far view -> stronger visibility and thickness to fight aliasing.
    orbit.material.opacity = THREE.MathUtils.lerp(ORBIT_OPACITY_FAR, ORBIT_OPACITY_NEAR, t);
    if (typeof orbit.material.linewidth === "number") {
      orbit.material.linewidth = THREE.MathUtils.lerp(ORBIT_WIDTH_FAR_PX, ORBIT_WIDTH_NEAR_PX, t);
    }
  }
}

function measureLabel(label, fontSize, nearMode = false) {
  if (nearMode) {
    label.classList.add("near");
  } else {
    label.classList.remove("near");
  }
  label.style.display = "block";
  label.style.visibility = "hidden";
  label.style.fontSize = `${fontSize.toFixed(2)}px`;
  label.style.transform = "translate(-9999px, -9999px)";
  const width = Math.max(22, label.offsetWidth);
  const height = Math.max(14, label.offsetHeight);
  return { width, height };
}

function canPlaceRect(rect, placedRects, width, height, margin = 3, ignoreSatelliteOverlap = false) {
  if (rect.left < margin || rect.top < margin || rect.right > width - margin || rect.bottom > height - margin) {
    return false;
  }
  for (const other of placedRects) {
    if (ignoreSatelliteOverlap && rect.isSatellite && other.isSatellite) {
      continue;
    }
    const overlap =
      rect.left < other.right + margin &&
      rect.right > other.left - margin &&
      rect.top < other.bottom + margin &&
      rect.bottom > other.top - margin;
    if (overlap) return false;
  }
  return true;
}

function updateFollowCamera(deltaSeconds) {
  if (!followTargetKey) return;
  const body = bodyMap.get(followTargetKey);
  if (!body) return;

  // Keep target locked to the body.
  body.root.getWorldPosition(followTargetPosition2);

  // Compensate body's own orbital translation first, then smooth the relative offset.
  if (hasPreviousFollowTarget) {
    followTargetDelta.subVectors(followTargetPosition2, previousFollowTargetPosition);
    camera.position.add(followTargetDelta);
  } else {
    hasPreviousFollowTarget = true;
  }
  previousFollowTargetPosition.copy(followTargetPosition2);

  // Keep the "fast time => larger view" behavior without introducing lag jitter.
  const bodySpeedPerSecond =
    body.key === "sun" ? 0 : Math.abs(body.orbitSpeedRadPerDay * simulationDaysPerSecond * body.semiMajorAxisAu);
  const targetScale = 1 + Math.min(DYNAMIC_FOLLOW_SCALE_MAX_EXTRA, bodySpeedPerSecond * DYNAMIC_FOLLOW_SCALE_FACTOR);
  const scaleSmoothAlpha = 1 - Math.exp(-DYNAMIC_SCALE_SMOOTH_SPEED * deltaSeconds);
  smoothedFollowScale = THREE.MathUtils.lerp(smoothedFollowScale, targetScale, scaleSmoothAlpha);

  if (focusDistanceBlend.active && !isUserInteracting) {
    focusDistanceBlend.elapsed += deltaSeconds;
    const t = Math.min(1, focusDistanceBlend.elapsed / Math.max(0.0001, focusDistanceBlend.duration));
    const eased = t * t * (3 - 2 * t);
    followBaseDistance = THREE.MathUtils.lerp(focusDistanceBlend.startDistance, focusDistanceBlend.endDistance, eased);

    followBaseDistance = clampFollowBaseDistance(body, followBaseDistance);
    if (t >= 1) {
      focusDistanceBlend.active = false;
      followBaseDistance = clampFollowBaseDistance(body, focusDistanceBlend.endDistance);
    }
  }

  const targetDistance = Math.min(FULL_SYSTEM_VIEW_DISTANCE_AU, followBaseDistance * smoothedFollowScale);
  followDesiredCamera.copy(followDirection).multiplyScalar(targetDistance).add(followTargetPosition2);

  if (isUserInteracting) {
    // Keep follow active while dragging so the focused body doesn't run away.
    controls.target.copy(followTargetPosition2);
    followOffset.copy(camera.position).sub(followTargetPosition2);
    const currentDistance = followOffset.length();
    followBaseDistance = clampFollowBaseDistance(body, currentDistance / Math.max(smoothedFollowScale, 1e-6));
    if (currentDistance > 1e-12) {
      followDirection.copy(followOffset).normalize();
    }
  } else {
    // Use one continuous smoothing model to avoid "end-of-focus" hitching.
    const cameraGap = camera.position.distanceTo(followDesiredCamera);
    const normalizedGap = THREE.MathUtils.clamp(cameraGap / FOLLOW_SPEED_REFERENCE_DISTANCE_AU, 0, 1);
    const trackSpeed = THREE.MathUtils.lerp(
      FOLLOW_TRACK_SMOOTH_SPEED_MIN,
      FOLLOW_TRACK_SMOOTH_SPEED_MAX,
      Math.sqrt(normalizedGap)
    );
    const cameraAlpha = 1 - Math.exp(-trackSpeed * deltaSeconds);
    camera.position.lerp(followDesiredCamera, cameraAlpha);
  }

  if (!isUserInteracting) {
    if (focusDistanceBlend.active) {
      const targetGap = controls.target.distanceTo(followTargetPosition2);
      const normalizedTargetGap = THREE.MathUtils.clamp(targetGap / FOLLOW_SPEED_REFERENCE_DISTANCE_AU, 0, 1);
      const targetTrackSpeed = THREE.MathUtils.lerp(10, 20, Math.sqrt(normalizedTargetGap));
      const targetAlpha = 1 - Math.exp(-targetTrackSpeed * deltaSeconds);
      controls.target.lerp(followTargetPosition2, targetAlpha);
    } else {
      // After transition, hard-lock target to keep body centered while simulation runs.
      controls.target.copy(followTargetPosition2);
    }
  }

  // Avoid microscopic drift near the end of a focus movement.
  if (camera.position.distanceToSquared(followDesiredCamera) < 1e-14) {
    camera.position.copy(followDesiredCamera);
  }
  if (controls.target.distanceToSquared(followTargetPosition2) < 1e-14) {
    controls.target.copy(followTargetPosition2);
  }

  // Tighten depth precision around follow distance to reduce orbit-line shimmer.
  const desiredNear = Math.max(0.000001, targetDistance / 180);
  const desiredFar = Math.max(120, targetDistance * 1_200);
  if (Math.abs(camera.near - desiredNear) / camera.near > 0.15 || Math.abs(camera.far - desiredFar) / camera.far > 0.15) {
    camera.near = desiredNear;
    camera.far = desiredFar;
    camera.updateProjectionMatrix();
  }
  controls.update();
}

// Test hooks for Playwright smoke checks.
window.__solarDebug = {
  getBodyWorldPosition(key) {
    const body = bodyMap.get(key);
    if (!body) return null;
    const p = new THREE.Vector3();
    body.root.getWorldPosition(p);
    return { x: p.x, y: p.y, z: p.z };
  },
  getCameraState() {
    return {
      target: { x: controls.target.x, y: controls.target.y, z: controls.target.z },
      camera: { x: camera.position.x, y: camera.position.y, z: camera.position.z },
      followTargetKey
    };
  },
  getBodyDebug(key) {
    const body = bodyMap.get(key);
    if (!body) return null;
    return {
      radiusAu: body.radiusAu,
      focusDistance: computeFocusDistance(body),
      followOffsetLength: followOffset.length(),
      followBaseDistance,
      smoothedFollowScale
    };
  }
};

function computeFocusDistance(body) {
  const halfFovRad = THREE.MathUtils.degToRad(camera.fov * 0.5);
  // Use FOV to derive a distance that shows the full planet with visual margin.
  const fillAngle = halfFovRad * DEFAULT_FOCUS_FILL_RATIO;
  const distanceFromFov = body.radiusAu / Math.tan(fillAngle);
  if (!body.isSatellite) {
    const moonOrbitHint = primarySatelliteOrbitByParent.get(body.key);
    if (moonOrbitHint) {
      return THREE.MathUtils.clamp(Math.max(distanceFromFov, moonOrbitHint * 0.95), 0.00008, 120);
    }
  }
  return THREE.MathUtils.clamp(distanceFromFov, 0.00008, 120);
}

function clampFollowBaseDistance(body, value) {
  // Minimum zoom is driven by body size so planets with wide moon systems can still be inspected up close.
  const minDistance = Math.max(0.0000008, body.radiusAu * 1.2);
  const maxDistance = FULL_SYSTEM_VIEW_DISTANCE_AU;
  return THREE.MathUtils.clamp(value, minDistance, maxDistance);
}

function getSphereSegments(radiusAu) {
  if (radiusAu >= 0.002) return 220;
  if (radiusAu >= 0.0002) return 180;
  return 144;
}

function makeOrbitLine(radius, color, isSatellite = false) {
  const segments = getOrbitSegments(radius, isSatellite);
  const positions = [];
  for (let i = 0; i < segments; i += 1) {
    const theta = (i / segments) * Math.PI * 2;
    positions.push(Math.cos(theta) * radius, 0, Math.sin(theta) * radius);
  }
  const orbitColor = new THREE.Color(color).multiplyScalar(0.42);
  if (isSatellite) {
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
    const material = new THREE.LineBasicMaterial({
      color: orbitColor.getHex(),
      transparent: true,
      opacity: 0.7,
      depthWrite: false,
      depthTest: true
    });
    const orbit = new THREE.LineLoop(geometry, material);
    orbit.frustumCulled = false;
    orbit.renderOrder = 0;
    orbit.userData.radiusAu = radius;
    orbit.userData.isSatelliteOrbit = true;
    return orbit;
  }

  const geometry = new LineGeometry();
  geometry.setPositions([...positions, positions[0], positions[1], positions[2]]);
  const material = new LineMaterial({
    color: orbitColor.getHex(),
    transparent: true,
    opacity: 0.6,
    depthWrite: false,
    depthTest: false,
    linewidth: ORBIT_WIDTH_FAR_PX,
    worldUnits: false,
    alphaToCoverage: false
  });
  material.resolution.set(window.innerWidth, window.innerHeight);
  const orbit = new Line2(geometry, material);
  orbit.frustumCulled = false;
  orbit.renderOrder = 1;
  orbit.userData.radiusAu = radius;
  orbit.userData.isSatelliteOrbit = false;
  return orbit;
}

function getOrbitSegments(radius, isSatellite = false) {
  // Keep chord error tiny so distant bodies (e.g., Pluto) stay visually on the track.
  const maxSagittaAu = isSatellite ? 0.000012 : 0.0000045;
  const safeRadius = Math.max(1e-6, radius);
  const approxTheta = Math.sqrt((8 * maxSagittaAu) / safeRadius);
  const segmentsByError = Math.ceil((Math.PI * 2) / Math.max(approxTheta, 1e-4));
  return isSatellite
    ? THREE.MathUtils.clamp(segmentsByError, 240, 2_048)
    : THREE.MathUtils.clamp(segmentsByError, 640, 8_192);
}

function addAsteroidBelt() {
  const count = 2_600;
  const positions = new Float32Array(count * 3);
  const semiMajorAxes = new Float32Array(count);
  const angles = new Float32Array(count);
  const speeds = new Float32Array(count);
  const inclinations = new Float32Array(count);
  const phases = new Float32Array(count);

  for (let i = 0; i < count; i += 1) {
    const a = THREE.MathUtils.randFloat(MAIN_BELT_INNER_AU, MAIN_BELT_OUTER_AU);
    const angle = THREE.MathUtils.randFloat(0, Math.PI * 2);
    const periodDays = Math.sqrt(a ** 3) * 365.25636;
    const speed = (Math.PI * 2) / periodDays;
    const inc = THREE.MathUtils.degToRad(THREE.MathUtils.randFloat(-9, 9));
    const phase = THREE.MathUtils.randFloat(0, Math.PI * 2);

    semiMajorAxes[i] = a;
    angles[i] = angle;
    speeds[i] = speed;
    inclinations[i] = inc;
    phases[i] = phase;

    const x = Math.cos(angle) * a;
    const z = Math.sin(angle) * a;
    const y = Math.sin(angle + phase) * a * Math.sin(inc);
    positions[i * 3] = x;
    positions[i * 3 + 1] = y;
    positions[i * 3 + 2] = z;
  }

  asteroidGeometry = new THREE.BufferGeometry();
  asteroidGeometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));

  asteroidPoints = new THREE.Points(
    asteroidGeometry,
    new THREE.PointsMaterial({
      color: 0xb7becc,
      size: asteroidVisualSize,
      sizeAttenuation: false,
      transparent: true,
      opacity: asteroidVisualOpacity
    })
  );
  scene.add(asteroidPoints);

  const bandGeometry = new THREE.RingGeometry(MAIN_BELT_INNER_AU, MAIN_BELT_OUTER_AU, 320, 1);
  bandGeometry.rotateX(-Math.PI / 2);
  asteroidBand = new THREE.Mesh(
    bandGeometry,
    new THREE.MeshBasicMaterial({
      color: 0x8f98ad,
      transparent: true,
      opacity: ASTEROID_HAZE_OPACITY_FAR,
      depthWrite: false,
      side: THREE.DoubleSide
    })
  );
  asteroidBand.renderOrder = -1;
  scene.add(asteroidBand);

  asteroidMeta = {
    semiMajorAxes,
    angles,
    speeds,
    inclinations,
    phases
  };
}

function addAsteroidBoundaries() {
  asteroidInnerEdge = makeOrbitLine(MAIN_BELT_INNER_AU, 0x6f7ca6);
  asteroidOuterEdge = makeOrbitLine(MAIN_BELT_OUTER_AU, 0x6f7ca6);
  asteroidInnerEdge.material.opacity = 0.2;
  asteroidOuterEdge.material.opacity = 0.2;
  scene.add(asteroidInnerEdge);
  scene.add(asteroidOuterEdge);
  orbitLines.push(asteroidInnerEdge, asteroidOuterEdge);
}

function updateAsteroids(simulationDays) {
  if (!asteroidGeometry || !asteroidMeta) return;
  const pos = asteroidGeometry.attributes.position.array;
  const { semiMajorAxes, angles, speeds, inclinations, phases } = asteroidMeta;

  for (let i = 0; i < semiMajorAxes.length; i += 1) {
    angles[i] += speeds[i] * simulationDays;
    const a = semiMajorAxes[i];
    const angle = angles[i];
    const x = Math.cos(angle) * a;
    const z = Math.sin(angle) * a;
    const y = Math.sin(angle + phases[i]) * a * Math.sin(inclinations[i]);

    pos[i * 3] = x;
    pos[i * 3 + 1] = y;
    pos[i * 3 + 2] = z;
  }

  asteroidGeometry.attributes.position.needsUpdate = true;
  updateAsteroidAppearance();
}

function updateAsteroidAppearance() {
  if (!asteroidPoints || !asteroidPoints.material) return;
  const sun = bodyMap.get("sun");
  if (!sun) return;

  sun.root.getWorldPosition(tempOrbitCenter);
  const sunDistance = camera.position.distanceTo(tempOrbitCenter);
  const focalLengthPx = window.innerHeight / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov * 0.5)));
  const beltProjectedPx = (MAIN_BELT_OUTER_AU / Math.max(sunDistance, 1e-7)) * focalLengthPx;
  const t = THREE.MathUtils.clamp((beltProjectedPx - 12) / 230, 0, 1);

  const targetOpacity = THREE.MathUtils.lerp(ASTEROID_OPACITY_FAR, ASTEROID_OPACITY_NEAR, t);
  const targetSize = THREE.MathUtils.lerp(ASTEROID_SIZE_FAR_PX, ASTEROID_SIZE_NEAR_PX, t);
  asteroidVisualOpacity = THREE.MathUtils.lerp(asteroidVisualOpacity, targetOpacity, 0.08);
  asteroidVisualSize = THREE.MathUtils.lerp(asteroidVisualSize, targetSize, 0.08);

  asteroidPoints.material.opacity = asteroidVisualOpacity;
  asteroidPoints.material.size = asteroidVisualSize;
  if (asteroidBand?.material) {
    asteroidBand.material.opacity = THREE.MathUtils.lerp(ASTEROID_HAZE_OPACITY_FAR, ASTEROID_HAZE_OPACITY_NEAR, t);
  }
}
