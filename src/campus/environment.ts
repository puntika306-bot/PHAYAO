import * as THREE from 'three';
import { CampusMaterialLibrary } from './materials';
import {
  createGlowSpriteTexture,
  createHighwayRoadTexture,
  createSoccerFieldTexture,
} from './textures';

export interface AnimatedEnvironmentParts {
  cars: { group: THREE.Group; speed: number; minX: number; maxX: number; dir: 1 | -1 }[];
  clouds: { group: THREE.Group; speed: number; baseY: number }[];
  lampLights: { light: THREE.PointLight; maxIntensity: number }[];
  lampGlowSprites: THREE.Sprite[];
  stars: THREE.Points;
  sunMesh: THREE.Mesh;
  moonMesh: THREE.Mesh;
  disposables: (THREE.BufferGeometry | THREE.Material | THREE.Texture)[];
}

export function buildCampusEnvironment(
  scene: THREE.Scene,
  mats: CampusMaterialLibrary,
  maxAnisotropy: number,
  isSoftwareGl: boolean
): AnimatedEnvironmentParts {
  const env: AnimatedEnvironmentParts = {
    cars: [],
    clouds: [],
    lampLights: [],
    lampGlowSprites: [],
    stars: new THREE.Points(),
    sunMesh: new THREE.Mesh(),
    moonMesh: new THREE.Mesh(),
    disposables: [],
  };

  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    env.disposables.push(g);
    return g;
  };
  const trackMat = <T extends THREE.Material>(m: T): T => {
    env.disposables.push(m);
    return m;
  };
  const trackTex = <T extends THREE.Texture>(t: T): T => {
    env.disposables.push(t);
    return t;
  };

  // =========================================================================
  // 1. EXTENDED NATURAL TERRAIN & CAMPUS GRASS GROUNDS (NO FLOATING BOX VOID)
  // =========================================================================
  const outerGroundMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x7bc96f,
      roughness: 0.92,
      metalness: 0.01,
      flatShading: true,
    })
  );
  const outerGround = new THREE.Mesh(
    trackGeo(new THREE.CircleGeometry(260, 48)),
    outerGroundMat
  );
  outerGround.rotation.x = -Math.PI / 2;
  outerGround.position.y = -0.04;
  outerGround.receiveShadow = true;
  scene.add(outerGround);

  // Inner campus manicured lawn pad
  const campusPadMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x8be07b,
      roughness: 0.88,
      metalness: 0.01,
    })
  );
  const campusPad = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(138, 0.08, 92)),
    campusPadMat
  );
  campusPad.position.set(0, -0.02, -2);
  campusPad.receiveShadow = true;
  scene.add(campusPad);

  // Distant low-poly Doi Luang Phayao mountain range along North & West horizon
  const hillMat1 = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x52a868, roughness: 0.9, flatShading: true })
  );
  const hillMat2 = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x3b8c58, roughness: 0.92, flatShading: true })
  );
  const hillConfigs: [number, number, number, number, number][] = [
    [-110, -95, 42, 26, 0],
    [-65, -108, 52, 34, 1],
    [-10, -112, 48, 28, 0],
    [48, -105, 55, 32, 1],
    [105, -92, 44, 24, 0],
    [-125, -45, 36, 22, 1],
    [125, -40, 38, 20, 0],
  ];
  hillConfigs.forEach(([hx, hz, radius, height, matIdx]) => {
    const hill = new THREE.Mesh(
      trackGeo(new THREE.ConeGeometry(radius, height, 6)),
      matIdx === 0 ? hillMat1 : hillMat2
    );
    hill.position.set(hx, height * 0.42, hz);
    hill.rotation.y = (hx + hz) * 0.1;
    scene.add(hill);
  });

  // =========================================================================
  // 2. CENTRAL SOCCER FIELD & GREEN LAWN (โซนกลาง: X=0, Z=+16.5)
  // =========================================================================
  const fieldTex = trackTex(createSoccerFieldTexture(maxAnisotropy));
  const fieldMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: fieldTex,
      roughness: 0.85,
      metalness: 0.02,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    })
  );
  const soccerField = new THREE.Mesh(
    trackGeo(new THREE.PlaneGeometry(24, 15)),
    fieldMat
  );
  soccerField.rotation.x = -Math.PI / 2;
  soccerField.position.set(-2, 0.04, 15.5);
  soccerField.receiveShadow = true;
  scene.add(soccerField);

  // =========================================================================
  // 3. MAIN HIGHWAY (SOUTH) & CAMPUS ROAD NETWORK
  // =========================================================================
  const highwayTex = trackTex(createHighwayRoadTexture(maxAnisotropy));
  const highwayMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: highwayTex,
      roughness: 0.88,
      metalness: 0.03,
    })
  );
  const highway = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(280, 0.12, 10.5)),
    highwayMat
  );
  highway.position.set(0, 0.02, 49.5);
  highway.receiveShadow = true;
  scene.add(highway);

  // Campus internal paved avenues (offset +0.03 to avoid Z-fighting)
  const addRoad = (x: number, z: number, w: number, d: number) => {
    const r = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(w, 0.1, d)),
      mats.asphaltRoad
    );
    r.position.set(x, 0.03, z);
    r.receiveShadow = true;
    scene.add(r);
  };

  // Main entrance avenue South -> Central Building
  addRoad(0, 21, 5.2, 46);
  // South inner East-West road (connecting Botanical Park, Gate, Cafe, Agri)
  addRoad(0, 32, 108, 3.6);
  // Central East-West boulevard (between Dome/Field and Main Building)
  addRoad(-2, 1.5, 96, 3.8);
  // North East-West road (Mechanics, Admin, Library, Livestock)
  addRoad(-2, -23.5, 114, 3.6);
  // West North-South road
  addRoad(-37, 4, 3.6, 56);
  // East North-South road (between Canteen/Pond and Agri/Dorm)
  addRoad(38, 4, 3.6, 56);

  // =========================================================================
  // 4. WATER PONDS (LARGE EAST POND + FRONT ENTRANCE PONDS + WOODEN BRIDGE)
  // =========================================================================
  const addPond = (x: number, z: number, w: number, d: number) => {
    const rim = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(w + 1.2, 0.14, d + 1.2)),
      mats.concreteLight
    );
    rim.position.set(x, 0.05, z);
    rim.receiveShadow = true;
    const water = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(w, 0.16, d)),
      mats.waterPond
    );
    water.position.set(x, 0.08, z);
    scene.add(rim, water);
  };

  // Two signature front ponds flanking the entrance gate
  addPond(-18, 41, 8.5, 4.4);
  addPond(18, 41, 8.5, 4.4);

  // Iconic Large East-Center Campus Pond (matching the map's big blue pond)
  addPond(28, -3.5, 18.5, 15.5);
  addPond(34, -9.5, 9.5, 8.5);

  // Cute wooden bridge across the large pond edge
  const bridge = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(6.5, 0.25, 2.2)),
    mats.woodWarm
  );
  bridge.position.set(22.5, 0.28, -3.5);
  bridge.castShadow = true;
  scene.add(bridge);

  // =========================================================================
  // 5. CAMPUS PERIMETER FENCE (รั้วรอบวิทยาลัย)
  // =========================================================================
  const fencePostGeo = trackGeo(new THREE.BoxGeometry(0.42, 1.55, 0.42));
  const fenceWallMat = mats.wallIvory;
  const addFenceRun = (x1: number, z1: number, x2: number, z2: number) => {
    const dx = x2 - x1;
    const dz = z2 - z1;
    const len = Math.hypot(dx, dz);
    const angle = Math.atan2(dx, dz);

    const wall = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.24, 1.05, len)),
      fenceWallMat
    );
    wall.position.set((x1 + x2) / 2, 0.52, (z1 + z2) / 2);
    wall.rotation.y = angle;
    wall.castShadow = true;
    wall.receiveShadow = true;
    scene.add(wall);

    const count = Math.floor(len / 6);
    for (let i = 0; i <= count; i++) {
      const t = i / Math.max(1, count);
      const post = new THREE.Mesh(fencePostGeo, mats.wallCream);
      post.position.set(x1 + dx * t, 0.78, z1 + dz * t);
      post.castShadow = true;
      scene.add(post);
    }
  };

  // South front fence leaving entrance opening (-7 to +7)
  addFenceRun(-66, 42.5, -7.2, 42.5);
  addFenceRun(7.2, 42.5, 66, 42.5);
  // West, North, East perimeter fences
  addFenceRun(-66, 42.5, -66, -44);
  addFenceRun(-66, -44, 66, -44);
  addFenceRun(66, -44, 66, 42.5);

  // =========================================================================
  // 6. INSTANCED LOW-POLY TREES AROUND PERIMETER & BOTANICAL PARK (140+ TREES)
  // =========================================================================
  const treePositions: [number, number, number][] = []; // [x, z, scale]

  // Trees lining all 4 perimeter fences
  for (let x = -63; x <= 63; x += 5.5) {
    if (Math.abs(x) > 10) treePositions.push([x, 40.5, 0.9 + ((x * 7) % 3) * 0.1]);
    treePositions.push([x, -41.5, 1.0 + (Math.abs(x) % 4) * 0.12]);
  }
  for (let z = -36; z <= 36; z += 6) {
    treePositions.push([-63.5, z, 0.95 + (Math.abs(z) % 3) * 0.12]);
    treePositions.push([63.5, z, 0.95 + (Math.abs(z + 2) % 3) * 0.12]);
  }
  // Botanical garden grove (front-left)
  for (let x = -46; x <= -28; x += 4.5) {
    for (let z = 35; z <= 39; z += 4) {
      treePositions.push([x, z, 1.05]);
    }
  }
  // Rubber plantation grove (North-East)
  for (let x = 44; x <= 60; x += 4.5) {
    for (let z = -36; z <= -24; z += 4.5) {
      treePositions.push([x, z, 1.15]);
    }
  }
  // Decorative trees near central lawn & pond
  const accentTrees: [number, number, number][] = [
    [-16, 10, 1.0],
    [-16, 20, 0.95],
    [13, 10, 1.0],
    [13, 20, 0.95],
    [15, -2, 1.1],
    [15, -9, 1.05],
    [-16, -9, 1.0],
    [42, -8, 1.1],
    [55, 4, 1.0],
  ];
  treePositions.push(...accentTrees);

  const treeCount = treePositions.length;
  const trunkGeo = trackGeo(new THREE.CylinderGeometry(0.24, 0.36, 1.8, 6));
  trunkGeo.translate(0, 0.9, 0);
  const trunkMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.9, flatShading: true })
  );

  const crownGeo1 = trackGeo(new THREE.DodecahedronGeometry(1.45, 0));
  crownGeo1.translate(0, 2.75, 0);
  const crownGeo2 = trackGeo(new THREE.ConeGeometry(1.3, 2.4, 6));
  crownGeo2.translate(0, 3.1, 0);

  const crownMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.8,
      metalness: 0.02,
      flatShading: true,
    })
  );

  const trunkInst = new THREE.InstancedMesh(trunkGeo, trunkMat, treeCount);
  const roundCrownCount = Math.ceil(treeCount * 0.6);
  const coneCrownCount = treeCount - roundCrownCount;
  const roundCrownInst = new THREE.InstancedMesh(crownGeo1, crownMat, roundCrownCount);
  const coneCrownInst = new THREE.InstancedMesh(crownGeo2, crownMat, coneCrownCount);

  trunkInst.castShadow = true;
  trunkInst.receiveShadow = true;
  roundCrownInst.castShadow = true;
  roundCrownInst.receiveShadow = true;
  coneCrownInst.castShadow = true;
  coneCrownInst.receiveShadow = true;

  const dummy = new THREE.Object3D();
  const palette = [
    new THREE.Color(0x22c55e),
    new THREE.Color(0x4ade80),
    new THREE.Color(0x16a34a),
    new THREE.Color(0x65a30d),
    new THREE.Color(0x34d399),
  ];

  let rIdx = 0;
  let cIdx = 0;
  treePositions.forEach(([tx, tz, sc], i) => {
    dummy.position.set(tx, 0, tz);
    dummy.rotation.set(0, (i * 1.37) % (Math.PI * 2), 0);
    dummy.scale.setScalar(sc);
    dummy.updateMatrix();
    trunkInst.setMatrixAt(i, dummy.matrix);

    const col = palette[i % palette.length];
    if (i % 5 < 3 && rIdx < roundCrownCount) {
      roundCrownInst.setMatrixAt(rIdx, dummy.matrix);
      roundCrownInst.setColorAt(rIdx, col);
      rIdx++;
    } else if (cIdx < coneCrownCount) {
      coneCrownInst.setMatrixAt(cIdx, dummy.matrix);
      coneCrownInst.setColorAt(cIdx, col);
      cIdx++;
    } else {
      roundCrownInst.setMatrixAt(rIdx, dummy.matrix);
      roundCrownInst.setColorAt(rIdx, col);
      rIdx++;
    }
  });

  trunkInst.instanceMatrix.needsUpdate = true;
  roundCrownInst.instanceMatrix.needsUpdate = true;
  coneCrownInst.instanceMatrix.needsUpdate = true;
  if (roundCrownInst.instanceColor) roundCrownInst.instanceColor.needsUpdate = true;
  if (coneCrownInst.instanceColor) coneCrownInst.instanceColor.needsUpdate = true;
  trunkInst.computeBoundingSphere();
  roundCrownInst.computeBoundingSphere();
  coneCrownInst.computeBoundingSphere();
  scene.add(trunkInst, roundCrownInst, coneCrownInst);

  // =========================================================================
  // 7. STREET LAMPS ALONG CAMPUS ROADS & MAIN HIGHWAY (GLOW AT NIGHT)
  // =========================================================================
  const lampPoleGeo = trackGeo(new THREE.CylinderGeometry(0.08, 0.12, 3.8, 6));
  const lampArmGeo = trackGeo(new THREE.BoxGeometry(0.75, 0.09, 0.09));
  const lampBulbGeo = trackGeo(new THREE.SphereGeometry(0.22, 8, 8));
  const glowTex = trackTex(createGlowSpriteTexture());
  const glowSpriteMat = trackMat(
    new THREE.SpriteMaterial({
      map: glowTex,
      color: 0xffd166,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );

  const lampCoords: [number, number, number, boolean][] = [
    // Highway lamps [x, z, rotY, hasPointLight]
    [-40, 44.2, 0, false],
    [-20, 44.2, 0, true],
    [-8, 44.2, 0, false],
    [8, 44.2, 0, false],
    [20, 44.2, 0, true],
    [40, 44.2, 0, false],
    // Central avenue lamps
    [-3.2, 26, Math.PI / 2, false],
    [3.2, 26, -Math.PI / 2, true],
    [-3.2, 13, Math.PI / 2, true],
    [3.2, 13, -Math.PI / 2, false],
    // East-West boulevard lamps
    [-20, 3.8, 0, true],
    [-12, 3.8, 0, false],
    [12, 3.8, 0, false],
    [22, 3.8, 0, true],
    // South inner road lamps
    [-32, 30, 0, true],
    [24, 30, 0, true],
    [40, 30, 0, false],
    // West & East avenues
    [-35, -8, -Math.PI / 2, false],
    [36, 12, Math.PI / 2, true],
    [36, -12, Math.PI / 2, false],
  ];

  lampCoords.forEach(([lx, lz, rot, withLight]) => {
    const lamp = new THREE.Group();
    lamp.position.set(lx, 0, lz);
    lamp.rotation.y = rot;

    const pole = new THREE.Mesh(lampPoleGeo, mats.metalWhite);
    pole.position.set(0, 1.9, 0);
    pole.castShadow = true;

    const arm = new THREE.Mesh(lampArmGeo, mats.metalWhite);
    arm.position.set(0, 3.75, 0.3);

    const bulb = new THREE.Mesh(lampBulbGeo, mats.lampBulbGlow);
    bulb.position.set(0, 3.6, 0.62);

    const sprite = new THREE.Sprite(glowSpriteMat);
    sprite.position.set(0, 3.6, 0.62);
    sprite.scale.set(3.2, 3.2, 1);
    env.lampGlowSprites.push(sprite);

    lamp.add(pole, arm, bulb, sprite);

    if (withLight && !isSoftwareGl) {
      const pt = new THREE.PointLight(0xffcb77, 0, 14, 1.7);
      pt.position.set(0, 3.4, 0.62);
      lamp.add(pt);
      env.lampLights.push({ light: pt, maxIntensity: 1.8 });
    }

    scene.add(lamp);
  });

  // =========================================================================
  // 8. ANIMATED LOW-POLY CARS ON THE MAIN HIGHWAY
  // =========================================================================
  const carColors = [0xef4444, 0x3b82f6, 0xf59e0b, 0x10b981];
  const carBodyGeo = trackGeo(new THREE.BoxGeometry(3.2, 0.95, 1.65));
  const carCabGeo = trackGeo(new THREE.BoxGeometry(1.75, 0.78, 1.45));
  const carWheelGeo = trackGeo(new THREE.CylinderGeometry(0.35, 0.35, 0.25, 8));
  carWheelGeo.rotateX(Math.PI / 2);

  for (let i = 0; i < 4; i++) {
    const car = new THREE.Group();
    const dir: 1 | -1 = i % 2 === 0 ? 1 : -1;
    const carMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: carColors[i],
        roughness: 0.45,
        metalness: 0.2,
        flatShading: true,
      })
    );
    const body = new THREE.Mesh(carBodyGeo, carMat);
    body.position.y = 0.62;
    body.castShadow = true;
    const cab = new THREE.Mesh(carCabGeo, mats.wallIvory);
    cab.position.set(-0.15 * dir, 1.42, 0);
    cab.castShadow = true;

    [
      [-0.95, -0.82],
      [0.95, -0.82],
      [-0.95, 0.82],
      [0.95, 0.82],
    ].forEach(([wx, wz]) => {
      const w = new THREE.Mesh(carWheelGeo, mats.asphaltRoad);
      w.position.set(wx, 0.35, wz);
      car.add(w);
    });

    // Headlights that glow at night!
    const headLightMesh = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.12, 0.22, 1.2)),
      mats.lampBulbGlow
    );
    headLightMesh.position.set(1.62 * dir, 0.65, 0);
    car.add(body, cab, headLightMesh);

    const laneZ = dir === 1 ? 51.8 : 47.2;
    car.position.set(-90 + i * 52, 0, laneZ);
    scene.add(car);
    env.cars.push({
      group: car,
      speed: 7 + i * 1.4,
      minX: -115,
      maxX: 115,
      dir,
    });
  }

  // =========================================================================
  // 9. DRIFTING LOW-POLY CLOUDS, SUN, MOON & NIGHT STARS
  // =========================================================================
  const cloudMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.9,
      metalness: 0.0,
      flatShading: true,
    })
  );
  const puffGeo = trackGeo(new THREE.DodecahedronGeometry(2.4, 0));
  for (let i = 0; i < 7; i++) {
    const cloud = new THREE.Group();
    const offsets: [number, number, number, number][] = [
      [0, 0, 0, 1.1],
      [-2.1, -0.4, 0.3, 0.82],
      [2.2, -0.3, -0.2, 0.88],
      [0.6, 0.5, 0.6, 0.72],
    ];
    offsets.forEach(([ox, oy, oz, sc]) => {
      const puff = new THREE.Mesh(puffGeo, cloudMat);
      puff.position.set(ox, oy, oz);
      puff.scale.setScalar(sc);
      cloud.add(puff);
    });
    const baseY = 36 + (i % 3) * 5;
    cloud.position.set(-95 + i * 32, baseY, -45 + (i % 4) * 26);
    scene.add(cloud);
    env.clouds.push({ group: cloud, speed: 0.8 + (i % 3) * 0.35, baseY });
  }

  // Celestial Sun & Moon
  env.sunMesh = new THREE.Mesh(
    trackGeo(new THREE.IcosahedronGeometry(4.2, 1)),
    trackMat(
      new THREE.MeshBasicMaterial({ color: 0xfde047 })
    )
  );
  scene.add(env.sunMesh);

  env.moonMesh = new THREE.Mesh(
    trackGeo(new THREE.IcosahedronGeometry(3.2, 1)),
    trackMat(
      new THREE.MeshBasicMaterial({ color: 0xf8fafc })
    )
  );
  scene.add(env.moonMesh);

  // Starfield for Night Mode
  const starCount = 320;
  const starPos = new Float32Array(starCount * 3);
  for (let i = 0; i < starCount; i++) {
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.random() * Math.PI * 0.44;
    const r = 175 + Math.random() * 25;
    starPos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    starPos[i * 3 + 1] = r * Math.cos(phi) + 12;
    starPos[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
  }
  const starGeo = trackGeo(new THREE.BufferGeometry());
  starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
  const starMat = trackMat(
    new THREE.PointsMaterial({
      color: 0xfef9c3,
      size: 1.4,
      transparent: true,
      opacity: 0,
      sizeAttenuation: true,
    })
  );
  env.stars = new THREE.Points(starGeo, starMat);
  scene.add(env.stars);

  return env;
}
