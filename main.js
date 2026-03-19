import * as THREE from "https://esm.sh/three@0.161.0";
import { OrbitControls } from "https://esm.sh/three@0.161.0/examples/jsm/controls/OrbitControls.js";
import { Line2 } from "https://esm.sh/three@0.161.0/examples/jsm/lines/Line2.js";
import { LineGeometry } from "https://esm.sh/three@0.161.0/examples/jsm/lines/LineGeometry.js";
import { LineMaterial } from "https://esm.sh/three@0.161.0/examples/jsm/lines/LineMaterial.js";

const AU_KM = 149_597_870.7;
const MAIN_BELT_INNER_AU = 2.06;
const MAIN_BELT_OUTER_AU = 3.27;
const KUIPER_BELT_INNER_AU = 30.0;
const KUIPER_BELT_OUTER_AU = 50.0;
const FOLLOW_TRACK_SMOOTH_SPEED_MIN = 6.5;
const FOLLOW_TRACK_SMOOTH_SPEED_MAX = 16;
const FOLLOW_SPEED_REFERENCE_DISTANCE_AU = 42;
const FOCUS_DISTANCE_BLEND_SECONDS = 0.9;
const OVERVIEW_TRANSITION_SECONDS = 1.05;
const TIME_SCALE_MIN = 0.1;
const TIME_SCALE_MAX = 1000;
const TIME_SCALE_RATIO = TIME_SCALE_MAX / TIME_SCALE_MIN;
const DEFAULT_FOCUS_FILL_RATIO = 0.34;
const FOCUS_SATELLITE_CONTEXT_MAX_FACTOR = 1.08;
const DYNAMIC_FOLLOW_SCALE_FACTOR = 0.6;
const DYNAMIC_FOLLOW_SCALE_MAX_EXTRA = 2.0;
const DYNAMIC_SCALE_SMOOTH_SPEED = 5.5;
const LABEL_BASE_FONT_SIZE_PX = 11.5;
const LABEL_MAX_FONT_SIZE_PX = 15.5;
const LABEL_NEAR_RADIUS_PX = 30;
const LABEL_SUN_ONLY_SYSTEM_RADIUS_PX = 78;
const PLANET_LABEL_BG_ALPHA = 0.78;
const SATELLITE_LABEL_TEXT_RISE_PX = 3;
const BELT_EDGE_ACTIVATE_RATIO = 0.46;
// Planet orbits (legacy interface kept for direct tweaking).
const ORBIT_OPACITY_NEAR = 0.3;
const ORBIT_OPACITY_FAR = 0.9;
const ORBIT_WIDTH_NEAR_PX = 1.2;
const ORBIT_WIDTH_FAR_PX = 2.0;
// Satellite orbit styling interface.
const SATELLITE_ORBIT_OPACITY_NEAR = 0.24;
const SATELLITE_ORBIT_OPACITY_FAR = 0.6;
const SATELLITE_ORBIT_WIDTH_NEAR_PX = 0.9;
const SATELLITE_ORBIT_WIDTH_FAR_PX = 1.2;
// Dwarf-planet/comet orbit styling interface.
const MINOR_ORBIT_OPACITY_NEAR = 0.28;
const MINOR_ORBIT_OPACITY_FAR = 0.84;
const MINOR_ORBIT_WIDTH_NEAR_PX = 1.05;
const MINOR_ORBIT_WIDTH_FAR_PX = 1.35;
// Trailing minor-body orbit style (comets + dwarf planets trail half-arc).
const MINOR_TRAIL_OPACITY_NEAR = 0.34;
const MINOR_TRAIL_OPACITY_FAR = 0.9;
const MINOR_TRAIL_WIDTH_NEAR_PX = 1.25;
const MINOR_TRAIL_WIDTH_FAR_PX = 1.45;
const ORBIT_TRAIL_ARC_FRACTION = 0.5;
const ORBIT_TRAIL_FADE_EXPONENT = 1.35;
const ORBIT_TRAIL_COLOR_SCALE = 0.42;
const ORBIT_HIGHLIGHT_OPACITY_MULT = 1.5;
const ORBIT_HIGHLIGHT_LINEWIDTH_ADD = 1.2;
const ORBIT_HIGHLIGHT_TRAIL_OPACITY_ADD = 0.32;
const ASTEROID_OPACITY_NEAR = 0.42;
const ASTEROID_OPACITY_FAR = 0.16;
const ASTEROID_SIZE_NEAR_PX = 1.45;
const ASTEROID_SIZE_FAR_PX = 0.72;
const ASTEROID_HAZE_OPACITY_NEAR = 0.035;
const ASTEROID_HAZE_OPACITY_FAR = 0.078;
const ASTEROID_HAZE_EDGE_SOFTNESS_AU = 0.22;
const KUIPER_OPACITY_NEAR = 0.2;
const KUIPER_OPACITY_FAR = 0.07;
const KUIPER_SIZE_NEAR_PX = 1.08;
const KUIPER_SIZE_FAR_PX = 0.45;
const KUIPER_HAZE_OPACITY_NEAR = 0.028;
const KUIPER_HAZE_OPACITY_FAR = 0.012;
const KUIPER_HAZE_EDGE_SOFTNESS_AU = 1.65;
const ASTEROID_BELT_HOVER_OPACITY_MULT = 1.46;
const ASTEROID_BELT_HOVER_SIZE_MULT = 1.12;
const ASTEROID_BELT_HOVER_HAZE_MULT = 1.62;
const KUIPER_BELT_HOVER_OPACITY_MULT = 1.42;
const KUIPER_BELT_HOVER_SIZE_MULT = 1.1;
const KUIPER_BELT_HOVER_HAZE_MULT = 1.56;
const BELT_LABEL_CHAR_PX = 26;
const BELT_LABEL_MIN_WORLD_SIZE_AU = 0.04;
const BELT_LABEL_MAX_WORLD_SIZE_AU = 2.3;
const BELT_LABEL_MIN_READABLE_PX = 5.8;
const BELT_LABEL_OVERLAP_MARGIN = 0.72;
// Belt label hide controls (edit these two numbers).
const ASTEROID_LABEL_HIDE_URANUS_RADIUS_PX = 600;
const KUIPER_LABEL_HIDE_MIN_PROJECTED_RADIUS_PX = 200;
const BELT_LABEL_BASELINE_OFFSET_RAD = Math.PI * 0.5;
const OVERVIEW_CAMERA_OFFSET = { x: 2.1, y: 0.56, z: 1.3 };
const EARTH_CLOUD_LAYER_SCALE = 1.0072;
const EARTH_CLOUD_OPACITY = 1;
const EARTH_CLOUD_ALPHA_TEST = 0.26;
const EARTH_ATMOSPHERE_INNER_SCALE = 1.0028;
const EARTH_ATMOSPHERE_OUTER_SCALE = 1.025;
const EARTH_ATMOSPHERE_LAYER_COUNT = 7;
const EARTH_ATMOSPHERE_BASE_OPACITY = 0.085;
const SUN_HALO_SPRITE_SCALE = 1.04;
const SUN_HALO_BASE_OPACITY = 0.16;
const SUN_HALO_PULSE_AMPLITUDE = 0.015;
const RING_TEXTURE_WIDTH = 1024;
const RING_TEXTURE_HEIGHT = 16;
const OUTER_PLANET_LIGHT_LAYER = 1;
const AMBIENT_LIGHT_INTENSITY = 0.065;
const DEEP_SPACE_FILL_INTENSITY = 0.018;
const MAIN_SUN_LIGHT_INTENSITY = 7.6;
const MAIN_SUN_LIGHT_DECAY = 1.2;
//outer planet light
const OUTER_SUN_LIGHT_INTENSITY = 50;
const OUTER_SUN_LIGHT_DECAY = 0.008;
const OUTER_PLANET_ALBEDO_BOOST = 2.5;

// Saturn main rings (C..A) from NASA reference values (km), converted against mean planetary radius.
const SATURN_MEAN_RADIUS_KM = 58_232;
const SATURN_MAIN_RING_INNER_RADIUS_KM = 74_658;
const SATURN_MAIN_RING_OUTER_RADIUS_KM = 136_775;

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
    bodyType: "dwarfPlanet",
    color: 0xb39a82,
    radiusKm: 1_188.3,
    semiMajorAxisAu: 39.482_116_75,
    orbitalPeriodDays: 90_560,
    rotationHours: -153.2928,
    axialTiltDeg: 122.53,
    inclinationDeg: 17.16
  },
  {
    key: "haumea",
    name: "妊神星",
    labelEn: "Haumea",
    bodyType: "dwarfPlanet",
    color: 0xb8a593,
    radiusKm: 816.0,
    semiMajorAxisAu: 43.13,
    orbitalPeriodDays: 103_774,
    rotationHours: 3.9155,
    axialTiltDeg: 126.0,
    inclinationDeg: 28.19
  },
  {
    key: "makemake",
    name: "鸟神星",
    labelEn: "Makemake",
    bodyType: "dwarfPlanet",
    color: 0xc59972,
    radiusKm: 715.0,
    semiMajorAxisAu: 45.79,
    orbitalPeriodDays: 112_897,
    rotationHours: 22.83,
    axialTiltDeg: 29.0,
    inclinationDeg: 28.98
  },
  {
    key: "eris",
    name: "阋神星",
    labelEn: "Eris",
    bodyType: "dwarfPlanet",
    color: 0xa7a4b2,
    radiusKm: 1_163.0,
    semiMajorAxisAu: 67.67,
    orbitalPeriodDays: 203_830,
    rotationHours: 25.9,
    axialTiltDeg: 78.0,
    inclinationDeg: 44.04
  },
  {
    key: "halley",
    name: "哈雷彗星",
    labelEn: "Halley",
    bodyType: "comet",
    color: 0xa7c4de,
    radiusKm: 5.5,
    semiMajorAxisAu: 17.834,
    orbitalPeriodDays: 27_536,
    rotationHours: 52.0,
    axialTiltDeg: 0,
    inclinationDeg: 162.26
  },
  {
    key: "encke",
    name: "恩克彗星",
    labelEn: "Encke",
    bodyType: "comet",
    color: 0x9eb5c7,
    radiusKm: 2.4,
    semiMajorAxisAu: 2.215,
    orbitalPeriodDays: 1_203.6,
    rotationHours: 11.1,
    axialTiltDeg: 0,
    inclinationDeg: 11.78
  },
  {
    key: "tempel1",
    name: "坦普尔1号",
    labelEn: "Tempel 1",
    bodyType: "comet",
    color: 0x8fa2b0,
    radiusKm: 3.0,
    semiMajorAxisAu: 3.121,
    orbitalPeriodDays: 2_039.8,
    rotationHours: 40.7,
    axialTiltDeg: 0,
    inclinationDeg: 10.47
  },
  {
    key: "churyumov67p",
    name: "丘留莫夫-格拉西缅科",
    labelEn: "67P",
    bodyType: "comet",
    color: 0x9ab1bf,
    radiusKm: 2.0,
    semiMajorAxisAu: 3.463,
    orbitalPeriodDays: 2_353.1,
    rotationHours: 12.4,
    axialTiltDeg: 0,
    inclinationDeg: 7.04
  },
  {
    key: "swiftTuttle",
    name: "斯威夫特-塔特尔",
    labelEn: "Swift-Tuttle",
    bodyType: "comet",
    color: 0x89a2bd,
    radiusKm: 13.0,
    semiMajorAxisAu: 26.092,
    orbitalPeriodDays: 48_784,
    rotationHours: 11.0,
    axialTiltDeg: 0,
    inclinationDeg: 113.45
  }
];

// Mean osculating orbital-shape/orientation parameters (simplified, epoch-independent for visualization).
const orbitalElementsByKey = {
  mercury: { eccentricity: 0.20563, argumentOfPeriapsisDeg: 29.12, longitudeAscendingNodeDeg: 48.331 },
  venus: { eccentricity: 0.00677, argumentOfPeriapsisDeg: 54.88, longitudeAscendingNodeDeg: 76.68 },
  earth: { eccentricity: 0.01671, argumentOfPeriapsisDeg: 114.21, longitudeAscendingNodeDeg: 0 },
  mars: { eccentricity: 0.0934, argumentOfPeriapsisDeg: 286.5, longitudeAscendingNodeDeg: 49.558 },
  jupiter: { eccentricity: 0.0489, argumentOfPeriapsisDeg: 273.87, longitudeAscendingNodeDeg: 100.464 },
  saturn: { eccentricity: 0.0565, argumentOfPeriapsisDeg: 339.39, longitudeAscendingNodeDeg: 113.665 },
  uranus: { eccentricity: 0.0463, argumentOfPeriapsisDeg: 96.99, longitudeAscendingNodeDeg: 74.006 },
  neptune: { eccentricity: 0.00946, argumentOfPeriapsisDeg: 273.19, longitudeAscendingNodeDeg: 131.784 },
  pluto: { eccentricity: 0.2488, argumentOfPeriapsisDeg: 113.76, longitudeAscendingNodeDeg: 110.299 },
  haumea: { eccentricity: 0.191, argumentOfPeriapsisDeg: 240.0, longitudeAscendingNodeDeg: 121.9 },
  makemake: { eccentricity: 0.159, argumentOfPeriapsisDeg: 295.0, longitudeAscendingNodeDeg: 79.6 },
  eris: { eccentricity: 0.44, argumentOfPeriapsisDeg: 151.0, longitudeAscendingNodeDeg: 35.95 },
  halley: { eccentricity: 0.967, argumentOfPeriapsisDeg: 111.33, longitudeAscendingNodeDeg: 58.42 },
  encke: { eccentricity: 0.849, argumentOfPeriapsisDeg: 186.5, longitudeAscendingNodeDeg: 334.57 },
  tempel1: { eccentricity: 0.517, argumentOfPeriapsisDeg: 178.9, longitudeAscendingNodeDeg: 68.93 },
  churyumov67p: { eccentricity: 0.641, argumentOfPeriapsisDeg: 12.78, longitudeAscendingNodeDeg: 50.18 },
  swiftTuttle: { eccentricity: 0.963, argumentOfPeriapsisDeg: 152.98, longitudeAscendingNodeDeg: 139.44 }
};

for (const body of celestialData) {
  const elements = orbitalElementsByKey[body.key] ?? null;
  body.eccentricity = THREE.MathUtils.clamp(elements?.eccentricity ?? 0, 0, 0.999);
  body.argumentOfPeriapsisDeg = elements?.argumentOfPeriapsisDeg ?? 0;
  body.longitudeAscendingNodeDeg = elements?.longitudeAscendingNodeDeg ?? 0;
}

const satelliteData = [
  { key: "moon", name: "月球", labelEn: "Moon", parentKey: "earth", color: 0xc9cdd6, radiusKm: 1_737.4, semiMajorAxisKm: 384_399, orbitalPeriodDays: 27.321661, rotationHours: 655.72, inclinationDeg: 5.145, orbitReference: "ecliptic", tidalLock: true, tidalLockPhaseOffsetDeg: 180, labelOrbitThresholdPx: 16 },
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
const focusPanelHideBtn = document.querySelector("#focusPanelHideBtn");
const focusPanelShowBtn = document.querySelector("#focusPanelShowBtn");
const labelLines = document.querySelector("#labelLines");
const labelItems = document.querySelector("#labelItems");
const OUTERMOST_SEMIMAJOR_AU = Math.max(...celestialData.map((body) => body.semiMajorAxisAu));

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x000000);

const camera = new THREE.PerspectiveCamera(54, window.innerWidth / window.innerHeight, 0.00001, 500);
const initialOutermostAu = OUTERMOST_SEMIMAJOR_AU;
camera.position.set(
  initialOutermostAu * OVERVIEW_CAMERA_OFFSET.x,
  initialOutermostAu * OVERVIEW_CAMERA_OFFSET.y,
  initialOutermostAu * OVERVIEW_CAMERA_OFFSET.z
);

