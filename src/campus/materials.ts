import * as THREE from 'three';

export interface CampusMaterialLibrary {
  wallCream: THREE.MeshStandardMaterial;
  wallIvory: THREE.MeshStandardMaterial;
  wallPeach: THREE.MeshStandardMaterial;
  wallPink: THREE.MeshStandardMaterial;
  wallYellow: THREE.MeshStandardMaterial;
  wallMint: THREE.MeshStandardMaterial;
  roofBlue: THREE.MeshStandardMaterial;
  roofDarkBlue: THREE.MeshStandardMaterial;
  roofTerracotta: THREE.MeshStandardMaterial;
  roofCoral: THREE.MeshStandardMaterial;
  roofRed: THREE.MeshStandardMaterial;
  roofTeal: THREE.MeshStandardMaterial;
  roofBrown: THREE.MeshStandardMaterial;
  domeCanopy: THREE.MeshPhysicalMaterial;
  greenhouseGlass: THREE.MeshPhysicalMaterial;
  woodWarm: THREE.MeshStandardMaterial;
  woodDark: THREE.MeshStandardMaterial;
  metalWhite: THREE.MeshStandardMaterial;
  metalChrome: THREE.MeshStandardMaterial;
  goldAccent: THREE.MeshStandardMaterial;
  concreteLight: THREE.MeshStandardMaterial;
  asphaltRoad: THREE.MeshStandardMaterial;
  soilDark: THREE.MeshStandardMaterial;
  waterPond: THREE.MeshPhysicalMaterial;
  foliageLight: THREE.MeshStandardMaterial;
  foliageDark: THREE.MeshStandardMaterial;
  windowGlowWarm: THREE.MeshStandardMaterial;
  windowGlowCool: THREE.MeshStandardMaterial;
  lampBulbGlow: THREE.MeshStandardMaterial;
  windowMaterials: THREE.MeshStandardMaterial[];
  lampBulbMaterials: THREE.MeshStandardMaterial[];
  dispose: () => void;
}

export function createCampusMaterials(isSoftwareGl: boolean): CampusMaterialLibrary {
  const created: THREE.Material[] = [];

  const std = (
    color: number,
    roughness = 0.72,
    metalness = 0.05,
    extra: Partial<THREE.MeshStandardMaterialParameters> = {}
  ) => {
    const m = new THREE.MeshStandardMaterial({
      color,
      roughness,
      metalness,
      flatShading: true,
      ...extra,
    });
    created.push(m);
    return m;
  };

  const windowGlowWarm = new THREE.MeshStandardMaterial({
    color: 0x3b6078,
    roughness: 0.22,
    metalness: 0.35,
    emissive: new THREE.Color(0xffcf6b),
    emissiveIntensity: 0.08,
  });
  created.push(windowGlowWarm);

  const windowGlowCool = new THREE.MeshStandardMaterial({
    color: 0x3b6078,
    roughness: 0.2,
    metalness: 0.4,
    emissive: new THREE.Color(0xffe79e),
    emissiveIntensity: 0.06,
  });
  created.push(windowGlowCool);

  const lampBulbGlow = new THREE.MeshStandardMaterial({
    color: 0xfef3c7,
    roughness: 0.25,
    metalness: 0.05,
    emissive: new THREE.Color(0xffd166),
    emissiveIntensity: 0.15,
  });
  created.push(lampBulbGlow);

  const domeCanopy = new THREE.MeshPhysicalMaterial({
    color: 0x38bdf8,
    roughness: 0.38,
    metalness: 0.08,
    clearcoat: 0.45,
    flatShading: true,
  });
  created.push(domeCanopy);

  const greenhouseGlass = new THREE.MeshPhysicalMaterial({
    color: 0xdbeafe,
    roughness: 0.15,
    metalness: 0.05,
    transparent: true,
    opacity: isSoftwareGl ? 0.55 : 0.62,
    transmission: isSoftwareGl ? 0 : 0.35,
    ior: 1.45,
    depthWrite: false,
    emissive: new THREE.Color(0x6ee7b7),
    emissiveIntensity: 0.04,
  });
  created.push(greenhouseGlass);

  const waterPond = new THREE.MeshPhysicalMaterial({
    color: 0x38bdf8,
    roughness: 0.12,
    metalness: 0.12,
    clearcoat: 0.9,
    clearcoatRoughness: 0.1,
    transparent: true,
    opacity: 0.9,
  });
  created.push(waterPond);

  const lib: CampusMaterialLibrary = {
    wallCream: std(0xfdf6e3, 0.78, 0.04),
    wallIvory: std(0xf8fafc, 0.74, 0.05),
    wallPeach: std(0xffedd5, 0.76, 0.04),
    wallPink: std(0xfce7f3, 0.74, 0.04),
    wallYellow: std(0xfef08a, 0.76, 0.04),
    wallMint: std(0xd1fae5, 0.75, 0.04),
    roofBlue: std(0x2563eb, 0.52, 0.15),
    roofDarkBlue: std(0x1d4ed8, 0.48, 0.18),
    roofTerracotta: std(0xd97706, 0.62, 0.08),
    roofCoral: std(0xf97316, 0.58, 0.1),
    roofRed: std(0xdc2626, 0.58, 0.1),
    roofTeal: std(0x0d9488, 0.55, 0.12),
    roofBrown: std(0x78350f, 0.72, 0.06),
    domeCanopy,
    greenhouseGlass,
    woodWarm: std(0xb45309, 0.82, 0.03),
    woodDark: std(0x713f12, 0.85, 0.03),
    metalWhite: std(0xf1f5f9, 0.35, 0.65),
    metalChrome: std(0xe2e8f0, 0.2, 0.88),
    goldAccent: std(0xfbbf24, 0.25, 0.85),
    concreteLight: std(0xe2e8f0, 0.86, 0.02),
    asphaltRoad: std(0x475569, 0.9, 0.02),
    soilDark: std(0x78350f, 0.94, 0.01),
    waterPond,
    foliageLight: std(0x4ade80, 0.82, 0.02),
    foliageDark: std(0x16a34a, 0.85, 0.02),
    windowGlowWarm,
    windowGlowCool,
    lampBulbGlow,
    windowMaterials: [windowGlowWarm, windowGlowCool, greenhouseGlass],
    lampBulbMaterials: [lampBulbGlow],
    dispose: () => {
      created.forEach((m) => m.dispose());
    },
  };

  return lib;
}