const textureLoader = new THREE.TextureLoader();
const textureCache = new Map();
const ringTextureCache = new Map();
const TEXTURE_BASE = "./assets/textures";
const IS_COARSE_POINTER = window.matchMedia("(pointer: coarse)").matches;
const EARTH_SURFACE_TEXTURE = IS_COARSE_POINTER ? `${TEXTURE_BASE}/earth_2k.jpg` : `${TEXTURE_BASE}/earth.jpg`;
const EARTH_CLOUD_TEXTURE = IS_COARSE_POINTER ? `${TEXTURE_BASE}/earth_clouds_2k.jpg` : `${TEXTURE_BASE}/earth_clouds.jpg`;
const textureConfigByKey = {
  sun: { map: `${TEXTURE_BASE}/sun.jpg` },
  mercury: { map: `${TEXTURE_BASE}/mercury.jpg` },
  venus: { map: `${TEXTURE_BASE}/venus.jpg` },
  earth: {
    map: EARTH_SURFACE_TEXTURE,
    bumpMap: `${TEXTURE_BASE}/earth_bump.jpg`,
    specularMap: `${TEXTURE_BASE}/earth_spec.jpg`,
    cloudMap: EARTH_CLOUD_TEXTURE
  },
  mars: { map: `${TEXTURE_BASE}/mars.jpg`, bumpMap: `${TEXTURE_BASE}/mars_bump.jpg` },
  jupiter: { map: `${TEXTURE_BASE}/jupiter.jpg` },
  saturn: { map: `${TEXTURE_BASE}/saturn.jpg` },
  uranus: { map: `${TEXTURE_BASE}/uranus.jpg` },
  neptune: { map: `${TEXTURE_BASE}/neptune.jpg` },
  pluto: { map: `${TEXTURE_BASE}/pluto.jpg` },
  haumea: { map: `${TEXTURE_BASE}/pluto.jpg` },
  makemake: { map: `${TEXTURE_BASE}/pluto.jpg` },
  eris: { map: `${TEXTURE_BASE}/pluto.jpg` },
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

const BODY_INTRO_BY_KEY = {
  sun: "A yellow dwarf star at the center of the solar system. Its gravity binds planets, asteroids, comets, and dust into one system.",
  mercury:
    "The smallest and fastest planet, orbiting the Sun every 88 Earth days. It has extreme temperature swings and a heavily cratered surface.",
  venus:
    "A rocky world wrapped in a dense carbon-dioxide atmosphere. A strong greenhouse effect makes it the hottest planet in the solar system.",
  earth:
    "Our home world, with liquid oceans, active geology, and a protective atmosphere and magnetosphere that support life.",
  mars:
    "A cold desert planet with giant volcanoes, deep canyons, and evidence of ancient rivers and lakes. It remains a key target in the search for past life.",
  jupiter:
    "The largest planet, a gas giant with powerful storms, a strong magnetic field, and many moons, including several ocean-world candidates.",
  saturn:
    "A gas giant famous for its bright ring system made of ice and rock particles. It has a diverse moon system, including Titan and Enceladus.",
  uranus:
    "An ice giant that rotates on a highly tilted axis, effectively spinning on its side. Its atmosphere is rich in hydrogen, helium, and methane.",
  neptune:
    "A distant ice giant with fast winds and dynamic weather. It is the farthest major planet from the Sun in this model.",
  pluto:
    "A dwarf planet in the Kuiper Belt with a complex surface of nitrogen ice and water ice mountains, explored closely by New Horizons.",
  haumea:
    "A fast-spinning dwarf planet in the Kuiper Belt, known for its elongated shape and ring.",
  makemake:
    "A bright, icy dwarf planet in the Kuiper Belt, somewhat smaller than Pluto and Eris.",
  eris:
    "A massive dwarf planet in the outer solar system with a highly inclined and eccentric orbit.",
  halley:
    "A famous periodic comet visible from Earth roughly every 76 years, leaving a dust trail that contributes to meteor showers.",
  encke:
    "A short-period comet that returns frequently and travels on a compact, eccentric orbit.",
  tempel1:
    "A periodic comet visited by spacecraft missions, helping scientists study comet nuclei and surface evolution.",
  churyumov67p:
    "Comet 67P/Churyumov-Gerasimenko, explored in detail by ESA's Rosetta mission with NASA participation.",
  swiftTuttle:
    "A long-period comet and parent body of the Perseid meteor shower, with a steeply inclined orbit."
};

const BODY_TYPE_INTRO_FALLBACK = {
  planet: "A major planet orbiting the Sun in this true-scale model.",
  dwarfPlanet: "A dwarf planet represented with simplified physical rendering and real orbital scale.",
  comet: "A small icy body on an eccentric orbit, represented with a fading orbital trail.",
  satellite: "A natural satellite orbiting a parent body in this model."
};

const SOLAR_SYSTEM_OVERVIEW_INTRO =
  "The solar system formed about 4.6 billion years ago from a cloud of gas and dust. The Sun contains most of the system's mass, while planets, moons, dwarf planets, and comets orbit within a vast structure that includes the asteroid belt and the Kuiper Belt.";

const BELT_REGION_CONFIG_BY_KEY = {
  asteroidBelt: {
    key: "asteroidBelt",
    labelEn: "Main Asteroid Belt",
    objectType: "Minor-body Region",
    innerAu: MAIN_BELT_INNER_AU,
    outerAu: MAIN_BELT_OUTER_AU,
    labelText: "MAIN ASTEROID BELT",
    labelCenterAngleDeg: 212,
    labelStepAngleDeg: 8.56,
    labelSpacingMult: 1,
    labelCharPx: 21,
    labelRadiusOffsetAu: -0.02,
    labelHeightAu: 0.11,
    labelColor: "rgba(222, 230, 247, 0.95)",
    intro: "A torus-like region between Mars and Jupiter populated by rocky minor bodies. Most objects are too small to be seen individually at this scale, so this model renders it as a dynamic particle-and-haze band.",
    cameraOffsetMultiplier: { x: 2.3, y: 0.78, z: 1.85 }
  },
  kuiperBelt: {
    key: "kuiperBelt",
    labelEn: "Kuiper Belt",
    objectType: "Trans-Neptunian Region",
    innerAu: KUIPER_BELT_INNER_AU,
    outerAu: KUIPER_BELT_OUTER_AU,
    labelText: "KUIPER BELT",
    labelCenterAngleDeg: 212,
    labelStepAngleDeg: 2.2,
    labelCharPx: 35,
    labelHeightAu: 0.82,
    labelColor: "rgba(210, 221, 246, 0.94)",
    intro: "A broad outer reservoir of icy bodies beyond Neptune. It includes dwarf planets and many smaller objects, and acts as a source region for some short-period comets.",
    cameraOffsetMultiplier: { x: 1.82, y: 0.62, z: 1.48 }
  }
};

const planetaryRingConfigByKey = {
  jupiter: {
    innerScale: 1.42,
    outerScale: 3.2,
    color: 0xffffff,
    opacity: 0.58,
    minLight: 0.3,
    shadowStrength: 0.4,
    edgeSoftness: 0.06,
    segments: 768,
    textureProfile: "jupiter",
    brightnessBoost: 1.03,
    desaturate: 1
  },
  saturn: {
    // Main-ring bounds (C..A rings) relative to Saturn mean radius.
    innerScale: SATURN_MAIN_RING_INNER_RADIUS_KM / SATURN_MEAN_RADIUS_KM,
    outerScale: SATURN_MAIN_RING_OUTER_RADIUS_KM / SATURN_MEAN_RADIUS_KM,
    color: 0xffffff,
    opacity: 0.84,
    minLight: 0.14,
    shadowStrength: 0.55,
    edgeSoftness: 0.045,
    segments: 1024,
    colorMap: `${TEXTURE_BASE}/saturn_ring_color.jpg`,
    alphaMap: `${TEXTURE_BASE}/saturn_ring_alpha.gif`,
    brightnessBoost: 1.42,
    desaturate: 0.68,
    flipRadial: 1
  },
  uranus: {
    innerScale: 1.5,
    outerScale: 2.02,
    color: 0xffffff,
    opacity: 0.62,
    minLight: 0.28,
    shadowStrength: 0.44,
    edgeSoftness: 0.085,
    segments: 512,
    textureProfile: "uranus",
    brightnessBoost: 1.04,
    desaturate: 1
  },
  neptune: {
    innerScale: 1.66,
    outerScale: 2.58,
    color: 0xffffff,
    opacity: 0.52,
    minLight: 0.28,
    shadowStrength: 0.45,
    edgeSoftness: 0.08,
    segments: 576,
    textureProfile: "neptune",
    brightnessBoost: 1.03,
    desaturate: 1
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

function withRgbaAlpha(colorString, alpha) {
  if (typeof colorString !== "string") return colorString;
  const match = colorString.match(
    /rgba?\(\s*([0-9]{1,3}(?:\.[0-9]+)?)\s*,\s*([0-9]{1,3}(?:\.[0-9]+)?)\s*,\s*([0-9]{1,3}(?:\.[0-9]+)?)(?:\s*,\s*([0-9]*\.?[0-9]+))?\s*\)/i
  );
  if (!match) return colorString;
  const r = Number(match[1]);
  const g = Number(match[2]);
  const b = Number(match[3]);
  const a = THREE.MathUtils.clamp(Number.isFinite(alpha) ? alpha : Number(match[4] ?? 1), 0, 1);
  return `rgba(${Math.round(r)}, ${Math.round(g)}, ${Math.round(b)}, ${a.toFixed(2)})`;
}

const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, logarithmicDepthBuffer: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
const MAX_TEXTURE_ANISOTROPY = Math.max(1, Math.min(16, renderer.capabilities.getMaxAnisotropy()));
const DEVICE_MAX_TEXTURE_SIZE = renderer.capabilities.maxTextureSize || 4096;
const TARGET_TEXTURE_MAX_SIZE = Math.max(1024, Math.min(DEVICE_MAX_TEXTURE_SIZE, IS_COARSE_POINTER ? 2048 : DEVICE_MAX_TEXTURE_SIZE));

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = false;
controls.minDistance = 0.00001;
controls.maxDistance = 5_000;
controls.zoomSpeed = 1.2;
controls.panSpeed = 0.8;

// Keep nightside readable but clearly darker than daylight.
const ambient = new THREE.AmbientLight(0x7886b2, AMBIENT_LIGHT_INTENSITY);
scene.add(ambient);

const sunLight = new THREE.PointLight(0xffffff, MAIN_SUN_LIGHT_INTENSITY, 0, MAIN_SUN_LIGHT_DECAY);
scene.add(sunLight);

// Extra fill light keeps outer planets readable while preserving day/night contrast.
const deepSpaceFill = new THREE.HemisphereLight(0x8ea4cf, 0x06080d, DEEP_SPACE_FILL_INTENSITY);
scene.add(deepSpaceFill);

// Outer planets get a dedicated solar key light on a separate layer:
// brighter day side without lifting the night side via emissive hacks.
const outerSunLight = new THREE.PointLight(0xffffff, OUTER_SUN_LIGHT_INTENSITY, 0, OUTER_SUN_LIGHT_DECAY);
outerSunLight.layers.set(OUTER_PLANET_LIGHT_LAYER);
scene.add(outerSunLight);

const orbitLines = [];
const trailingOrbitLines = [];
const orbitVisualsByBodyKey = new Map();
const bodyMap = new Map();
const labelMap = new Map();
const tempLabelWorld = new THREE.Vector3();
const tempLabelScreen = new THREE.Vector3();
const tempOrbitCenter = new THREE.Vector3();
const tempParentWorld = new THREE.Vector3();
const tempParentScreen = new THREE.Vector3();
const tempSunWorld = new THREE.Vector3();
const tempRingCenter = new THREE.Vector3();
const lineResolutionBuffer = new THREE.Vector2();

let simulationDaysPerSecond = sliderToTimeScale(Number(timeScaleInput.value));
let isPaused = false;
let asteroidGeometry = null;
let asteroidPoints = null;
let asteroidMeta = null;
let asteroidBand = null;
let asteroidBandMaterial = null;
let sunHaloTexture = null;
let asteroidVisualOpacity = 0.18;
let asteroidVisualSize = 0.82;
let kuiperGeometry = null;
let kuiperPoints = null;
let kuiperMeta = null;
let kuiperBand = null;
let kuiperBandMaterial = null;
let kuiperVisualOpacity = KUIPER_OPACITY_FAR;
let kuiperVisualSize = KUIPER_SIZE_FAR_PX;
let hoveredBeltKey = null;
let pointerInsideCanvas = false;
let asteroidHoverBoost = 1;
let kuiperHoverBoost = 1;
const beltInteractiveMeshes = [];
const beltLabelSprites = [];
const beltLabelGroupsByKey = new Map();
const beltLabelVisibilityStateByKey = new Map();
const raycaster = new THREE.Raycaster();
const pointerNdc = new THREE.Vector2(2, 2);
const tempBeltLabelWorld = new THREE.Vector3();
const tempBeltCenterWorld = new THREE.Vector3();
const tempBeltCenterScreen = new THREE.Vector3();
const tempBeltGlyphScreen = new THREE.Vector3();
const tempSunForBeltLabels = new THREE.Vector3();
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
let hoveredLabelKey = null;
let hasPreviousFollowTarget = false;
let focusPanelRequestedVisible = false;
let focusPanelDismissedByUser = false;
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

const FULL_SYSTEM_VIEW_DISTANCE_AU = OUTERMOST_SEMIMAJOR_AU * 3;

function updatePointerNdcFromEvent(event) {
  const rect = renderer.domElement.getBoundingClientRect();
  if (rect.width <= 0 || rect.height <= 0) return;
  pointerNdc.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
  pointerNdc.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
  pointerInsideCanvas =
    event.clientX >= rect.left &&
    event.clientX <= rect.right &&
    event.clientY >= rect.top &&
    event.clientY <= rect.bottom;
}

function setHoveredBeltKey(nextKey) {
  hoveredBeltKey = nextKey;
}

function updateSceneHoverState() {
  if (!pointerInsideCanvas) {
    setHoveredBeltKey(null);
    renderer.domElement.style.cursor = "";
    return;
  }

  const interactives = beltInteractiveMeshes.filter(Boolean);
  if (!interactives.length && !beltLabelSprites.length) {
    setHoveredBeltKey(null);
    renderer.domElement.style.cursor = "";
    return;
  }

  raycaster.setFromCamera(pointerNdc, camera);
  const labelHit = beltLabelSprites.length ? raycaster.intersectObjects(beltLabelSprites, false)[0] : null;
  if (labelHit?.object?.userData?.beltKey) {
    setHoveredBeltKey(labelHit.object.userData.beltKey);
    renderer.domElement.style.cursor = "pointer";
    return;
  }

  const beltHit = interactives.length ? raycaster.intersectObjects(interactives, false)[0] : null;
  if (beltHit?.object?.userData?.beltKey) {
    setHoveredBeltKey(beltHit.object.userData.beltKey);
    renderer.domElement.style.cursor = "pointer";
    return;
  }

  setHoveredBeltKey(null);
  renderer.domElement.style.cursor = "";
}

function tryHandleSceneClick() {
  if (!hoveredBeltKey) return false;
  focusBeltRegion(hoveredBeltKey);
  return true;
}

renderer.domElement.addEventListener("pointerdown", (event) => {
  updatePointerNdcFromEvent(event);
  pointerIsDown = true;
  pointerMoved = false;
  pointerDownX = event.clientX;
  pointerDownY = event.clientY;
});

renderer.domElement.addEventListener("pointermove", (event) => {
  updatePointerNdcFromEvent(event);
  if (!pointerIsDown) return;
  const dx = event.clientX - pointerDownX;
  const dy = event.clientY - pointerDownY;
  if (dx * dx + dy * dy > 9) {
    pointerMoved = true;
  }
});

renderer.domElement.addEventListener("pointerup", (event) => {
  updatePointerNdcFromEvent(event);
  if (!pointerMoved) {
    tryHandleSceneClick();
  }
  pointerIsDown = false;
});

renderer.domElement.addEventListener("pointercancel", () => {
  pointerIsDown = false;
  pointerInsideCanvas = false;
  setHoveredBeltKey(null);
  renderer.domElement.style.cursor = "";
});

renderer.domElement.addEventListener("pointerleave", () => {
  pointerInsideCanvas = false;
  setHoveredBeltKey(null);
  renderer.domElement.style.cursor = "";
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
  const axialTiltNode = new THREE.Group();
  axialTiltNode.rotation.z = THREE.MathUtils.degToRad(body.axialTiltDeg);
  bodyRoot.add(axialTiltNode);
  const spinNode = new THREE.Group();
  axialTiltNode.add(spinNode);

  const trueMaterial = makeBodyMaterial(body);

  const sphereSegments = getSphereSegments(radiusAu);
  const trueMesh = new THREE.Mesh(new THREE.SphereGeometry(radiusAu, sphereSegments, sphereSegments), trueMaterial);
  trueMesh.frustumCulled = false;
  if (body.semiMajorAxisAu >= MAIN_BELT_OUTER_AU) {
    trueMesh.layers.enable(OUTER_PLANET_LIGHT_LAYER);
  }
  spinNode.add(trueMesh);

  let orbitPlane = null;
  let pivot = null;
  let orbitCarrier = null;
  let satelliteAnchor = bodyRoot;

  if (body.key === "sun") {
    scene.add(bodyRoot);
    sunLight.position.copy(bodyRoot.position);
  } else {
    orbitPlane = new THREE.Group();
    orbitPlane.rotation.order = "YXZ";
    orbitPlane.rotation.y = THREE.MathUtils.degToRad(body.longitudeAscendingNodeDeg ?? 0);
    orbitPlane.rotation.x = THREE.MathUtils.degToRad(body.inclinationDeg);
    scene.add(orbitPlane);

    pivot = new THREE.Object3D();
    pivot.rotation.y = THREE.MathUtils.degToRad(body.argumentOfPeriapsisDeg ?? 0);
    orbitPlane.add(pivot);

    orbitCarrier = new THREE.Group();
    pivot.add(orbitCarrier);
    orbitCarrier.add(bodyRoot);
    satelliteAnchor = orbitCarrier;

    const orbitKind = body.bodyType === "dwarfPlanet" || body.bodyType === "comet" ? "trailing" : "full";
    const orbitLine = makeOrbitLine(body.semiMajorAxisAu, body.color, false, orbitKind, body.eccentricity ?? 0);
    orbitLine.userData.bodyKey = body.key;
    // Keep orbit line and body motion in the exact same periapsis-rotated frame.
    pivot.add(orbitLine);
    const visuals = {
      primaryLine: orbitLine,
      trailLine: null,
      fullLineHighlight: null
    };
    if (orbitKind === "trailing") {
      orbitLine.userData.trailBodyKey = body.key;
      trailingOrbitLines.push(orbitLine);
      visuals.trailLine = orbitLine;
      const fullLineHighlight = makeOrbitLine(body.semiMajorAxisAu, body.color, false, "full", body.eccentricity ?? 0);
      fullLineHighlight.userData.bodyKey = body.key;
      fullLineHighlight.userData.orbitClass = "minor";
      const minorOrbitStyle = getOrbitStyleRange("minor");
      if (fullLineHighlight.material) {
        fullLineHighlight.material.opacity = minorOrbitStyle.opacityFar;
        if (typeof fullLineHighlight.material.linewidth === "number") {
          fullLineHighlight.material.linewidth = minorOrbitStyle.widthFar;
        }
      }
      fullLineHighlight.userData.highlightOnly = true;
      fullLineHighlight.userData.baseOpacity = fullLineHighlight.material?.opacity ?? minorOrbitStyle.opacityFar;
      fullLineHighlight.userData.baseLinewidth = fullLineHighlight.material?.linewidth ?? minorOrbitStyle.widthFar;
      fullLineHighlight.visible = false;
      pivot.add(fullLineHighlight);
      orbitLines.push(fullLineHighlight);
      visuals.fullLineHighlight = fullLineHighlight;
    }
    orbitLines.push(orbitLine);
    orbitVisualsByBodyKey.set(body.key, visuals);
  }

  const bodyRecord = {
    ...body,
    radiusAu,
    root: bodyRoot,
    axialTiltNode,
    spinNode,
    mesh: trueMesh,
    orbitPlane,
    pivot,
    orbitCarrier,
    satelliteAnchor,
    orbitAngle: Math.random() * Math.PI * 2,
    orbitSpeedRadPerDay: Number.isFinite(body.orbitalPeriodDays) ? (Math.PI * 2) / body.orbitalPeriodDays : 0,
    eccentricity: body.eccentricity ?? 0,
    spinAngle: Math.random() * Math.PI * 2,
    spinSpeedRadPerDay: Number.isFinite(body.rotationHours) ? ((Math.PI * 2) / body.rotationHours) * 24 : 0,
    cloudMesh: null,
    cloudSpinAngle: 0,
    cloudSpinSpeedRadPerDay: 0,
    atmosphereMesh: null,
    coronaMaterials: null,
    ringMaterials: null,
    keepAxisInInertialFrame: true
  };

  if (pivot && orbitCarrier) {
    setEllipticalOrbitPosition(orbitCarrier, bodyRecord.semiMajorAxisAu, bodyRecord.eccentricity, bodyRecord.orbitAngle);
  }

  if (hasPlanetaryRing(body.key)) {
    addPlanetaryRing(bodyRecord);
  }
  if (body.key === "sun") {
    addSolarCoronaLayer(bodyRecord);
  }
  if (textureConfigByKey[body.key]?.cloudMap) {
    addCloudLayer(bodyRecord, textureConfigByKey[body.key].cloudMap);
  }
  if (body.key === "earth") {
    addEarthAtmosphereLayer(bodyRecord);
  }

  addBodyLabel(bodyRecord);

  bodyMap.set(body.key, bodyRecord);
}

addSatellites();
addAsteroidBelt();
addKuiperBelt();
addBeltRegionLabels();
setupUI();
resizeLabelLayer();
fitWholeSystem(false);
renderFocusData(buildOverviewFocusRecord());

function computeTidalLockSpinAngle(body) {
  // Satellite root already rotates with orbit pivot; strict tidal lock is a fixed phase in that frame.
  return body.tidalLockPhaseOffsetRad ?? 0;
}

const clock = new THREE.Clock();
renderer.setAnimationLoop(() => {
  const deltaSeconds = clock.getDelta();
  const simulationDays = isPaused ? 0 : deltaSeconds * simulationDaysPerSecond;
  const sunBody = bodyMap.get("sun");
  if (sunBody) {
    sunBody.root.getWorldPosition(tempSunWorld);
    outerSunLight.position.copy(tempSunWorld);
  } else {
    tempSunWorld.set(0, 0, 0);
    outerSunLight.position.set(0, 0, 0);
  }

  for (const body of bodyMap.values()) {
    if (body.key !== "sun" && body.pivot) {
      body.orbitAngle += body.orbitSpeedRadPerDay * simulationDays;
      if (body.orbitCarrier && !body.isSatellite) {
        setEllipticalOrbitPosition(body.orbitCarrier, body.semiMajorAxisAu, body.eccentricity ?? 0, body.orbitAngle);
      } else if (body.orbitCarrier) {
        body.pivot.rotation.y = body.orbitAngle;
      }
    }
    if (body.isSatellite && body.tidalLock && body.pivot && body.spinNode) {
      // Exact synchronous rotation: the same hemisphere always faces the parent body.
      body.spinAngle = computeTidalLockSpinAngle(body);
      body.spinNode.rotation.y = body.spinAngle;
    } else {
      body.spinAngle += body.spinSpeedRadPerDay * simulationDays;
      if (body.spinNode) {
        body.spinNode.rotation.y = body.spinAngle;
      }
    }
    if (body.cloudMesh) {
      body.cloudSpinAngle += body.cloudSpinSpeedRadPerDay * simulationDays;
      body.cloudMesh.rotation.y = body.cloudSpinAngle;
    }
    if (body.coronaMaterials) {
      for (const mat of body.coronaMaterials) {
        if (mat?.uniforms?.uTime) {
          mat.uniforms.uTime.value += deltaSeconds;
        } else if (mat?.userData?.isSunHalo) {
          const phase = mat.userData.phase ?? 0;
          const base = mat.userData.baseOpacity ?? SUN_HALO_BASE_OPACITY;
          const amp = mat.userData.pulseAmplitude ?? SUN_HALO_PULSE_AMPLITUDE;
          mat.opacity = base * (1 + amp * Math.sin(clock.elapsedTime * 0.7 + phase));
        }
      }
    }
    if (body.ringMaterials?.length) {
      body.root.getWorldPosition(tempRingCenter);
      for (const ringMaterial of body.ringMaterials) {
        if (!ringMaterial?.uniforms) continue;
        if (ringMaterial.uniforms.uPlanetCenter) {
          ringMaterial.uniforms.uPlanetCenter.value.copy(tempRingCenter);
        }
        if (ringMaterial.uniforms.uSunPosition) {
          ringMaterial.uniforms.uSunPosition.value.copy(tempSunWorld);
        }
      }
    }
  }
  updateTrailingOrbitLines();

  updateAsteroids(simulationDays);
  updateKuiperBelt(simulationDays);
  controls.update();
  updateFollowCamera(deltaSeconds);
  updateOverviewTransition(deltaSeconds);
  updateSceneHoverState();
  updateBeltRegionLabelSprites();
  updateAsteroidAppearance();
  updateKuiperAppearance();
  updateOrbitLineAppearance();
  updateOrbitHoverHighlights();
  renderer.render(scene, camera);
  updateLabels();
});

window.addEventListener("resize", () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
  for (const orbit of orbitLines) {
    if (orbit.material?.resolution) {
      setLineMaterialResolution(orbit.material);
    }
  }
  resizeLabelLayer();
});

function setupUI() {
  setTimeScale(simulationDaysPerSecond);
  renderPauseButton();

  timeScaleInput.addEventListener("input", () => {
    setTimeScale(sliderToTimeScale(Number(timeScaleInput.value)));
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

  if (focusPanelHideBtn) {
    focusPanelHideBtn.addEventListener("pointerdown", (event) => {
      event.stopPropagation();
    });
    focusPanelHideBtn.addEventListener("click", () => {
      focusPanelDismissedByUser = true;
      applyFocusPanelVisibility();
    });
  }

  if (focusPanelShowBtn) {
    focusPanelShowBtn.addEventListener("pointerdown", (event) => {
      event.stopPropagation();
    });
    focusPanelShowBtn.addEventListener("click", () => {
      focusPanelDismissedByUser = false;
      applyFocusPanelVisibility();
    });
  }
}

function sliderToTimeScale(sliderValue) {
  const sliderMin = Number(timeScaleInput.min);
  const sliderMax = Number(timeScaleInput.max);
  const t = THREE.MathUtils.clamp((sliderValue - sliderMin) / Math.max(1e-6, sliderMax - sliderMin), 0, 1);
  return TIME_SCALE_MIN * Math.pow(TIME_SCALE_RATIO, t);
}

function timeScaleToSlider(timeScaleValue) {
  const sliderMin = Number(timeScaleInput.min);
  const sliderMax = Number(timeScaleInput.max);
  const safeScale = THREE.MathUtils.clamp(timeScaleValue, TIME_SCALE_MIN, TIME_SCALE_MAX);
  const t = Math.log(safeScale / TIME_SCALE_MIN) / Math.log(TIME_SCALE_RATIO);
  return sliderMin + t * (sliderMax - sliderMin);
}

function formatTimeScaleValue(value) {
  if (value >= 100) return String(Math.round(value));
  if (value >= 10) return value.toFixed(1);
  if (value >= 1) return value.toFixed(2);
  return value.toFixed(3);
}

function clampTimeScale(value) {
  const safe = Number.isFinite(value) ? value : simulationDaysPerSecond;
  return THREE.MathUtils.clamp(safe, TIME_SCALE_MIN, TIME_SCALE_MAX);
}

function setTimeScale(value) {
  const next = clampTimeScale(value);
  simulationDaysPerSecond = next;
  const sliderValue = Math.round(timeScaleToSlider(next));
  timeScaleInput.value = String(sliderValue);
  timeScaleNumber.value = formatTimeScaleValue(next);
  updateTimeScaleTrack();
}

function updateTimeScaleTrack() {
  const min = Number(timeScaleInput.min);
  const max = Number(timeScaleInput.max);
  const sliderValue = timeScaleToSlider(simulationDaysPerSecond);
  const pct = ((sliderValue - min) / Math.max(1e-6, max - min)) * 100;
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

function focusBeltRegion(key) {
  const config = BELT_REGION_CONFIG_BY_KEY[key];
  if (!config) return;

  followTargetKey = null;
  hasPreviousFollowTarget = false;
  focusDistanceBlend.active = false;
  smoothedFollowScale = 1;

  const targetTarget = new THREE.Vector3(0, 0, 0);
  const m = config.cameraOffsetMultiplier;
  const targetPosition = new THREE.Vector3(config.outerAu * m.x, config.outerAu * m.y, config.outerAu * m.z);

  overviewTransition.active = true;
  overviewTransition.elapsed = 0;
  overviewTransition.duration = OVERVIEW_TRANSITION_SECONDS * 1.08;
  overviewTransition.startPosition.copy(camera.position);
  overviewTransition.endPosition.copy(targetPosition);
  overviewTransition.startTarget.copy(controls.target);
  overviewTransition.endTarget.copy(targetTarget);

  renderFocusData(buildBeltFocusRecord(key));
}

function fitWholeSystem(animate = true) {
  const outermost = OUTERMOST_SEMIMAJOR_AU;
  const targetTarget = new THREE.Vector3(0, 0, 0);
  // Right-side oblique overview so Pluto's inclined orbit is easier to read.
  const targetPosition = new THREE.Vector3(
    outermost * OVERVIEW_CAMERA_OFFSET.x,
    outermost * OVERVIEW_CAMERA_OFFSET.y,
    outermost * OVERVIEW_CAMERA_OFFSET.z
  );

  followTargetKey = null;
  hasPreviousFollowTarget = false;
  focusDistanceBlend.active = false;
  smoothedFollowScale = 1;
  renderFocusData(buildOverviewFocusRecord());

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

function buildOverviewFocusRecord() {
  const planetCount = celestialData.filter((item) => !item.bodyType && item.key !== "sun").length;
  const dwarfCount = celestialData.filter((item) => item.bodyType === "dwarfPlanet").length;
  const cometCount = celestialData.filter((item) => item.bodyType === "comet").length;
  return {
    key: "solarSystem",
    labelEn: "Solar System",
    objectType: "Planetary System",
    facts: [
      ["Central Star", "Sun"],
      ["Major Planets", String(planetCount)],
      ["Dwarf Planets (Model)", String(dwarfCount)],
      ["Comets (Model)", String(cometCount)],
      ["Natural Satellites (Model)", String(satelliteData.length)],
      ["Main Belt", `${MAIN_BELT_INNER_AU.toFixed(2)}–${MAIN_BELT_OUTER_AU.toFixed(2)} AU`],
      ["Kuiper Belt", `${KUIPER_BELT_INNER_AU.toFixed(1)}–${KUIPER_BELT_OUTER_AU.toFixed(1)} AU`]
    ],
    introduction: SOLAR_SYSTEM_OVERVIEW_INTRO
  };
}

function buildBeltFocusRecord(regionKey) {
  const config = BELT_REGION_CONFIG_BY_KEY[regionKey];
  if (!config) return null;
  const sampleCount =
    regionKey === "asteroidBelt"
      ? asteroidMeta?.semiMajorAxes?.length ?? 0
      : kuiperMeta?.semiMajorAxes?.length ?? 0;
  const meanRadius = (config.innerAu + config.outerAu) * 0.5;
  return {
    key: config.key,
    labelEn: config.labelEn,
    objectType: config.objectType,
    facts: [
      ["Inner Edge", `${config.innerAu.toFixed(2)} AU`],
      ["Outer Edge", `${config.outerAu.toFixed(2)} AU`],
      ["Mean Radius", `${meanRadius.toFixed(2)} AU`],
      ["Modeled Particles", `${sampleCount.toLocaleString("en-US")}`],
      ["Dominant Composition", regionKey === "asteroidBelt" ? "Rocky / metallic" : "Ices and rock"],
      ["Dynamical Role", regionKey === "asteroidBelt" ? "Inner minor-body reservoir" : "Outer trans-Neptunian reservoir"]
    ],
    introduction: config.intro
  };
}

function getBodyIntroduction(body) {
  if (!body) return "";
  if (body.key === "solarSystem") return SOLAR_SYSTEM_OVERVIEW_INTRO;
  const explicit = BODY_INTRO_BY_KEY[body.key];
  if (explicit) return explicit;
  if (body.isSatellite) return BODY_TYPE_INTRO_FALLBACK.satellite;
  if (body.bodyType === "dwarfPlanet") return BODY_TYPE_INTRO_FALLBACK.dwarfPlanet;
  if (body.bodyType === "comet") return BODY_TYPE_INTRO_FALLBACK.comet;
  if (body.key === "sun") return BODY_INTRO_BY_KEY.sun;
  return BODY_TYPE_INTRO_FALLBACK.planet;
}

function renderFocusData(body) {
  if (!focusData || !body) return;

  if (body.key === "solarSystem" || body.key === "asteroidBelt" || body.key === "kuiperBelt") {
    const factHtml = (body.facts ?? [])
      .map(([label, value]) => {
        return `<div class="focus-item"><span class="focus-key">${escapeHtml(label)}</span><span class="focus-val">${escapeHtml(value)}</span></div>`;
      })
      .join("");
    focusData.innerHTML = `
      <div class="focus-title-row">
        <div class="focus-title">${escapeHtml(body.labelEn)}</div>
        <div class="focus-kind">${escapeHtml(body.objectType ?? "System")}</div>
      </div>
      <div class="focus-list">${factHtml}</div>
      <div class="focus-intro-wrap">
        <div class="focus-intro-title">Introduction</div>
        <p class="focus-intro-text">${escapeHtml(body.introduction ?? SOLAR_SYSTEM_OVERVIEW_INTRO)}</p>
      </div>
    `;
    setFocusPanelVisible(true);
    return;
  }

  const orbitKm = body.semiMajorAxisAu * AU_KM;
  const diameterKm = body.radiusKm * 2;
  const orbitYears = Number.isFinite(body.orbitalPeriodDays) ? body.orbitalPeriodDays / 365.25636 : 0;
  const rotationDays = Math.abs(body.rotationHours) / 24;
  const objectType = body.isSatellite
    ? "Natural Satellite"
    : body.key === "sun"
      ? "Star"
      : body.bodyType === "dwarfPlanet"
        ? "Dwarf Planet"
        : body.bodyType === "comet"
          ? "Comet"
          : "Planet";
  const facts = [
    ["Radius", `${formatNumber(body.radiusKm)} km`],
    ["Diameter", `${formatNumber(diameterKm)} km`],
    ["Eccentricity", `${formatNumber(body.eccentricity ?? 0)}`],
    ["Axial Tilt", `${formatNumber(body.axialTiltDeg ?? 0)}°`],
    ["Orbital Inclination", `${formatNumber(body.inclinationDeg ?? 0)}°`]
  ];

  if (body.isSatellite) {
    facts.push(["Parent", body.parentName]);
    facts.push(["Reference Frame", formatOrbitReference(body.orbitReference)]);
    facts.push([`Semi-major Axis`, `${body.semiMajorAxisAu.toFixed(6)} AU`]);
    facts.push([`Semi-major Axis`, `${formatNumber(orbitKm)} km`]);
    facts.push(["Orbital Period", `${formatNumber(Math.abs(body.orbitalPeriodDays))} days${body.orbitalPeriodDays < 0 ? " (retrograde)" : ""}`]);
  } else if (body.key !== "sun") {
    facts.push(["Semi-major Axis", `${body.semiMajorAxisAu.toFixed(6)} AU`]);
    facts.push(["Semi-major Axis", `${formatNumber(orbitKm)} km`]);
    facts.push(["Orbital Period", `${formatNumber(Math.abs(body.orbitalPeriodDays))} days (about ${orbitYears.toFixed(2)} years)`]);
  }

  facts.push(["Rotation Period", `${formatNumber(Math.abs(body.rotationHours))} hours (about ${rotationDays.toFixed(2)} days)${body.rotationHours < 0 ? " (retrograde)" : ""}`]);

  const factHtml = facts
    .map(([label, value]) => {
      return `<div class="focus-item"><span class="focus-key">${escapeHtml(label)}</span><span class="focus-val">${escapeHtml(value)}</span></div>`;
    })
    .join("");
  const introduction = getBodyIntroduction(body);
  focusData.innerHTML = `
    <div class="focus-title-row">
      <div class="focus-title">${escapeHtml(body.labelEn ?? body.name)}</div>
      <div class="focus-kind">${escapeHtml(objectType)}</div>
    </div>
    <div class="focus-list">${factHtml}</div>
    <div class="focus-intro-wrap">
      <div class="focus-intro-title">Introduction</div>
      <p class="focus-intro-text">${escapeHtml(introduction)}</p>
    </div>
  `;
  setFocusPanelVisible(Boolean(followTargetKey) || body.key === "solarSystem");
}

function applyFocusPanelVisibility() {
  if (!focusPanel) return;
  const showPanel = focusPanelRequestedVisible && !focusPanelDismissedByUser;
  focusPanel.classList.toggle("visible", showPanel);
  if (focusPanelHideBtn) {
    focusPanelHideBtn.classList.toggle("visible", showPanel);
  }
  if (focusPanelShowBtn) {
    focusPanelShowBtn.classList.toggle("visible", focusPanelRequestedVisible && focusPanelDismissedByUser);
  }
}

function setFocusPanelVisible(visible) {
  focusPanelRequestedVisible = Boolean(visible);
  if (!focusPanelRequestedVisible) {
    // When no focus panel is needed, reset manual hidden state for the next open.
    focusPanelDismissedByUser = false;
  }
  applyFocusPanelVisibility();
}

function formatNumber(v) {
  return Number(v).toLocaleString("en-US", { maximumFractionDigits: 3 });
}

function formatOrbitReference(reference) {
  return reference === "ecliptic" ? "Ecliptic Plane" : "Parent Equatorial Plane";
}

function escapeHtml(text) {
  return String(text)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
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

  // Earth uses Phong + specular map so ocean highlights don't turn land into a mirror.
  if (body.key === "earth") {
    const material = new THREE.MeshPhongMaterial({
      color: 0xffffff,
      map: map ?? null,
      specular: new THREE.Color(0x1b2738),
      shininess: 14
    });

    if (textureConfig?.bumpMap) {
      const bump = loadSurfaceTexture(textureConfig.bumpMap, { isColor: false });
      if (bump) {
        material.bumpMap = bump;
        material.bumpScale = 0.0000038;
      }
    }

    if (textureConfig?.specularMap) {
      const specular = loadSurfaceTexture(textureConfig.specularMap, { isColor: false });
      if (specular) {
        material.specularMap = specular;
      }
    }

    return material;
  }

  const material = new THREE.MeshStandardMaterial({
    color: map ? 0xffffff : body.color ?? 0xffffff,
    roughness: 0.9,
    metalness: 0.02,
    map: map ?? null
  });

  // Keep strict scale, but boost outer-planet day-side readability.
  if (!body.isSatellite && Number.isFinite(body.semiMajorAxisAu) && body.semiMajorAxisAu >= MAIN_BELT_OUTER_AU) {
    material.roughness = 0.7;
    material.metalness = 0.035;
    material.color.multiplyScalar(OUTER_PLANET_ALBEDO_BOOST);
  }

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

function getTextureDimensions(image) {
  if (!image) return null;
  const width = image.naturalWidth ?? image.videoWidth ?? image.width;
  const height = image.naturalHeight ?? image.videoHeight ?? image.height;
  if (!Number.isFinite(width) || !Number.isFinite(height) || width <= 0 || height <= 0) return null;
  return { width, height };
}

function downscaleTextureForDevice(texture) {
  const dims = getTextureDimensions(texture?.image);
  if (!dims) return;
  const longestEdge = Math.max(dims.width, dims.height);
  if (longestEdge <= TARGET_TEXTURE_MAX_SIZE) return;

  const scale = TARGET_TEXTURE_MAX_SIZE / longestEdge;
  const targetWidth = Math.max(1, Math.round(dims.width * scale));
  const targetHeight = Math.max(1, Math.round(dims.height * scale));
  const canvas = document.createElement("canvas");
  canvas.width = targetWidth;
  canvas.height = targetHeight;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(texture.image, 0, 0, targetWidth, targetHeight);
  texture.image = canvas;
  texture.needsUpdate = true;
}

function applySurfaceTextureSettings(texture, options = { isColor: true }) {
  texture.colorSpace = options.isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  texture.anisotropy = MAX_TEXTURE_ANISOTROPY;
  // Clamp wrapping keeps NPOT textures valid on WebGL1 mobile GPUs.
  texture.wrapS = THREE.ClampToEdgeWrapping;
  texture.wrapT = THREE.ClampToEdgeWrapping;
  texture.magFilter = THREE.LinearFilter;

  const dims = getTextureDimensions(texture?.image);
  const canUseMipmaps =
    Boolean(dims) && THREE.MathUtils.isPowerOfTwo(dims.width) && THREE.MathUtils.isPowerOfTwo(dims.height);
  texture.generateMipmaps = canUseMipmaps;
  texture.minFilter = canUseMipmaps ? THREE.LinearMipmapLinearFilter : THREE.LinearFilter;
}

function loadSurfaceTexture(path, options = { isColor: true }) {
  if (!path) return null;
  if (textureCache.has(path)) return textureCache.get(path);

  let texture = null;
  texture = textureLoader.load(
    path,
    () => {
      downscaleTextureForDevice(texture);
      applySurfaceTextureSettings(texture, options);
    },
    undefined,
    () => {
      textureCache.delete(path);
    }
  );
  applySurfaceTextureSettings(texture, options);
  textureCache.set(path, texture);
  return texture;
}

function getGeneratedRingTextures(profileKey) {
  if (ringTextureCache.has(profileKey)) return ringTextureCache.get(profileKey);

  const colorCanvas = document.createElement("canvas");
  colorCanvas.width = RING_TEXTURE_WIDTH;
  colorCanvas.height = RING_TEXTURE_HEIGHT;
  const alphaCanvas = document.createElement("canvas");
  alphaCanvas.width = RING_TEXTURE_WIDTH;
  alphaCanvas.height = RING_TEXTURE_HEIGHT;

  const colorCtx = colorCanvas.getContext("2d");
  const alphaCtx = alphaCanvas.getContext("2d");
  if (!colorCtx || !alphaCtx) {
    return { colorMap: null, alphaMap: null };
  }

  for (let x = 0; x < RING_TEXTURE_WIDTH; x += 1) {
    const t = x / Math.max(1, RING_TEXTURE_WIDTH - 1);
    const profile = evaluateRingTextureProfile(profileKey, t);
    const r = Math.round(THREE.MathUtils.clamp(profile.color.r, 0, 1) * 255);
    const g = Math.round(THREE.MathUtils.clamp(profile.color.g, 0, 1) * 255);
    const b = Math.round(THREE.MathUtils.clamp(profile.color.b, 0, 1) * 255);
    const a = Math.round(THREE.MathUtils.clamp(profile.alpha, 0, 1) * 255);
    colorCtx.fillStyle = `rgb(${r} ${g} ${b})`;
    alphaCtx.fillStyle = `rgb(${a} ${a} ${a})`;
    colorCtx.fillRect(x, 0, 1, RING_TEXTURE_HEIGHT);
    alphaCtx.fillRect(x, 0, 1, RING_TEXTURE_HEIGHT);
  }

  const colorMap = new THREE.CanvasTexture(colorCanvas);
  colorMap.colorSpace = THREE.SRGBColorSpace;
  colorMap.anisotropy = MAX_TEXTURE_ANISOTROPY;
  colorMap.minFilter = THREE.LinearFilter;
  colorMap.magFilter = THREE.LinearFilter;
  colorMap.wrapS = THREE.ClampToEdgeWrapping;
  colorMap.wrapT = THREE.ClampToEdgeWrapping;

  const alphaMap = new THREE.CanvasTexture(alphaCanvas);
  alphaMap.colorSpace = THREE.NoColorSpace;
  alphaMap.anisotropy = MAX_TEXTURE_ANISOTROPY;
  alphaMap.minFilter = THREE.LinearFilter;
  alphaMap.magFilter = THREE.LinearFilter;
  alphaMap.wrapS = THREE.ClampToEdgeWrapping;
  alphaMap.wrapT = THREE.ClampToEdgeWrapping;

  const textures = { colorMap, alphaMap };
  ringTextureCache.set(profileKey, textures);
  return textures;
}

function evaluateRingTextureProfile(profileKey, tRaw) {
  const t = THREE.MathUtils.clamp(tRaw, 0, 1);
  const noise = 0.5 + 0.5 * Math.sin(t * 97.0 + Math.sin(t * 21.0) * 1.9);

  if (profileKey === "jupiter") {
    const base = 0.58 + 0.08 * Math.sin(t * 18.0) + 0.06 * (noise - 0.5);
    const alphaCore = 0.06 + 0.62 * Math.exp(-Math.pow((t - 0.52) / 0.22, 2));
    const alpha = alphaCore * (0.78 + 0.22 * noise);
    return {
      color: { r: base * 0.96, g: base * 0.94, b: base * 0.89 },
      alpha
    };
  }

  if (profileKey === "saturn") {
    // Approximate neutral Saturn ring albedo bands:
    // C ring (inner, dim) -> B ring (bright) -> Cassini division (dark) -> A ring (moderate).
    const cRing = smoothBand(t, 0.09, 0.36, 0.28);
    const bRing = smoothBand(t, 0.35, 0.63, 0.9);
    const cassini = smoothBand(t, 0.63, 0.71, 0.78);
    const aRing = smoothBand(t, 0.71, 0.96, 0.56);
    const alpha = THREE.MathUtils.clamp(cRing + bRing + aRing - 0.95 * cassini, 0.03, 0.94) * (0.94 + 0.06 * noise);
    const base = 0.9 + 0.06 * (noise - 0.5);
    return {
      // NASA/Cassini natural-color look: mostly white ice with only a subtle warm cast.
      color: { r: base * 0.99, g: base * 0.988, b: base * 0.975 },
      alpha
    };
  }

  if (profileKey === "uranus") {
    const base = 0.66 + 0.06 * Math.sin(t * 24.0 + 0.8) + 0.04 * (noise - 0.5);
    const alphaCore = 0.08 + 0.74 * Math.exp(-Math.pow((t - 0.55) / 0.18, 2));
    const alpha = alphaCore * (0.82 + 0.18 * noise);
    return {
      color: { r: base * 0.88, g: base * 0.96, b: base },
      alpha
    };
  }

  if (profileKey === "neptune") {
    const base = 0.55 + 0.07 * Math.sin(t * 20.0 - 0.35) + 0.05 * (noise - 0.5);
    const alphaCore = 0.08 + 0.68 * Math.exp(-Math.pow((t - 0.52) / 0.21, 2));
    const alpha = alphaCore * (0.8 + 0.2 * noise);
    return {
      color: { r: base * 0.82, g: base * 0.9, b: base },
      alpha
    };
  }

  const base = 0.72 + 0.06 * (noise - 0.5);
  return {
    color: { r: base, g: base, b: base },
    alpha: 0.6
  };
}

function smoothBand(t, start, end, amplitude) {
  const width = Math.max(1e-6, end - start);
  const edge = width * 0.22;
  const rise = smoothstep01((t - start) / Math.max(1e-6, edge));
  const fall = 1 - smoothstep01((t - (end - edge)) / Math.max(1e-6, edge));
  return amplitude * Math.max(0, rise * fall);
}

function smoothstep01(x) {
  const clamped = THREE.MathUtils.clamp(x, 0, 1);
  return clamped * clamped * (3 - 2 * clamped);
}

function addCloudLayer(bodyRecord, cloudMapPath) {
  if (!cloudMapPath) return;
  const cloudAlpha = loadSurfaceTexture(cloudMapPath, { isColor: false });
  if (!cloudAlpha) return;
  const cloudGeometry = new THREE.SphereGeometry(
    bodyRecord.radiusAu * EARTH_CLOUD_LAYER_SCALE,
    getSphereSegments(bodyRecord.radiusAu),
    getSphereSegments(bodyRecord.radiusAu)
  );
  const isEarth = bodyRecord.key === "earth";
  const cloudMaterial = new THREE.MeshPhongMaterial({
    color: isEarth ? 0xf4f9ff : 0xffffff,
    alphaMap: cloudAlpha,
    transparent: true,
    opacity: isEarth ? EARTH_CLOUD_OPACITY : 0.5,
    alphaTest: isEarth ? EARTH_CLOUD_ALPHA_TEST : 0.12,
    depthWrite: false,
    shininess: 8
  });
  const cloudMesh = new THREE.Mesh(cloudGeometry, cloudMaterial);
  cloudMesh.renderOrder = 3;
  bodyRecord.spinNode.add(cloudMesh);
  bodyRecord.cloudMesh = cloudMesh;
  bodyRecord.cloudSpinAngle = Math.random() * Math.PI * 2;
  // Slightly faster than surface rotation to avoid a static appearance.
  bodyRecord.cloudSpinSpeedRadPerDay = bodyRecord.spinSpeedRadPerDay * 1.08;
}

function addSolarCoronaLayer(bodyRecord) {
  // Keep only a subtle radial sprite close to the surface; no layered corona shell.
  const haloTexture = getSunHaloTexture();
  const haloMaterial = new THREE.SpriteMaterial({
    map: haloTexture,
    color: 0xffc27a,
    transparent: true,
    opacity: SUN_HALO_BASE_OPACITY,
    depthWrite: false,
    depthTest: false,
    blending: THREE.AdditiveBlending
  });
  haloMaterial.userData = {
    isSunHalo: true,
    phase: Math.random() * Math.PI * 2,
    baseOpacity: SUN_HALO_BASE_OPACITY,
    pulseAmplitude: SUN_HALO_PULSE_AMPLITUDE
  };
  const haloSprite = new THREE.Sprite(haloMaterial);
  const haloSize = bodyRecord.radiusAu * SUN_HALO_SPRITE_SCALE * 2;
  haloSprite.scale.set(haloSize, haloSize, 1);
  haloSprite.renderOrder = 4;
  bodyRecord.spinNode.add(haloSprite);

  bodyRecord.coronaMaterials = [haloMaterial];
}

function getSunHaloTexture() {
  if (sunHaloTexture) return sunHaloTexture;
  const size = 512;
  const canvas2d = document.createElement("canvas");
  canvas2d.width = size;
  canvas2d.height = size;
  const ctx = canvas2d.getContext("2d");
  if (!ctx) return null;

  const center = size * 0.5;
  const gradient = ctx.createRadialGradient(center, center, size * 0.05, center, center, size * 0.5);
  // Subtle surface-adjacent falloff: slight tint on disk and gentle edge fade.
  gradient.addColorStop(0, "rgba(255, 226, 170, 0.06)");
  gradient.addColorStop(0.45, "rgba(255, 196, 118, 0.09)");
  gradient.addColorStop(0.7, "rgba(255, 170, 92, 0.12)");
  gradient.addColorStop(0.9, "rgba(255, 146, 76, 0.06)");
  gradient.addColorStop(1, "rgba(255, 128, 64, 0.0)");

  ctx.clearRect(0, 0, size, size);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, size, size);

  sunHaloTexture = new THREE.CanvasTexture(canvas2d);
  sunHaloTexture.colorSpace = THREE.SRGBColorSpace;
  sunHaloTexture.minFilter = THREE.LinearFilter;
  sunHaloTexture.magFilter = THREE.LinearFilter;
  sunHaloTexture.wrapS = THREE.ClampToEdgeWrapping;
  sunHaloTexture.wrapT = THREE.ClampToEdgeWrapping;
  return sunHaloTexture;
}

function addEarthAtmosphereLayer(bodyRecord) {
  const atmosphereGroup = new THREE.Group();
  const segments = getSphereSegments(bodyRecord.radiusAu);
  for (let i = 0; i < EARTH_ATMOSPHERE_LAYER_COUNT; i += 1) {
    const t = EARTH_ATMOSPHERE_LAYER_COUNT <= 1 ? 0 : i / (EARTH_ATMOSPHERE_LAYER_COUNT - 1);
    // Near the surface -> denser. Outward -> thinner and dimmer.
    const scale = THREE.MathUtils.lerp(EARTH_ATMOSPHERE_INNER_SCALE, EARTH_ATMOSPHERE_OUTER_SCALE, t);
    const nearSurfaceWeight = 1 - t;
    const layerOpacity = EARTH_ATMOSPHERE_BASE_OPACITY * (0.34 + 0.66 * nearSurfaceWeight * nearSurfaceWeight);
    const fresnelPower = THREE.MathUtils.lerp(2.2, 4.2, t);
    const atmosphereGeometry = new THREE.SphereGeometry(bodyRecord.radiusAu * scale, segments, segments);
    const atmosphereMaterial = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      depthTest: true,
      blending: THREE.NormalBlending,
      side: THREE.FrontSide,
      uniforms: {
        uColor: { value: new THREE.Color(0x80b8ff) },
        uOpacity: { value: layerOpacity },
        uFresnelPower: { value: fresnelPower }
      },
      vertexShader: `
        varying vec3 vWorldPos;
        varying vec3 vWorldNormal;
        void main() {
          vec4 worldPos = modelMatrix * vec4(position, 1.0);
          vWorldPos = worldPos.xyz;
          vWorldNormal = normalize(mat3(modelMatrix) * normal);
          gl_Position = projectionMatrix * viewMatrix * worldPos;
        }
      `,
      fragmentShader: `
        uniform vec3 uColor;
        uniform float uOpacity;
        uniform float uFresnelPower;
        varying vec3 vWorldPos;
        varying vec3 vWorldNormal;
        void main() {
          vec3 normalDir = normalize(vWorldNormal);
          vec3 viewDir = normalize(cameraPosition - vWorldPos);
          float ndotv = max(dot(normalDir, viewDir), 0.0);
          float limb = pow(1.0 - ndotv, uFresnelPower);
          // Keep a very subtle on-disk tint while emphasizing limb glow.
          float disk = pow(1.0 - ndotv, 0.45) * 0.22;
          float alpha = (limb + disk) * uOpacity;
          if (alpha < 0.002) discard;
          gl_FragColor = vec4(uColor, clamp(alpha, 0.0, 1.0));
        }
      `
    });
    const layerMesh = new THREE.Mesh(atmosphereGeometry, atmosphereMaterial);
    layerMesh.renderOrder = 4;
    atmosphereGroup.add(layerMesh);
  }
  bodyRecord.axialTiltNode.add(atmosphereGroup);
  bodyRecord.atmosphereMesh = atmosphereGroup;
}

function hasPlanetaryRing(key) {
  return Boolean(planetaryRingConfigByKey[key]);
}

function addPlanetaryRing(bodyRecord) {
  const ringConfig = planetaryRingConfigByKey[bodyRecord.key];
  if (!ringConfig) return;

  const inner = bodyRecord.radiusAu * ringConfig.innerScale;
  const outer = bodyRecord.radiusAu * ringConfig.outerScale;
  const ringGeometry = makeRingGeometry(inner, outer, ringConfig.segments ?? 512);
  const ringMaterial = makePlanetaryRingMaterial(bodyRecord, ringConfig, inner, outer);
  const ringMesh = new THREE.Mesh(ringGeometry, ringMaterial);
  ringMesh.frustumCulled = false;
  ringMesh.renderOrder = 2;
  (bodyRecord.axialTiltNode ?? bodyRecord.root).add(ringMesh);

  bodyRecord.ringMaterials = bodyRecord.ringMaterials ?? [];
  bodyRecord.ringMaterials.push(ringMaterial);
}

function makeRingGeometry(inner, outer, segments = 512) {
  const ringGeometry = new THREE.RingGeometry(inner, outer, segments, 1);
  ringGeometry.rotateX(-Math.PI / 2);
  const ringPos = ringGeometry.attributes.position;
  const ringUv = ringGeometry.attributes.uv;
  const ringTemp = new THREE.Vector3();
  for (let i = 0; i < ringPos.count; i += 1) {
    ringTemp.fromBufferAttribute(ringPos, i);
    const t = (ringTemp.length() - inner) / Math.max(1e-8, outer - inner);
    ringUv.setXY(i, THREE.MathUtils.clamp(t, 0, 1), 1);
  }
  ringUv.needsUpdate = true;
  return ringGeometry;
}

function makePlanetaryRingMaterial(bodyRecord, ringConfig, innerRadius, outerRadius) {
  let colorMap = ringConfig.colorMap ? loadSurfaceTexture(ringConfig.colorMap, { isColor: true }) : null;
  let alphaMap = ringConfig.alphaMap ? loadSurfaceTexture(ringConfig.alphaMap, { isColor: false }) : null;
  if ((!colorMap || !alphaMap) && ringConfig.textureProfile) {
    const generated = getGeneratedRingTextures(ringConfig.textureProfile);
    colorMap = colorMap ?? generated.colorMap;
    alphaMap = alphaMap ?? generated.alphaMap;
  }
  if (alphaMap) {
    alphaMap.wrapS = THREE.ClampToEdgeWrapping;
    alphaMap.wrapT = THREE.ClampToEdgeWrapping;
  }

  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: true,
    depthTest: true,
    side: THREE.DoubleSide,
    alphaTest: 0.02,
    uniforms: {
      uSunPosition: { value: tempSunWorld.clone() },
      uPlanetCenter: { value: new THREE.Vector3() },
      uPlanetRadius: { value: bodyRecord.radiusAu },
      uInnerRadius: { value: innerRadius },
      uOuterRadius: { value: outerRadius },
      uEdgeSoftness: { value: ringConfig.edgeSoftness ?? 0.06 },
      uMinLight: { value: ringConfig.minLight ?? 0.2 },
      uShadowStrength: { value: ringConfig.shadowStrength ?? 0.45 },
      uBrightnessBoost: { value: ringConfig.brightnessBoost ?? 1.0 },
      uDesaturate: { value: ringConfig.desaturate ?? 0.0 },
      uFlipRadial: { value: ringConfig.flipRadial ?? 0.0 },
      uColor: { value: new THREE.Color(ringConfig.color ?? 0xffffff) },
      uOpacity: { value: ringConfig.opacity ?? 0.6 },
      uUseColorMap: { value: colorMap ? 1 : 0 },
      uUseAlphaMap: { value: alphaMap ? 1 : 0 },
      uColorMap: { value: colorMap },
      uAlphaMap: { value: alphaMap }
    },
    vertexShader: `
      #include <common>
      #include <logdepthbuf_pars_vertex>
      varying vec3 vWorldPos;
      varying vec3 vWorldNormal;
      varying vec3 vLocalPos;
      void main() {
        vec4 worldPos = modelMatrix * vec4(position, 1.0);
        vWorldPos = worldPos.xyz;
        vWorldNormal = normalize(mat3(modelMatrix) * normal);
        vLocalPos = position.xyz;
        gl_Position = projectionMatrix * viewMatrix * worldPos;
        #include <logdepthbuf_vertex>
      }
    `,
    fragmentShader: `
      #include <common>
      #include <logdepthbuf_pars_fragment>
      uniform vec3 uSunPosition;
      uniform vec3 uPlanetCenter;
      uniform float uPlanetRadius;
      uniform float uInnerRadius;
      uniform float uOuterRadius;
      uniform float uEdgeSoftness;
      uniform float uMinLight;
      uniform float uShadowStrength;
      uniform float uBrightnessBoost;
      uniform float uDesaturate;
      uniform float uFlipRadial;
      uniform vec3 uColor;
      uniform float uOpacity;
      uniform float uUseColorMap;
      uniform float uUseAlphaMap;
      uniform sampler2D uColorMap;
      uniform sampler2D uAlphaMap;
      varying vec3 vWorldPos;
      varying vec3 vWorldNormal;
      varying vec3 vLocalPos;

      void main() {
        #include <logdepthbuf_fragment>
        float radialT = (length(vLocalPos.xz) - uInnerRadius) / max(1e-6, uOuterRadius - uInnerRadius);
        radialT = clamp(radialT, 0.0, 1.0);
        float mappedT = mix(radialT, 1.0 - radialT, step(0.5, uFlipRadial));
        // Color map and alpha map must share the exact same radial UV direction.
        vec2 radialUv = vec2(mappedT, 0.5);
        float innerFade = smoothstep(0.0, uEdgeSoftness, radialT);
        float outerFade = 1.0 - smoothstep(1.0 - uEdgeSoftness, 1.0, radialT);
        float edgeMask = innerFade * outerFade;

        float baseAlpha = edgeMask * uOpacity;
        if (uUseAlphaMap > 0.5) {
          baseAlpha *= texture2D(uAlphaMap, radialUv).r;
        }
        if (baseAlpha < 0.02) discard;

        vec3 baseColor = uColor;
        if (uUseColorMap > 0.5) {
          baseColor *= texture2D(uColorMap, radialUv).rgb;
        }
        float luma = dot(baseColor, vec3(0.2126, 0.7152, 0.0722));
        baseColor = mix(baseColor, vec3(luma), clamp(uDesaturate, 0.0, 1.0));

        vec3 toSun = uSunPosition - vWorldPos;
        float sunDist = length(toSun);
        vec3 lightDir = toSun / max(sunDist, 1e-6);
        float ndotl = abs(dot(normalize(vWorldNormal), lightDir));
        float lit = uMinLight + (1.0 - uMinLight) * pow(ndotl, 0.84);

        vec3 toCenter = uPlanetCenter - vWorldPos;
        float proj = dot(toCenter, lightDir);
        float shadowFactor = 1.0;
        if (proj > 0.0 && proj < sunDist) {
          vec3 closest = toCenter - lightDir * proj;
          float dist2 = dot(closest, closest);
          float softRadius = uPlanetRadius * 1.32;
          float umbra = 1.0 - smoothstep(uPlanetRadius * uPlanetRadius, softRadius * softRadius, dist2);
          shadowFactor = 1.0 - umbra * uShadowStrength;
        }

        float brightness = max(uMinLight * 0.82, lit * shadowFactor) * uBrightnessBoost;
        brightness = clamp(brightness, 0.0, 1.45);
        gl_FragColor = vec4(baseColor * brightness, clamp(baseAlpha, 0.0, 1.0));
      }
    `
  });
}

function addSatellites() {
  for (const moon of satelliteData) {
    const parent = bodyMap.get(moon.parentKey);
    if (!parent) continue;
    const orbitReference = moon.orbitReference ?? "equatorial";

    const radiusAu = moon.radiusKm / AU_KM;
    const semiMajorAxisAu = moon.semiMajorAxisKm / AU_KM;
    const moonRoot = new THREE.Group();
    const axialTiltNode = new THREE.Group();
    axialTiltNode.rotation.z = THREE.MathUtils.degToRad(moon.axialTiltDeg ?? 0);
    moonRoot.add(axialTiltNode);
    const spinNode = new THREE.Group();
    axialTiltNode.add(spinNode);

    const moonMaterial = makeBodyMaterial({ ...moon, isSatellite: true });
    const segments = getSphereSegments(radiusAu);
    const moonMesh = new THREE.Mesh(new THREE.SphereGeometry(radiusAu, segments, segments), moonMaterial);
    moonMesh.frustumCulled = false;
    spinNode.add(moonMesh);

    const orbitPlane = new THREE.Group();
    orbitPlane.rotation.x = THREE.MathUtils.degToRad(moon.inclinationDeg ?? 0);
    const parentAnchor =
      orbitReference === "ecliptic" ? parent.root ?? parent.satelliteAnchor : parent.axialTiltNode ?? parent.root;
    parentAnchor.add(orbitPlane);

    const pivot = new THREE.Object3D();
    orbitPlane.add(pivot);
    const orbitCarrier = new THREE.Group();
    orbitCarrier.position.x = semiMajorAxisAu;
    pivot.add(orbitCarrier);
    orbitCarrier.add(moonRoot);

    const orbitLine = makeOrbitLine(semiMajorAxisAu, moon.color ?? parent.color, true);
    orbitLine.userData.bodyKey = moon.key;
    orbitPlane.add(orbitLine);
    orbitLines.push(orbitLine);
    orbitVisualsByBodyKey.set(moon.key, {
      primaryLine: orbitLine,
      trailLine: null,
      fullLineHighlight: null
    });

    const moonRecord = {
      ...moon,
      isSatellite: true,
      parentName: parent.labelEn ?? parent.name,
      semiMajorAxisAu,
      radiusAu,
      root: moonRoot,
      axialTiltNode,
      spinNode,
      mesh: moonMesh,
      orbitPlane,
      pivot,
      orbitCarrier,
      satelliteAnchor: orbitCarrier,
      orbitReference,
      orbitAngle: Math.random() * Math.PI * 2,
      orbitSpeedRadPerDay: Number.isFinite(moon.orbitalPeriodDays) ? (Math.PI * 2) / moon.orbitalPeriodDays : 0,
      spinAngle: moon.tidalLock ? 0 : Math.random() * Math.PI * 2,
      spinSpeedRadPerDay: Number.isFinite(moon.rotationHours) ? ((Math.PI * 2) / moon.rotationHours) * 24 : 0,
      tidalLock: moon.tidalLock === true,
      tidalLockPhaseOffsetRad: THREE.MathUtils.degToRad(moon.tidalLockPhaseOffsetDeg ?? 0),
      keepAxisInInertialFrame: false
    };

    pivot.rotation.y = moonRecord.orbitAngle;
    if (moonRecord.tidalLock) {
      moonRecord.spinAngle = computeTidalLockSpinAngle(moonRecord);
      moonRecord.spinNode.rotation.y = moonRecord.spinAngle;
    }
    addBodyLabel(moonRecord);
    bodyMap.set(moonRecord.key, moonRecord);
  }
}

function addBodyLabel(bodyRecord) {
  const isMinorBody = !bodyRecord.isSatellite && (bodyRecord.bodyType === "dwarfPlanet" || bodyRecord.bodyType === "comet");
  const label = document.createElement("div");
  label.className = "planet-label";
  if (bodyRecord.isSatellite) {
    label.classList.add("satellite");
  } else if (isMinorBody) {
    label.classList.add("minor");
  }
  label.textContent = bodyRecord.labelEn;
  label.dataset.bodyKey = bodyRecord.key;
  const theme = labelThemeByKey[bodyRecord.key] ?? buildLabelThemeFromColor(bodyRecord.color);
  const isPlanetLabel = !bodyRecord.isSatellite && !isMinorBody;
  label.style.setProperty("--label-bg", isPlanetLabel ? withRgbaAlpha(theme.bg, PLANET_LABEL_BG_ALPHA) : theme.bg);
  label.addEventListener("pointerenter", () => {
    hoveredLabelKey = bodyRecord.key;
  });
  label.addEventListener("pointerleave", () => {
    if (hoveredLabelKey === bodyRecord.key) {
      hoveredLabelKey = null;
    }
  });
  label.addEventListener("click", (event) => {
    event.preventDefault();
    event.stopPropagation();
    focusBody(bodyRecord.key);
  });
  labelItems.append(label);

  const line = document.createElementNS("http://www.w3.org/2000/svg", bodyRecord.isSatellite ? "polyline" : "line");
  line.setAttribute(
    "class",
    `planet-label-line${bodyRecord.isSatellite ? " satellite-label-line" : ""}${isMinorBody ? " minor-label-line" : ""}`
  );
  if (bodyRecord.isSatellite) {
    line.setAttribute("fill", "none");
  }
  line.style.stroke = theme.line;
  line.dataset.bodyKey = bodyRecord.key;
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
  const systemProjectedPx = (OUTERMOST_SEMIMAJOR_AU / Math.max(sunDistance, 1e-7)) * focalLengthPx;
  const sunOnlyMode = systemProjectedPx <= LABEL_SUN_ONLY_SYSTEM_RADIUS_PX;
  const includeInnerPlanets = beltProjectedPx >= Math.min(width, height) * BELT_EDGE_ACTIVATE_RATIO;

  if (sunOnlyMode) {
    for (const entry of labelMap.values()) {
      entry.label.style.display = "none";
      entry.line.setAttribute("visibility", "hidden");
    }
    const sunEntry = labelMap.get("sun");
    if (sunEntry) {
      tempLabelScreen.copy(tempOrbitCenter).project(camera);
      const sunOnScreen =
        tempLabelScreen.z > -1 &&
        tempLabelScreen.z < 1 &&
        tempLabelScreen.x > -1.15 &&
        tempLabelScreen.x < 1.15 &&
        tempLabelScreen.y > -1.15 &&
        tempLabelScreen.y < 1.15;
      if (sunOnScreen) {
        const sx = (tempLabelScreen.x * 0.5 + 0.5) * width;
        const sy = (-tempLabelScreen.y * 0.5 + 0.5) * height;
        const fontSize = THREE.MathUtils.clamp(LABEL_BASE_FONT_SIZE_PX + 1.1, LABEL_BASE_FONT_SIZE_PX, LABEL_MAX_FONT_SIZE_PX);
        const measured = measureLabel(sunEntry.label, fontSize, false);
        const margin = 4;
        const x = THREE.MathUtils.clamp(sx + 14, margin, width - measured.width - margin);
        const y = THREE.MathUtils.clamp(sy - measured.height - 14, margin, height - measured.height - margin);
        sunEntry.label.classList.remove("near");
        sunEntry.label.style.display = "block";
        sunEntry.label.style.visibility = "";
        sunEntry.label.style.fontSize = `${fontSize.toFixed(2)}px`;
        sunEntry.label.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
        sunEntry.line.setAttribute("visibility", "visible");
        sunEntry.line.setAttribute("x1", sx.toFixed(1));
        sunEntry.line.setAttribute("y1", sy.toFixed(1));
        sunEntry.line.setAttribute("x2", x.toFixed(1));
        sunEntry.line.setAttribute("y2", (y + measured.height * 0.5).toFixed(1));
      } else {
        const fontSize = THREE.MathUtils.clamp(LABEL_BASE_FONT_SIZE_PX + 1.1, LABEL_BASE_FONT_SIZE_PX, LABEL_MAX_FONT_SIZE_PX);
        const measured = measureLabel(sunEntry.label, fontSize, false);
        sunEntry.label.classList.remove("near");
        sunEntry.label.style.display = "block";
        sunEntry.label.style.visibility = "";
        sunEntry.label.style.fontSize = `${fontSize.toFixed(2)}px`;
        sunEntry.label.style.transform = `translate(14px, 14px)`;
        sunEntry.line.setAttribute("visibility", "hidden");
      }
    }
    if (hoveredLabelKey && hoveredLabelKey !== "sun") {
      hoveredLabelKey = null;
    }
    return;
  }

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
    const heliocentricDistanceAu = tempLabelWorld.distanceTo(tempOrbitCenter);
    const isSatellite = Boolean(entry.body.isSatellite);
    const isMinorBody = !isSatellite && (entry.body.bodyType === "dwarfPlanet" || entry.body.bodyType === "comet");
    const isInnerMinorBody = isMinorBody && entry.body.semiMajorAxisAu < MAIN_BELT_OUTER_AU;
    const isCometInInnerRegion = entry.body.bodyType === "comet" && heliocentricDistanceAu < MAIN_BELT_OUTER_AU;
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

    if (!includeInnerPlanets && (isInnerPlanet || isInnerMinorBody || isCometInInnerRegion)) {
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
      isMinorBody,
      nearMode: !isSatellite && !isMinorBody && projectedRadiusPx >= LABEL_NEAR_RADIUS_PX,
      priority,
      parentIsFollowTarget
    });
  }

  candidates.sort((a, b) => b.priority - a.priority);
  const placedRects = [];

  for (const candidate of candidates) {
    const { entry, sx, sy, bodyDistance, projectedRadiusPx, nearMode, parentIsFollowTarget, isMinorBody } = candidate;
    const isSatellite = Boolean(entry.body.isSatellite);
    let fontSize = nearMode
      ? THREE.MathUtils.clamp(LABEL_BASE_FONT_SIZE_PX + Math.log10(projectedRadiusPx + 1) * 2.4, LABEL_BASE_FONT_SIZE_PX, LABEL_MAX_FONT_SIZE_PX + 0.6)
      : THREE.MathUtils.clamp(LABEL_BASE_FONT_SIZE_PX + Math.log10(bodyDistance + 1) * 1.1, LABEL_BASE_FONT_SIZE_PX, LABEL_MAX_FONT_SIZE_PX - 0.2);
    if (!isSatellite && !isMinorBody) {
      fontSize = Math.min(fontSize + 1.0, LABEL_MAX_FONT_SIZE_PX + 1.1);
    }
    const measured = measureLabel(entry.label, fontSize, nearMode);

    if (nearMode) {
      const x = sx - measured.width * 0.5;
      const y = sy - measured.height * 0.5 - THREE.MathUtils.clamp(projectedRadiusPx * 0.62, 12, 56);
      const rect = { left: x, right: x + measured.width, top: y, bottom: y + measured.height, isSatellite };
      if (!canPlaceRect(rect, placedRects, width, height, 3, parentIsFollowTarget && isSatellite)) {
        if (entry.body.key === "sun") {
          const margin = 4;
          const safeX = THREE.MathUtils.clamp(sx - measured.width * 0.5, margin, width - measured.width - margin);
          const safeY = THREE.MathUtils.clamp(sy - measured.height * 0.5, margin, height - measured.height - margin);
          entry.label.classList.add("near");
          entry.label.style.display = "block";
          entry.label.style.visibility = "";
          entry.label.style.fontSize = `${fontSize.toFixed(2)}px`;
          entry.label.style.transform = `translate(${(safeX + measured.width * 0.5).toFixed(1)}px, ${(safeY + measured.height * 0.5).toFixed(1)}px) translate(-50%, -50%)`;
          entry.line.setAttribute("visibility", "hidden");
          continue;
        }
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
      } else if (isMinorBody) {
        const textGap = 4;
        x = nx >= 0 ? anchorX + textGap : anchorX - measured.width - textGap;
        y = anchorY - measured.height * 0.52;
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
        const lineTargetX = isMinorBody ? (nx >= 0 ? x - 1.0 : x + measured.width + 1.0) : nx >= 0 ? x : x + measured.width;
        const lineTargetY = isMinorBody ? y + measured.height * 0.54 : y + measured.height * 0.5;
        entry.line.setAttribute("x1", sx.toFixed(1));
        entry.line.setAttribute("y1", sy.toFixed(1));
        entry.line.setAttribute("x2", lineTargetX.toFixed(1));
        entry.line.setAttribute("y2", lineTargetY.toFixed(1));
      }
      placed = true;
      break;
    }

    if (!placed) {
      if (entry.body.key === "sun") {
        const margin = 4;
        const fallbackX = THREE.MathUtils.clamp(sx + 14, margin, width - measured.width - margin);
        const fallbackY = THREE.MathUtils.clamp(sy - measured.height - 14, margin, height - measured.height - margin);
        const rect = { left: fallbackX, right: fallbackX + measured.width, top: fallbackY, bottom: fallbackY + measured.height, isSatellite: false };
        placedRects.push(rect);
        entry.label.classList.remove("near");
        entry.label.style.display = "block";
        entry.label.style.visibility = "";
        entry.label.style.fontSize = `${fontSize.toFixed(2)}px`;
        entry.label.style.transform = `translate(${fallbackX.toFixed(1)}px, ${fallbackY.toFixed(1)}px)`;
        entry.line.setAttribute("visibility", "visible");
        entry.line.setAttribute("x1", sx.toFixed(1));
        entry.line.setAttribute("y1", sy.toFixed(1));
        entry.line.setAttribute("x2", fallbackX.toFixed(1));
        entry.line.setAttribute("y2", (fallbackY + measured.height * 0.5).toFixed(1));
        continue;
      }
      entry.label.style.display = "none";
      entry.line.setAttribute("visibility", "hidden");
    }
  }

  if (hoveredLabelKey) {
    const hoveredEntry = labelMap.get(hoveredLabelKey);
    if (!hoveredEntry || hoveredEntry.label.style.display === "none") {
      hoveredLabelKey = null;
    }

  }
}

function updateOrbitLineAppearance() {
  const viewportHeight = window.innerHeight;
  const focalLengthPx = viewportHeight / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov * 0.5)));
  const sun = bodyMap.get("sun");
  if (!sun) return;
  sun.root.getWorldPosition(tempSunWorld);
  const sunDistance = camera.position.distanceTo(tempSunWorld);
  const beltProjectedPx = (MAIN_BELT_OUTER_AU / Math.max(sunDistance, 1e-7)) * focalLengthPx;
  const includeInnerRegion = beltProjectedPx >= Math.min(window.innerWidth, viewportHeight) * BELT_EDGE_ACTIVATE_RATIO;

  for (const orbit of orbitLines) {
    const bodyKey = orbit.userData?.bodyKey ?? null;
    const orbitBody = bodyKey ? bodyMap.get(bodyKey) : null;
    const isInnerMinor =
      Boolean(orbitBody) &&
      !orbitBody.isSatellite &&
      (orbitBody.bodyType === "dwarfPlanet" || orbitBody.bodyType === "comet") &&
      orbitBody.semiMajorAxisAu < MAIN_BELT_OUTER_AU;
    const forceVisible = followTargetKey === bodyKey || hoveredLabelKey === bodyKey;
    orbit.visible = !(isInnerMinor && !includeInnerRegion && !forceVisible);
    if (!orbit.visible) {
      continue;
    }
    const radius = orbit.userData.radiusAu;
    if (!radius || !orbit.material) continue;
    if (orbit.material.resolution) {
      setLineMaterialResolution(orbit.material);
    }
    const center = orbit.parent ? orbit.parent.getWorldPosition(tempOrbitCenter) : tempOrbitCenter.set(0, 0, 0);
    const centerDistance = camera.position.distanceTo(center);
    const projectedRadiusPx = (radius / Math.max(centerDistance, 1e-7)) * focalLengthPx;
    const t = THREE.MathUtils.clamp((projectedRadiusPx - 24) / 460, 0, 1);
    const orbitClass = orbit.userData?.orbitClass ?? (orbit.userData?.isSatelliteOrbit ? "satellite" : "planet");
    const orbitKind = orbit.userData?.orbitKind ?? "full";
    const style = getOrbitStyleRange(orbitClass, orbitKind);
    // Far view -> stronger visibility and thickness to fight aliasing.
    const baseOpacity = THREE.MathUtils.lerp(style.opacityFar, style.opacityNear, t);
    orbit.material.opacity = baseOpacity;
    orbit.userData.baseOpacity = baseOpacity;
    if (typeof orbit.material.linewidth === "number") {
      const baseWidth = THREE.MathUtils.lerp(style.widthFar, style.widthNear, t);
      orbit.material.linewidth = baseWidth;
      orbit.userData.baseLinewidth = baseWidth;
    }
  }
}

function setLineMaterialResolution(material) {
  if (!material?.resolution) return;
  renderer.getDrawingBufferSize(lineResolutionBuffer);
  material.resolution.set(lineResolutionBuffer.x, lineResolutionBuffer.y);
}

function updateOrbitHoverHighlights() {
  for (const visuals of orbitVisualsByBodyKey.values()) {
    if (visuals.fullLineHighlight) {
      visuals.fullLineHighlight.visible = false;
      if (visuals.fullLineHighlight.material) {
        visuals.fullLineHighlight.material.opacity = visuals.fullLineHighlight.userData.baseOpacity ?? 0.6;
        if (typeof visuals.fullLineHighlight.material.linewidth === "number") {
          visuals.fullLineHighlight.material.linewidth = visuals.fullLineHighlight.userData.baseLinewidth ?? ORBIT_WIDTH_FAR_PX;
        }
      }
    }
    if (visuals.trailLine) {
      visuals.trailLine.visible = true;
    }
  }

  // Focus keeps complete orbit visible for trailing bodies.
  // Hide the trail for the focused object so full+trail do not visually split at high zoom.
  if (followTargetKey) {
    const focusedVisuals = orbitVisualsByBodyKey.get(followTargetKey);
    if (focusedVisuals?.fullLineHighlight) {
      focusedVisuals.fullLineHighlight.visible = true;
    }
    if (focusedVisuals?.trailLine) {
      focusedVisuals.trailLine.visible = false;
    }
  }

  if (!hoveredLabelKey) return;
  const hoveredVisuals = orbitVisualsByBodyKey.get(hoveredLabelKey);
  if (!hoveredVisuals) return;

  const boostOrbitLine = (orbit, extraOpacity = 0) => {
    if (!orbit?.material || orbit.visible === false) return;
    const baseOpacity = Number.isFinite(orbit.userData?.baseOpacity) ? orbit.userData.baseOpacity : orbit.material.opacity;
    orbit.material.opacity = Math.min(1, baseOpacity * ORBIT_HIGHLIGHT_OPACITY_MULT + extraOpacity);
    if (typeof orbit.material.linewidth === "number") {
      const baseWidth = Number.isFinite(orbit.userData?.baseLinewidth) ? orbit.userData.baseLinewidth : orbit.material.linewidth;
      orbit.material.linewidth = baseWidth + ORBIT_HIGHLIGHT_LINEWIDTH_ADD;
    }
  };

  if (hoveredVisuals.fullLineHighlight) {
    // For minor bodies, hover should show one complete highlighted orbit (not trail + full mix).
    hoveredVisuals.fullLineHighlight.visible = true;
    boostOrbitLine(hoveredVisuals.fullLineHighlight, ORBIT_HIGHLIGHT_TRAIL_OPACITY_ADD);
    if (hoveredVisuals.trailLine) {
      hoveredVisuals.trailLine.visible = false;
    }
    return;
  }

  boostOrbitLine(hoveredVisuals.primaryLine);
  if (hoveredVisuals.trailLine) {
    boostOrbitLine(hoveredVisuals.trailLine, ORBIT_HIGHLIGHT_TRAIL_OPACITY_ADD);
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

function getOrbitStyleRange(orbitClass, orbitKind = "full") {
  if (orbitClass === "satellite") {
    return {
      opacityNear: SATELLITE_ORBIT_OPACITY_NEAR,
      opacityFar: SATELLITE_ORBIT_OPACITY_FAR,
      widthNear: SATELLITE_ORBIT_WIDTH_NEAR_PX,
      widthFar: SATELLITE_ORBIT_WIDTH_FAR_PX
    };
  }
  if (orbitClass === "minor") {
    if (orbitKind === "trailing") {
      return {
        opacityNear: MINOR_TRAIL_OPACITY_NEAR,
        opacityFar: MINOR_TRAIL_OPACITY_FAR,
        widthNear: MINOR_TRAIL_WIDTH_NEAR_PX,
        widthFar: MINOR_TRAIL_WIDTH_FAR_PX
      };
    }
    return {
      opacityNear: MINOR_ORBIT_OPACITY_NEAR,
      opacityFar: MINOR_ORBIT_OPACITY_FAR,
      widthNear: MINOR_ORBIT_WIDTH_NEAR_PX,
      widthFar: MINOR_ORBIT_WIDTH_FAR_PX
    };
  }
  return {
    opacityNear: ORBIT_OPACITY_NEAR,
    opacityFar: ORBIT_OPACITY_FAR,
    widthNear: ORBIT_WIDTH_NEAR_PX,
    widthFar: ORBIT_WIDTH_FAR_PX
  };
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
  focusBody(key) {
    focusBody(key);
  },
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
    const world = new THREE.Vector3();
    body.root.getWorldPosition(world);
    const heliocentricDistanceAu = world.length();
    return {
      radiusAu: body.radiusAu,
      semiMajorAxisAu: body.semiMajorAxisAu ?? null,
      eccentricity: body.eccentricity ?? 0,
      heliocentricDistanceAu,
      focusDistance: computeFocusDistance(body),
      followOffsetLength: followOffset.length(),
      followBaseDistance,
      smoothedFollowScale
    };
  },
  getOrbitConsistency(key) {
    const body = bodyMap.get(key);
    if (!body || body.key === "sun" || body.isSatellite || !body.orbitCarrier) return null;
    const a = body.semiMajorAxisAu;
    const e = THREE.MathUtils.clamp(body.eccentricity ?? 0, 0, 0.999);
    const b = a * Math.sqrt(Math.max(1e-10, 1 - e * e));
    const x = body.orbitCarrier.position.x;
    const z = body.orbitCarrier.position.z;
    const value = ((x + a * e) * (x + a * e)) / Math.max(1e-10, a * a) + (z * z) / Math.max(1e-10, b * b);
    return {
      a,
      e,
      x,
      z,
      ellipseValue: value,
      errorAbs: Math.abs(value - 1)
    };
  },
  getTrailingOrbitSample(key) {
    const line = trailingOrbitLines.find((item) => item.userData?.trailBodyKey === key);
    const positions = line?.userData?.positions;
    if (!line || !(positions instanceof Float32Array) || positions.length < 6) return null;
    const headLocal = new THREE.Vector3(positions[0], positions[1], positions[2]);
    const tailOffset = positions.length - 3;
    const tailLocal = new THREE.Vector3(positions[tailOffset], positions[tailOffset + 1], positions[tailOffset + 2]);
    const headWorld = headLocal.clone().applyMatrix4(line.matrixWorld);
    const tailWorld = tailLocal.clone().applyMatrix4(line.matrixWorld);
    return {
      count: positions.length / 3,
      headWorld: { x: headWorld.x, y: headWorld.y, z: headWorld.z },
      tailWorld: { x: tailWorld.x, y: tailWorld.y, z: tailWorld.z }
    };
  },
  getOrbitVisualState(key) {
    const visuals = orbitVisualsByBodyKey.get(key);
    if (!visuals) return null;
    const primary = visuals.primaryLine;
    const full = visuals.fullLineHighlight;
    return {
      hasTrailing: Boolean(visuals.trailLine),
      primaryVisible: primary?.visible !== false,
      primaryOpacity: primary?.material?.opacity ?? null,
      primaryLinewidth: typeof primary?.material?.linewidth === "number" ? primary.material.linewidth : null,
      fullVisible: full ? full.visible : null,
      fullOpacity: full?.material?.opacity ?? null,
      fullLinewidth: typeof full?.material?.linewidth === "number" ? full.material.linewidth : null
    };
  },
  getTidalLockError(key) {
    const body = bodyMap.get(key);
    if (!body?.isSatellite || !body.parentKey || !body.mesh) return null;
    const parent = bodyMap.get(body.parentKey);
    if (!parent) return null;
    const pBody = new THREE.Vector3();
    const pParent = new THREE.Vector3();
    body.root.getWorldPosition(pBody);
    parent.root.getWorldPosition(pParent);
    const toParent = pParent.sub(pBody).normalize();
    const q = new THREE.Quaternion();
    body.mesh.getWorldQuaternion(q);
    const faceDir = new THREE.Vector3(1, 0, 0).applyQuaternion(q).normalize();
    const dot = THREE.MathUtils.clamp(faceDir.dot(toParent), -1, 1);
    const errorDeg = THREE.MathUtils.radToDeg(Math.acos(dot));
    return { dot, errorDeg, tidalLock: body.tidalLock === true };
  },
  getBodyAxisWorld(key) {
    const body = bodyMap.get(key);
    if (!body) return null;
    const q = new THREE.Quaternion();
    const axis = new THREE.Vector3(0, 1, 0);
    (body.axialTiltNode ?? body.root).getWorldQuaternion(q);
    axis.applyQuaternion(q).normalize();
    return { x: axis.x, y: axis.y, z: axis.z };
  },
  getBodyMaterialDebug(key) {
    const body = bodyMap.get(key);
    if (!body?.mesh?.material) return null;
    const material = body.mesh.material;
    const map = material.map ?? null;
    const mapDims = getTextureDimensions(map?.image);
    const cloudMaterial = body.cloudMesh?.material ?? null;
    return {
      type: material.type,
      mapWidth: mapDims?.width ?? null,
      mapHeight: mapDims?.height ?? null,
      mapWrapS: map?.wrapS ?? null,
      mapWrapT: map?.wrapT ?? null,
      hasSpecularMap: Boolean(material.specularMap),
      hasRoughnessMap: Boolean(material.roughnessMap),
      hasAtmosphere: Boolean(body.atmosphereMesh),
      hasCorona: Boolean(body.coronaMaterials?.length),
      cloudOpacity: cloudMaterial?.opacity ?? null,
      cloudAlphaTest: cloudMaterial?.alphaTest ?? null,
      cloudHasMap: Boolean(cloudMaterial?.map),
      cloudHasAlphaMap: Boolean(cloudMaterial?.alphaMap)
    };
  },
  getRingDebug(key) {
    const body = bodyMap.get(key);
    const material = body?.ringMaterials?.[0];
    if (!material?.uniforms) {
      return { hasRing: false };
    }
    return {
      hasRing: true,
      hasColorMap: Boolean(material.uniforms.uColorMap?.value),
      hasAlphaMap: Boolean(material.uniforms.uAlphaMap?.value),
      opacity: material.uniforms.uOpacity?.value ?? null,
      minLight: material.uniforms.uMinLight?.value ?? null,
      shadowStrength: material.uniforms.uShadowStrength?.value ?? null,
      desaturate: material.uniforms.uDesaturate?.value ?? null,
      flipRadial: material.uniforms.uFlipRadial?.value ?? null
    };
  },
  focusBody(key) {
    focusBody(key);
  },
  fitOverview() {
    fitWholeSystem();
  },
  focusBelt(key) {
    focusBeltRegion(key);
  },
  getBeltLabelTuning() {
    return {
      ASTEROID_LABEL_HIDE_URANUS_RADIUS_PX,
      KUIPER_LABEL_HIDE_MIN_PROJECTED_RADIUS_PX,
      BELT_LABEL_MIN_READABLE_PX,
      BELT_LABEL_OVERLAP_MARGIN,
      BELT_LABEL_BASELINE_OFFSET_RAD
    };
  },
  getBeltLabelVisibilityDebug() {
    const out = {};
    for (const [key, group] of beltLabelGroupsByKey.entries()) {
      const state = beltLabelVisibilityStateByKey.get(key) ?? null;
      out[key] = {
        visible: group.visible,
        childCount: group.children.length,
        ...(state ?? {})
      };
    }
    return out;
  }
};

function computeFocusDistance(body) {
  const halfFovRad = THREE.MathUtils.degToRad(camera.fov * 0.5);
  // Use FOV to derive a distance that keeps apparent planet size consistent across focus targets.
  const fillAngle = halfFovRad * DEFAULT_FOCUS_FILL_RATIO;
  const distanceFromFov = body.radiusAu / Math.tan(fillAngle);
  if (!body.isSatellite) {
    const moonOrbitHint = primarySatelliteOrbitByParent.get(body.key);
    if (moonOrbitHint) {
      // Keep a bit of satellite context, but cap it so Earth/Jupiter/Saturn do not get pushed too far back.
      const cappedContextDistance = Math.min(moonOrbitHint * 0.95, distanceFromFov * FOCUS_SATELLITE_CONTEXT_MAX_FACTOR);
      return THREE.MathUtils.clamp(Math.max(distanceFromFov, cappedContextDistance), 0.00008, 120);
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
  if (radiusAu >= 0.002) return 256;
  if (radiusAu >= 0.0002) return 208;
  return 168;
}

function populateTrailingOrbitArrays(positions, colors, segments, semiMajorAxisAu, eccentricity, startMeanAnomaly, baseColor) {
  for (let i = 0; i <= segments; i += 1) {
    const t = i / Math.max(1, segments);
    const meanAnomaly = startMeanAnomaly - Math.PI * ORBIT_TRAIL_ARC_FRACTION * 2 * t;
    const p = evaluateEllipticalOrbit(semiMajorAxisAu, eccentricity, meanAnomaly);
    const idx = i * 3;
    positions[idx] = p.x;
    positions[idx + 1] = 0;
    positions[idx + 2] = p.z;
    const fade = Math.pow(1 - t, ORBIT_TRAIL_FADE_EXPONENT);
    colors[idx] = baseColor.r * fade;
    colors[idx + 1] = baseColor.g * fade;
    colors[idx + 2] = baseColor.b * fade;
  }
}

function makeOrbitLine(radius, color, isSatellite = false, orbitKind = "full", eccentricity = 0) {
  const segments = getOrbitSegments(radius, isSatellite, orbitKind);
  const positions = [];
  const orbitColor = new THREE.Color(color).multiplyScalar(ORBIT_TRAIL_COLOR_SCALE);
  const orbitClass = isSatellite ? "satellite" : orbitKind === "trailing" ? "minor" : "planet";
  const orbitStyle = getOrbitStyleRange(orbitClass, orbitKind);

  if (orbitKind === "trailing" && !isSatellite) {
    const positionsTrail = new Float32Array((segments + 1) * 3);
    const colorsTrail = new Float32Array((segments + 1) * 3);
    populateTrailingOrbitArrays(positionsTrail, colorsTrail, segments, radius, eccentricity, 0, orbitColor);

    const geometry = new LineGeometry();
    geometry.setPositions(positionsTrail);
    geometry.setColors(colorsTrail);
    const material = new LineMaterial({
      vertexColors: true,
      transparent: true,
      opacity: orbitStyle.opacityFar,
      depthWrite: false,
      depthTest: true,
      linewidth: orbitStyle.widthFar,
      worldUnits: false
    });
    setLineMaterialResolution(material);

    const orbit = new Line2(geometry, material);
    orbit.frustumCulled = false;
    orbit.renderOrder = 1;
    orbit.userData.radiusAu = radius;
    orbit.userData.isSatelliteOrbit = false;
    orbit.userData.orbitClass = orbitClass;
    orbit.userData.orbitKind = "trailing";
    orbit.userData.baseColor = orbitColor.clone();
    orbit.userData.trailSegments = segments;
    orbit.userData.eccentricity = eccentricity;
    orbit.userData.positions = positionsTrail;
    orbit.userData.colors = colorsTrail;
    return orbit;
  }

  for (let i = 0; i < segments; i += 1) {
    const meanAnomaly = (i / segments) * Math.PI * 2;
    const p = evaluateEllipticalOrbit(radius, eccentricity, meanAnomaly);
    positions.push(p.x, 0, p.z);
  }
  if (isSatellite) {
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
    const material = new THREE.LineBasicMaterial({
      color: orbitColor.getHex(),
      transparent: true,
      opacity: orbitStyle.opacityFar,
      linewidth: orbitStyle.widthFar,
      depthWrite: false,
      depthTest: true
    });
    const orbit = new THREE.LineLoop(geometry, material);
    orbit.frustumCulled = false;
    orbit.renderOrder = 0;
    orbit.userData.radiusAu = radius;
    orbit.userData.isSatelliteOrbit = true;
    orbit.userData.orbitClass = orbitClass;
    orbit.userData.orbitKind = "satellite";
    return orbit;
  }

  const geometry = new LineGeometry();
  geometry.setPositions([...positions, positions[0], positions[1], positions[2]]);
  const material = new LineMaterial({
    color: orbitColor.getHex(),
    transparent: true,
    opacity: orbitStyle.opacityFar,
    depthWrite: false,
    depthTest: false,
    linewidth: orbitStyle.widthFar,
    worldUnits: false,
  });
  setLineMaterialResolution(material);
  const orbit = new Line2(geometry, material);
  orbit.frustumCulled = false;
  orbit.renderOrder = 1;
  orbit.userData.radiusAu = radius;
  orbit.userData.isSatelliteOrbit = false;
  orbit.userData.orbitClass = orbitClass;
  orbit.userData.orbitKind = "full";
  return orbit;
}

function getOrbitSegments(radius, isSatellite = false, orbitKind = "full") {
  // Keep chord error tiny so distant bodies (e.g., Pluto) stay visually on the track.
  const maxSagittaAu = isSatellite ? 0.000012 : 0.0000045;
  const safeRadius = Math.max(1e-6, radius);
  const approxTheta = Math.sqrt((8 * maxSagittaAu) / safeRadius);
  const segmentsByError = Math.ceil((Math.PI * 2) / Math.max(approxTheta, 1e-4));
  if (orbitKind === "trailing" && !isSatellite) {
    return THREE.MathUtils.clamp(Math.floor(segmentsByError * ORBIT_TRAIL_ARC_FRACTION), 360, 4_096);
  }
  return isSatellite
    ? THREE.MathUtils.clamp(segmentsByError, 240, 2_048)
    : THREE.MathUtils.clamp(segmentsByError, 480, 4_096);
}

function normalizeAngleRad(angle) {
  const twoPi = Math.PI * 2;
  let out = angle % twoPi;
  if (out > Math.PI) out -= twoPi;
  if (out < -Math.PI) out += twoPi;
  return out;
}

function solveEccentricAnomaly(meanAnomaly, eccentricity) {
  const e = THREE.MathUtils.clamp(eccentricity ?? 0, 0, 0.999);
  const M = normalizeAngleRad(meanAnomaly);
  if (e < 1e-7) return M;
  let E = e < 0.8 ? M : (M >= 0 ? Math.PI : -Math.PI);
  for (let i = 0; i < 7; i += 1) {
    const f = E - e * Math.sin(E) - M;
    const fp = 1 - e * Math.cos(E);
    E -= f / Math.max(1e-8, fp);
  }
  return E;
}

function evaluateEllipticalOrbit(semiMajorAxisAu, eccentricity, meanAnomaly) {
  const a = semiMajorAxisAu;
  const e = THREE.MathUtils.clamp(eccentricity ?? 0, 0, 0.999);
  const E = solveEccentricAnomaly(meanAnomaly, e);
  const b = a * Math.sqrt(Math.max(1e-10, 1 - e * e));
  return {
    x: a * (Math.cos(E) - e),
    z: b * Math.sin(E)
  };
}

function setEllipticalOrbitPosition(orbitCarrier, semiMajorAxisAu, eccentricity, meanAnomaly) {
  const p = evaluateEllipticalOrbit(semiMajorAxisAu, eccentricity, meanAnomaly);
  orbitCarrier.position.set(p.x, 0, p.z);
}

function updateTrailingOrbitLines() {
  for (const orbitLine of trailingOrbitLines) {
    const key = orbitLine.userData?.trailBodyKey;
    const body = bodyMap.get(key);
    if (!body) continue;

    const segments = orbitLine.userData?.trailSegments ?? 720;
    const baseColor = orbitLine.userData?.baseColor ?? new THREE.Color(0x8aa0c0);
    const positions = orbitLine.userData?.positions;
    const colors = orbitLine.userData?.colors;
    if (!(positions instanceof Float32Array) || !(colors instanceof Float32Array)) continue;

    populateTrailingOrbitArrays(
      positions,
      colors,
      segments,
      body.semiMajorAxisAu,
      body.eccentricity ?? 0,
      body.orbitAngle,
      baseColor
    );

    orbitLine.geometry.setPositions(positions);
    orbitLine.geometry.setColors(colors);
  }
}

function makeBeltCharacterSprite(char, config) {
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  const fontPx = 84;
  const fontStack = "\"Plus Jakarta Sans\", \"Avenir Next\", \"Helvetica Neue\", sans-serif";
  const dpr = Math.max(2, Math.ceil(window.devicePixelRatio || 1));
  ctx.font = `500 ${fontPx}px ${fontStack}`;
  const textWidth = Math.max(24, Math.ceil(ctx.measureText(char).width));

  const logicalWidth = textWidth + 40;
  const logicalHeight = 132;
  canvas.width = logicalWidth * dpr;
  canvas.height = logicalHeight * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, logicalWidth, logicalHeight);
  ctx.font = `500 ${fontPx}px ${fontStack}`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = config.labelColor;
  ctx.shadowColor = "rgba(94, 118, 170, 0.52)";
  ctx.shadowBlur = 12;
  ctx.fillText(char, logicalWidth * 0.5, logicalHeight * 0.54);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.minFilter = THREE.LinearFilter;
  texture.magFilter = THREE.LinearFilter;

  const material = new THREE.SpriteMaterial({
    map: texture,
    transparent: true,
    depthWrite: false,
    depthTest: true,
    opacity: 0.84
  });

  const sprite = new THREE.Sprite(material);
  sprite.renderOrder = 6;
  sprite.userData.beltKey = config.key;
  sprite.userData.aspect = canvas.width / canvas.height;
  sprite.userData.desiredPx = config.labelCharPx ?? BELT_LABEL_CHAR_PX;
  return sprite;
}

function addCurvedBeltLabel(config) {
  const text = config.labelText ?? config.labelEn.toUpperCase();
  const entries = [];
  const baseStep = THREE.MathUtils.degToRad(config.labelStepAngleDeg);
  const spacingMult = config.labelSpacingMult ?? 1;
  const charPx = config.labelCharPx ?? BELT_LABEL_CHAR_PX;
  let desiredTextPx = 0;

  for (const char of [...text]) {
    if (char === " ") {
      entries.push({ sprite: null, advance: baseStep * 0.85 * spacingMult });
      desiredTextPx += charPx * 0.42;
      continue;
    }
    const sprite = makeBeltCharacterSprite(char, config);
    if (!sprite) continue;
    const aspect = sprite.userData.aspect ?? 1;
    entries.push({ sprite, advance: baseStep * THREE.MathUtils.clamp(0.78 + aspect * 0.3, 0.72, 1.34) * spacingMult });
    desiredTextPx += charPx * THREE.MathUtils.clamp(aspect, 0.6, 1.9) * 0.9;
  }

  if (!entries.length) return;
  const group = new THREE.Group();
  let totalAdvance = 0;
  for (const entry of entries) totalAdvance += entry.advance;

  let cursor = -totalAdvance * 0.5;
  const centerAngle = THREE.MathUtils.degToRad(config.labelCenterAngleDeg);
  const radius = (config.innerAu + config.outerAu) * 0.5 + (config.labelRadiusOffsetAu ?? 0);

  for (const entry of entries) {
    cursor += entry.advance * 0.5;
    if (entry.sprite) {
      const theta = centerAngle + cursor;
      entry.sprite.position.set(Math.cos(theta) * radius, config.labelHeightAu, Math.sin(theta) * radius);
      beltLabelSprites.push(entry.sprite);
      group.add(entry.sprite);
    }
    cursor += entry.advance * 0.5;
  }

  group.userData.beltKey = config.key;
  group.userData.radiusAu = radius;
  group.userData.labelHeightAu = config.labelHeightAu;
  group.userData.totalAdvanceRad = totalAdvance;
  group.userData.desiredTextPx = desiredTextPx;
  beltLabelGroupsByKey.set(config.key, group);
  scene.add(group);
}

function addBeltRegionLabels() {
  addCurvedBeltLabel(BELT_REGION_CONFIG_BY_KEY.asteroidBelt);
  addCurvedBeltLabel(BELT_REGION_CONFIG_BY_KEY.kuiperBelt);

  if (asteroidBand) {
    asteroidBand.userData.beltKey = "asteroidBelt";
    beltInteractiveMeshes.push(asteroidBand);
  }
  if (kuiperBand) {
    kuiperBand.userData.beltKey = "kuiperBelt";
    beltInteractiveMeshes.push(kuiperBand);
  }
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

  const bandGeometry = new THREE.RingGeometry(MAIN_BELT_INNER_AU, MAIN_BELT_OUTER_AU, 1024, 1);
  bandGeometry.rotateX(-Math.PI / 2);
  asteroidBandMaterial = makeAsteroidHazeMaterial(MAIN_BELT_INNER_AU, MAIN_BELT_OUTER_AU, {
    edgeSoftness: ASTEROID_HAZE_EDGE_SOFTNESS_AU,
    opacity: ASTEROID_HAZE_OPACITY_FAR,
    color: 0x9ea8bb
  });
  asteroidBand = new THREE.Mesh(bandGeometry, asteroidBandMaterial);
  asteroidBand.renderOrder = -1;
  asteroidBand.userData.beltKey = "asteroidBelt";
  scene.add(asteroidBand);

  asteroidMeta = {
    semiMajorAxes,
    angles,
    speeds,
    inclinations,
    phases
  };
}

function addKuiperBelt() {
  const count = 4_200;
  const positions = new Float32Array(count * 3);
  const semiMajorAxes = new Float32Array(count);
  const angles = new Float32Array(count);
  const speeds = new Float32Array(count);
  const inclinations = new Float32Array(count);
  const phases = new Float32Array(count);

  for (let i = 0; i < count; i += 1) {
    const a = THREE.MathUtils.randFloat(KUIPER_BELT_INNER_AU, KUIPER_BELT_OUTER_AU);
    const angle = THREE.MathUtils.randFloat(0, Math.PI * 2);
    const periodDays = Math.sqrt(a ** 3) * 365.25636;
    const speed = (Math.PI * 2) / periodDays;
    const inc = THREE.MathUtils.degToRad(THREE.MathUtils.randFloat(-20, 20));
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

  kuiperGeometry = new THREE.BufferGeometry();
  kuiperGeometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  kuiperPoints = new THREE.Points(
    kuiperGeometry,
    new THREE.PointsMaterial({
      color: 0x8e98af,
      size: kuiperVisualSize,
      sizeAttenuation: false,
      transparent: true,
      opacity: kuiperVisualOpacity
    })
  );
  kuiperPoints.renderOrder = -2;
  scene.add(kuiperPoints);

  const bandGeometry = new THREE.RingGeometry(KUIPER_BELT_INNER_AU, KUIPER_BELT_OUTER_AU, 2048, 1);
  bandGeometry.rotateX(-Math.PI / 2);
  kuiperBandMaterial = makeAsteroidHazeMaterial(KUIPER_BELT_INNER_AU, KUIPER_BELT_OUTER_AU, {
    edgeSoftness: KUIPER_HAZE_EDGE_SOFTNESS_AU,
    opacity: KUIPER_HAZE_OPACITY_FAR,
    color: 0x808bac
  });
  kuiperBand = new THREE.Mesh(bandGeometry, kuiperBandMaterial);
  kuiperBand.renderOrder = -3;
  kuiperBand.userData.beltKey = "kuiperBelt";
  scene.add(kuiperBand);

  kuiperMeta = {
    semiMajorAxes,
    angles,
    speeds,
    inclinations,
    phases
  };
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

function updateKuiperBelt(simulationDays) {
  if (!kuiperGeometry || !kuiperMeta) return;
  const pos = kuiperGeometry.attributes.position.array;
  const { semiMajorAxes, angles, speeds, inclinations, phases } = kuiperMeta;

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
  kuiperGeometry.attributes.position.needsUpdate = true;
  updateKuiperAppearance();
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

  const hoverTarget = hoveredBeltKey === "asteroidBelt" ? ASTEROID_BELT_HOVER_OPACITY_MULT : 1;
  asteroidHoverBoost = THREE.MathUtils.lerp(asteroidHoverBoost, hoverTarget, 0.17);

  const targetOpacity = THREE.MathUtils.lerp(ASTEROID_OPACITY_FAR, ASTEROID_OPACITY_NEAR, t);
  const targetSize = THREE.MathUtils.lerp(ASTEROID_SIZE_FAR_PX, ASTEROID_SIZE_NEAR_PX, t);
  asteroidVisualOpacity = THREE.MathUtils.lerp(asteroidVisualOpacity, targetOpacity, 0.08);
  asteroidVisualSize = THREE.MathUtils.lerp(asteroidVisualSize, targetSize, 0.08);

  asteroidPoints.material.opacity = Math.min(0.98, asteroidVisualOpacity * asteroidHoverBoost);
  asteroidPoints.material.size = asteroidVisualSize * (1 + (asteroidHoverBoost - 1) * (ASTEROID_BELT_HOVER_SIZE_MULT - 1) * 8.0);
  if (asteroidBandMaterial?.uniforms?.uOpacity) {
    const baseHazeOpacity = THREE.MathUtils.lerp(ASTEROID_HAZE_OPACITY_FAR, ASTEROID_HAZE_OPACITY_NEAR, t);
    const hazeBoost = 1 + (asteroidHoverBoost - 1) * (ASTEROID_BELT_HOVER_HAZE_MULT - 1) * 2.5;
    asteroidBandMaterial.uniforms.uOpacity.value = Math.min(0.36, baseHazeOpacity * hazeBoost);
  }
}

function updateKuiperAppearance() {
  if (!kuiperPoints || !kuiperPoints.material) return;
  const sun = bodyMap.get("sun");
  if (!sun) return;

  sun.root.getWorldPosition(tempOrbitCenter);
  const sunDistance = camera.position.distanceTo(tempOrbitCenter);
  const focalLengthPx = window.innerHeight / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov * 0.5)));
  const beltProjectedPx = (KUIPER_BELT_OUTER_AU / Math.max(sunDistance, 1e-7)) * focalLengthPx;
  const t = THREE.MathUtils.clamp((beltProjectedPx - 18) / 340, 0, 1);

  const hoverTarget = hoveredBeltKey === "kuiperBelt" ? KUIPER_BELT_HOVER_OPACITY_MULT : 1;
  kuiperHoverBoost = THREE.MathUtils.lerp(kuiperHoverBoost, hoverTarget, 0.16);

  const targetOpacity = THREE.MathUtils.lerp(KUIPER_OPACITY_FAR, KUIPER_OPACITY_NEAR, t);
  const targetSize = THREE.MathUtils.lerp(KUIPER_SIZE_FAR_PX, KUIPER_SIZE_NEAR_PX, t);
  kuiperVisualOpacity = THREE.MathUtils.lerp(kuiperVisualOpacity, targetOpacity, 0.06);
  kuiperVisualSize = THREE.MathUtils.lerp(kuiperVisualSize, targetSize, 0.06);
  kuiperPoints.material.opacity = Math.min(0.95, kuiperVisualOpacity * kuiperHoverBoost);
  kuiperPoints.material.size = kuiperVisualSize * (1 + (kuiperHoverBoost - 1) * (KUIPER_BELT_HOVER_SIZE_MULT - 1) * 8.0);

  if (kuiperBandMaterial?.uniforms?.uOpacity) {
    const baseHazeOpacity = THREE.MathUtils.lerp(KUIPER_HAZE_OPACITY_FAR, KUIPER_HAZE_OPACITY_NEAR, t);
    const hazeBoost = 1 + (kuiperHoverBoost - 1) * (KUIPER_BELT_HOVER_HAZE_MULT - 1) * 2.5;
    kuiperBandMaterial.uniforms.uOpacity.value = Math.min(0.22, baseHazeOpacity * hazeBoost);
  }
}

function updateBeltRegionLabelSprites() {
  if (!beltLabelGroupsByKey.size) return;
  const halfFov = THREE.MathUtils.degToRad(camera.fov * 0.5);
  const focalLengthPx = window.innerHeight / (2 * Math.tan(halfFov));
  const minViewportPx = Math.min(window.innerWidth, window.innerHeight);

  const sun = bodyMap.get("sun");
  if (sun) {
    sun.root.getWorldPosition(tempSunForBeltLabels);
  } else {
    tempSunForBeltLabels.set(0, 0, 0);
  }
  const sunDistance = Math.max(1e-6, camera.position.distanceTo(tempSunForBeltLabels));
  const uranus = bodyMap.get("uranus");
  const uranusProjectedRadiusPx = uranus ? (uranus.semiMajorAxisAu / sunDistance) * focalLengthPx : 0;

  for (const group of beltLabelGroupsByKey.values()) {
    const beltKey = group.userData.beltKey;
    const radiusAu = group.userData.radiusAu ?? 0;
    const labelHeightAu = group.userData.labelHeightAu ?? 0;
    const totalAdvanceRad = group.userData.totalAdvanceRad ?? 0;
    const desiredTextPx = group.userData.desiredTextPx ?? 0;

    tempBeltCenterWorld.set(0, labelHeightAu, 0);
    const centerDistance = Math.max(1e-6, camera.position.distanceTo(tempBeltCenterWorld));
    const worldPerPixelAtCenter = (2 * centerDistance * Math.tan(halfFov)) / Math.max(window.innerHeight, 1);
    const projectedRadiusPx = (radiusAu / centerDistance) * focalLengthPx;
    const projectedArcPx = projectedRadiusPx * totalAdvanceRad;
    const readablePx = THREE.MathUtils.clamp(
      BELT_LABEL_CHAR_PX,
      BELT_LABEL_MIN_WORLD_SIZE_AU / Math.max(worldPerPixelAtCenter, 1e-8),
      BELT_LABEL_MAX_WORLD_SIZE_AU / Math.max(worldPerPixelAtCenter, 1e-8)
    );
    const distanceMetricPx = beltKey === "asteroidBelt" ? uranusProjectedRadiusPx : projectedRadiusPx;
    const thresholdPx =
      beltKey === "asteroidBelt" ? ASTEROID_LABEL_HIDE_URANUS_RADIUS_PX : KUIPER_LABEL_HIDE_MIN_PROJECTED_RADIUS_PX;
    const hideForDistance = distanceMetricPx <= thresholdPx;
    // Keep belt-label hide threshold directly driven by distance controls.
    const hideForSize = readablePx < 2.2;
    group.visible = !(hideForDistance || hideForSize);
    if (!group.visible) {
      beltLabelVisibilityStateByKey.set(beltKey, {
        visible: false,
        hideForDistance,
        hideForSize,
        projectedRadiusPx,
        uranusProjectedRadiusPx,
        distanceMetricPx,
        thresholdPx,
        minViewportPx,
        centerScreenYNdc: null,
        avgGlyphScreenYNdc: null
      });
      continue;
    }

    tempBeltCenterScreen.copy(tempBeltCenterWorld).project(camera);
    let glyphScreenYSum = 0;
    let glyphCount = 0;

    for (const sprite of group.children) {
      sprite.getWorldPosition(tempBeltLabelWorld);
      const distance = Math.max(1e-6, camera.position.distanceTo(tempBeltLabelWorld));
      const worldPerPixel = (2 * distance * Math.tan(halfFov)) / Math.max(window.innerHeight, 1);
      const desiredPx = sprite.userData.desiredPx ?? BELT_LABEL_CHAR_PX;
      const charHeight = THREE.MathUtils.clamp(worldPerPixel * desiredPx, BELT_LABEL_MIN_WORLD_SIZE_AU, BELT_LABEL_MAX_WORLD_SIZE_AU);
      const aspect = sprite.userData.aspect ?? 1;
      sprite.scale.set(charHeight * aspect, charHeight, 1);

      tempBeltGlyphScreen.copy(tempBeltLabelWorld).project(camera);
      glyphScreenYSum += tempBeltGlyphScreen.y;
      glyphCount += 1;
      const toCenterX = tempBeltCenterScreen.x - tempBeltGlyphScreen.x;
      const toCenterY = tempBeltCenterScreen.y - tempBeltGlyphScreen.y;
      const vLen = Math.hypot(toCenterX, toCenterY);

      const isHovered = hoveredBeltKey === sprite.userData.beltKey;
      if (sprite.material) {
        if (vLen > 1e-9) {
          const toCenterAngle = Math.atan2(toCenterY, toCenterX);
          // Strict radial lock: glyph baseline points to center every frame.
          sprite.material.rotation = toCenterAngle + BELT_LABEL_BASELINE_OFFSET_RAD;
        }
        sprite.material.opacity = isHovered ? 1 : 0.84;
      }
    }

    beltLabelVisibilityStateByKey.set(beltKey, {
      visible: true,
      hideForDistance,
      hideForSize,
      projectedRadiusPx,
      uranusProjectedRadiusPx,
      distanceMetricPx,
      thresholdPx,
      minViewportPx,
      centerScreenYNdc: tempBeltCenterScreen.y,
      avgGlyphScreenYNdc: glyphCount > 0 ? glyphScreenYSum / glyphCount : null
    });
  }
}

function makeAsteroidHazeMaterial(innerRadius, outerRadius, options = {}) {
  const edgeSoftness = options.edgeSoftness ?? ASTEROID_HAZE_EDGE_SOFTNESS_AU;
  const opacity = options.opacity ?? ASTEROID_HAZE_OPACITY_FAR;
  const color = options.color ?? 0x9ea8bb;
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    depthTest: true,
    side: THREE.DoubleSide,
    uniforms: {
      uInnerRadius: { value: innerRadius },
      uOuterRadius: { value: outerRadius },
      uEdgeSoftness: { value: edgeSoftness },
      uOpacity: { value: opacity },
      uColor: { value: new THREE.Color(color) }
    },
    vertexShader: `
      varying vec3 vLocalPos;
      void main() {
        vLocalPos = position;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform float uInnerRadius;
      uniform float uOuterRadius;
      uniform float uEdgeSoftness;
      uniform float uOpacity;
      uniform vec3 uColor;
      varying vec3 vLocalPos;

      void main() {
        float r = length(vLocalPos.xz);
        float inner = smoothstep(uInnerRadius, uInnerRadius + uEdgeSoftness, r);
        float outer = 1.0 - smoothstep(uOuterRadius - uEdgeSoftness, uOuterRadius, r);
        float edgeMask = inner * outer;
        if (edgeMask <= 0.0001) discard;

        float angle = atan(vLocalPos.z, vLocalPos.x);
        float swirl1 = 0.5 + 0.5 * sin(angle * 23.0 + r * 16.0);
        float swirl2 = 0.5 + 0.5 * sin(angle * 61.0 - r * 29.0);
        float cloud = mix(0.7, 1.12, swirl1 * 0.62 + swirl2 * 0.38);
        float radial = 0.88 + 0.12 * sin((r - uInnerRadius) / max(1e-5, uOuterRadius - uInnerRadius) * 18.84956 + angle * 1.8);

        float alpha = edgeMask * cloud * radial * uOpacity;
        gl_FragColor = vec4(uColor, clamp(alpha, 0.0, 1.0));
      }
    `
  });
}
