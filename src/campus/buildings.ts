import * as THREE from 'three';
import { CampusMaterialLibrary } from './materials';
import {
  createBannerSignTexture,
  createBasketballCourtTexture,
  createCollegeSignTexture,
} from './textures';

export interface AnimatedCampusParts {
  flagGeometry: THREE.BufferGeometry;
  flagBasePositions: Float32Array;
  cows: { group: THREE.Group; baseY: number; phase: number; baseRotY: number }[];
  nightLights: { light: THREE.PointLight; maxIntensity: number }[];
  interactables: THREE.Object3D[];
  disposables: (THREE.BufferGeometry | THREE.Material | THREE.Texture)[];
}

function tagLocation(group: THREE.Object3D, locationId: string, interactables: THREE.Object3D[]) {
  group.userData.locationId = locationId;
  group.traverse((child) => {
    if ((child as THREE.Mesh).isMesh) {
      child.castShadow = true;
      child.receiveShadow = true;
      child.userData.locationId = locationId;
    }
  });
  interactables.push(group);
}

function addWindowGrid(
  parent: THREE.Group,
  cols: number,
  rows: number,
  widthSpan: number,
  floorHeight: number,
  startY: number,
  zPos: number,
  winMat: THREE.Material,
  frameMat: THREE.Material,
  winGeo: THREE.BufferGeometry,
  frameGeo: THREE.BufferGeometry,
  rotY = 0
) {
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const t = cols === 1 ? 0 : c / (cols - 1) - 0.5;
      const x = t * widthSpan;
      const y = startY + r * floorHeight;

      const frame = new THREE.Mesh(frameGeo, frameMat);
      const glass = new THREE.Mesh(winGeo, winMat);
      if (rotY === 0) {
        frame.position.set(x, y, zPos);
        glass.position.set(x, y, zPos + 0.04);
      } else {
        frame.rotation.y = rotY;
        glass.rotation.y = rotY;
        const sign = rotY > 0 ? 1 : -1;
        frame.position.set(zPos, y, x);
        glass.position.set(zPos + sign * 0.04, y, x);
      }
      parent.add(frame, glass);
    }
  }
}

export function buildAllCampusBuildings(
  scene: THREE.Scene,
  mats: CampusMaterialLibrary,
  maxAnisotropy: number
): AnimatedCampusParts {
  const anim: AnimatedCampusParts = {
    flagGeometry: new THREE.BufferGeometry(),
    flagBasePositions: new Float32Array(0),
    cows: [],
    nightLights: [],
    interactables: [],
    disposables: [],
  };

  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    anim.disposables.push(g);
    return g;
  };
  const trackMat = <T extends THREE.Material>(m: T): T => {
    anim.disposables.push(m);
    return m;
  };
  const trackTex = <T extends THREE.Texture>(t: T): T => {
    anim.disposables.push(t);
    return t;
  };

  // Shared small geometries
  const winFrameGeo = trackGeo(new THREE.BoxGeometry(1.15, 1.35, 0.14));
  const winGlassGeo = trackGeo(new THREE.BoxGeometry(0.92, 1.12, 0.14));

  // =========================================================================
  // 1. FRONT ENTRANCE GATE, GUARDHOUSE & COLLEGE SIGN (SOUTH: Z ~ +41.5)
  // =========================================================================
  {
    const gateGroup = new THREE.Group();
    gateGroup.position.set(0, 0, 41.5);

    // Plaza base
    const plaza = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(20, 0.16, 7)),
      mats.concreteLight
    );
    plaza.position.set(0, 0.08, 0);
    gateGroup.add(plaza);

    // Two grand gate pillars
    const pillarGeo = trackGeo(new THREE.BoxGeometry(1.4, 5.2, 1.4));
    const capGeo = trackGeo(new THREE.ConeGeometry(1.3, 1.2, 4));
    [-5.8, 5.8].forEach((px) => {
      const p = new THREE.Mesh(pillarGeo, mats.wallCream);
      p.position.set(px, 2.6, 0);
      const cap = new THREE.Mesh(capGeo, mats.roofBlue);
      cap.position.set(px, 5.8, 0);
      cap.rotation.y = Math.PI / 4;
      const trim = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(1.65, 0.35, 1.65)),
        mats.goldAccent
      );
      trim.position.set(px, 5.15, 0);
      gateGroup.add(p, cap, trim);
    });

    // Overhead entrance arch beam
    const beam = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(13.2, 1.0, 1.1)),
      mats.roofDarkBlue
    );
    beam.position.set(0, 4.7, 0);
    const beamRoof = new THREE.Mesh(
      trackGeo(new THREE.ConeGeometry(7.2, 1.3, 4)),
      mats.roofBlue
    );
    beamRoof.scale.set(1.4, 1, 0.25);
    beamRoof.rotation.y = Math.PI / 4;
    beamRoof.position.set(0, 5.8, 0);
    gateGroup.add(beam, beamRoof);

    // Monumental School Name Sign in front-left/center of gate facing South (+Z)
    const signBase = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(13.4, 0.85, 1.2)),
      mats.concreteLight
    );
    signBase.position.set(0, 0.42, 2.3);
    const signBoard = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(12.6, 2.6, 0.45)),
      mats.wallCream
    );
    signBoard.position.set(0, 2.05, 2.3);

    const collegeSignTex = trackTex(createCollegeSignTexture(maxAnisotropy));
    const signFaceMat = trackMat(
      new THREE.MeshStandardMaterial({
        map: collegeSignTex,
        roughness: 0.45,
        metalness: 0.05,
        emissive: new THREE.Color(0xffffff),
        emissiveMap: collegeSignTex,
        emissiveIntensity: 0.08,
      })
    );
    mats.windowMaterials.push(signFaceMat);

    const signFace = new THREE.Mesh(
      trackGeo(new THREE.PlaneGeometry(12.2, 2.4)),
      signFaceMat
    );
    signFace.position.set(0, 2.05, 2.54);
    gateGroup.add(signBase, signBoard, signFace);

    // Flowerbeds flanking the sign
    [-7.6, 7.6].forEach((fx) => {
      const box = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(2.2, 0.55, 1.2)),
        mats.woodWarm
      );
      box.position.set(fx, 0.28, 2.3);
      const bush = new THREE.Mesh(
        trackGeo(new THREE.DodecahedronGeometry(0.75, 0)),
        mats.foliageLight
      );
      bush.position.set(fx, 0.85, 2.3);
      const flower = new THREE.Mesh(
        trackGeo(new THREE.DodecahedronGeometry(0.45, 0)),
        mats.roofCoral
      );
      flower.position.set(fx + 0.4, 1.0, 2.4);
      gateGroup.add(box, bush, flower);
    });

    // Guardhouse (ป้อมยาม) on left of entrance
    const guardBody = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(3.2, 2.6, 3.0)),
      mats.wallIvory
    );
    guardBody.position.set(-8.6, 1.3, -1.2);
    const guardRoof = new THREE.Mesh(
      trackGeo(new THREE.ConeGeometry(2.8, 1.2, 4)),
      mats.roofBlue
    );
    guardRoof.rotation.y = Math.PI / 4;
    guardRoof.position.set(-8.6, 3.2, -1.2);
    const guardWin = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(2.1, 1.1, 0.12)),
      mats.windowGlowWarm
    );
    guardWin.position.set(-8.6, 1.55, 0.31);
    gateGroup.add(guardBody, guardRoof, guardWin);

    // Gate spotlight at night
    const gateLight = new THREE.PointLight(0xffd27d, 0, 24, 1.5);
    gateLight.position.set(0, 5.2, 4.2);
    gateGroup.add(gateLight);
    anim.nightLights.push({ light: gateLight, maxIntensity: 2.8 });

    tagLocation(gateGroup, 'gate', anim.interactables);
    scene.add(gateGroup);
  }

  // =========================================================================
  // 2. PLUK RAK CAFE (ร้านกาแฟปลูกรักษ์ - FRONT RIGHT: X=+13.5, Z=+35)
  // =========================================================================
  {
    const cafe = new THREE.Group();
    cafe.position.set(13.5, 0, 35);

    // Wooden deck patio
    const deck = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(9.2, 0.25, 7.6)),
      mats.woodWarm
    );
    deck.position.set(0, 0.12, 0.5);
    cafe.add(deck);

    // Main cozy cafe building
    const body = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(6.2, 3.2, 4.6)),
      mats.wallCream
    );
    body.position.set(0, 1.85, -0.5);
    cafe.add(body);

    // Timber slats accent wall
    const timberAccent = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(6.35, 1.1, 4.75)),
      mats.woodDark
    );
    timberAccent.position.set(0, 0.78, -0.5);
    cafe.add(timberAccent);

    // Cute warm gabled roof
    const roof = new THREE.Mesh(
      trackGeo(new THREE.ConeGeometry(5.2, 2.2, 4)),
      mats.roofBrown
    );
    roof.rotation.y = Math.PI / 4;
    roof.scale.set(1.18, 1, 0.92);
    roof.position.set(0, 4.4, -0.5);
    cafe.add(roof);

    // Large glowing front glass windows
    const frontGlass = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(4.4, 1.8, 0.14)),
      mats.windowGlowWarm
    );
    frontGlass.position.set(0, 2.1, 1.82);
    const door = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(1.1, 2.1, 0.16)),
      mats.woodWarm
    );
    door.position.set(-2.1, 1.3, 1.82);
    cafe.add(frontGlass, door);

    // Signboard "ร้านกาแฟปลูกรักษ์"
    const cafeTex = trackTex(
      createBannerSignTexture(
        'ร้านกาแฟปลูกรักษ์',
        'PLUK RAK ECO CAFE',
        '#451a03',
        '#fef3c7',
        '#fbbf24',
        maxAnisotropy
      )
    );
    const cafeSignMat = trackMat(
      new THREE.MeshStandardMaterial({
        map: cafeTex,
        emissive: new THREE.Color(0xffffff),
        emissiveMap: cafeTex,
        emissiveIntensity: 0.1,
        roughness: 0.4,
      })
    );
    mats.windowMaterials.push(cafeSignMat);
    const cafeSign = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(4.2, 1.1, 0.18)),
      cafeSignMat
    );
    cafeSign.position.set(0, 3.65, 1.88);
    cafe.add(cafeSign);

    // Giant cute 3D coffee cup mascot on roof ridge!
    const cup = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.65, 0.48, 0.95, 12)),
      mats.wallIvory
    );
    cup.position.set(0, 5.75, -0.5);
    const cupRim = new THREE.Mesh(
      trackGeo(new THREE.TorusGeometry(0.65, 0.08, 8, 16)),
      mats.roofTerracotta
    );
    cupRim.rotation.x = Math.PI / 2;
    cupRim.position.set(0, 6.22, -0.5);
    const cupHandle = new THREE.Mesh(
      trackGeo(new THREE.TorusGeometry(0.28, 0.07, 8, 12, Math.PI)),
      mats.wallIvory
    );
    cupHandle.rotation.z = -Math.PI / 2;
    cupHandle.position.set(0.62, 5.75, -0.5);
    cafe.add(cup, cupRim, cupHandle);

    // Outdoor patio umbrellas & tables
    [-2.4, 2.4].forEach((ux, idx) => {
      const pole = new THREE.Mesh(
        trackGeo(new THREE.CylinderGeometry(0.06, 0.06, 2.2, 8)),
        mats.metalWhite
      );
      pole.position.set(ux, 1.35, 2.9);
      const table = new THREE.Mesh(
        trackGeo(new THREE.CylinderGeometry(0.65, 0.65, 0.12, 10)),
        mats.woodWarm
      );
      table.position.set(ux, 0.95, 2.9);
      const canopy = new THREE.Mesh(
        trackGeo(new THREE.ConeGeometry(1.3, 0.55, 6)),
        idx === 0 ? mats.roofTeal : mats.roofCoral
      );
      canopy.position.set(ux, 2.45, 2.9);
      cafe.add(pole, table, canopy);
    });

    const cafeLight = new THREE.PointLight(0xffb85c, 0, 18, 1.5);
    cafeLight.position.set(0, 3.2, 2.8);
    cafe.add(cafeLight);
    anim.nightLights.push({ light: cafeLight, maxIntensity: 2.6 });

    tagLocation(cafe, 'cafe', anim.interactables);
    scene.add(cafe);
  }

  // =========================================================================
  // 3. BUDDHA SHRINE & BOTANICAL PAVILION (FRONT LEFT: X=-22, Z=+35)
  // =========================================================================
  {
    const shrine = new THREE.Group();
    shrine.position.set(-22, 0, 35);

    const base = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(3.8, 4.4, 0.6, 8)),
      mats.wallIvory
    );
    base.position.set(0, 0.3, 0);
    const pedestal = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(1.4, 1.8, 1.2, 8)),
      mats.goldAccent
    );
    pedestal.position.set(0, 1.2, 0);

    // Low-poly golden Buddha silhouette (body + shoulders + head + ushnisha)
    const robe = new THREE.Mesh(
      trackGeo(new THREE.ConeGeometry(1.15, 1.7, 8)),
      mats.goldAccent
    );
    robe.position.set(0, 2.55, 0);
    const head = new THREE.Mesh(
      trackGeo(new THREE.DodecahedronGeometry(0.5, 1)),
      mats.goldAccent
    );
    head.position.set(0, 3.55, 0);
    const spire = new THREE.Mesh(
      trackGeo(new THREE.ConeGeometry(0.16, 0.45, 6)),
      mats.goldAccent
    );
    spire.position.set(0, 4.15, 0);

    // Thai pavilion canopy posts + roof
    const postGeo = trackGeo(new THREE.CylinderGeometry(0.14, 0.16, 4.2, 8));
    [
      [-2.4, -2.4],
      [2.4, -2.4],
      [-2.4, 2.4],
      [2.4, 2.4],
    ].forEach(([px, pz]) => {
      const post = new THREE.Mesh(postGeo, mats.wallCream);
      post.position.set(px, 2.4, pz);
      shrine.add(post);
    });
    const roof1 = new THREE.Mesh(
      trackGeo(new THREE.ConeGeometry(4.4, 1.6, 4)),
      mats.roofTerracotta
    );
    roof1.rotation.y = Math.PI / 4;
    roof1.position.set(0, 5.2, 0);
    const roof2 = new THREE.Mesh(
      trackGeo(new THREE.ConeGeometry(2.6, 1.5, 4)),
      mats.goldAccent
    );
    roof2.rotation.y = Math.PI / 4;
    roof2.position.set(0, 6.2, 0);

    shrine.add(base, pedestal, robe, head, spire, roof1, roof2);

    const shrineLight = new THREE.PointLight(0xffd166, 0, 15, 1.6);
    shrineLight.position.set(0, 4.2, 1.5);
    shrine.add(shrineLight);
    anim.nightLights.push({ light: shrineLight, maxIntensity: 2.0 });

    tagLocation(shrine, 'shrine', anim.interactables);
    scene.add(shrine);
  }

  // =========================================================================
  // 4. MAIN 3-STORY ACADEMIC BUILDING (BLUE ROOF) (CENTER: X=0, Z=-10)
  // =========================================================================
  {
    const mainBldg = new THREE.Group();
    mainBldg.position.set(0, 0, -10);

    // Raised marble/concrete terrace plinth
    const plinth = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(25.6, 0.55, 10.6)),
      mats.concreteLight
    );
    plinth.position.set(0, 0.28, 0);
    mainBldg.add(plinth);

    // Main 3-story structure
    const body = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(23.6, 8.8, 8.6)),
      mats.wallCream
    );
    body.position.set(0, 4.95, 0);
    mainBldg.add(body);

    // Floor cornice bands between 1st, 2nd, 3rd floors
    [3.4, 6.3, 9.2].forEach((yPos) => {
      const band = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(24.1, 0.28, 9.0)),
        mats.wallIvory
      );
      band.position.set(0, yPos, 0);
      mainBldg.add(band);
    });

    // Central Grand Portico / Lobby projection
    const portico = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(6.6, 9.1, 2.2)),
      mats.wallIvory
    );
    portico.position.set(0, 5.1, 4.8);
    mainBldg.add(portico);

    // Portico steps & columns
    const steps = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(7.2, 0.45, 2.2)),
      mats.concreteLight
    );
    steps.position.set(0, 0.22, 6.2);
    mainBldg.add(steps);

    [-2.4, -0.9, 0.9, 2.4].forEach((cx) => {
      const col = new THREE.Mesh(
        trackGeo(new THREE.CylinderGeometry(0.24, 0.28, 8.6, 10)),
        mats.wallIvory
      );
      col.position.set(cx, 4.85, 5.85);
      mainBldg.add(col);
    });

    // Iconic Sky-Blue Hipped & Gabled Roof (หลังคาสีฟ้า)
    const roofBase = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(6.8, 12.6, 3.2, 4)),
      mats.roofBlue
    );
    roofBase.rotation.y = Math.PI / 4;
    roofBase.scale.set(1.55, 1, 0.72);
    roofBase.position.set(0, 10.95, 0);
    mainBldg.add(roofBase);

    // Ridge beam & front gable over portico
    const ridge = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(15.2, 0.45, 0.65)),
      mats.roofDarkBlue
    );
    ridge.position.set(0, 12.6, 0);
    const porticoGable = new THREE.Mesh(
      trackGeo(new THREE.ConeGeometry(4.6, 2.3, 4)),
      mats.roofDarkBlue
    );
    porticoGable.rotation.y = Math.PI / 4;
    porticoGable.scale.set(1.1, 1, 0.85);
    porticoGable.position.set(0, 10.65, 4.2);
    mainBldg.add(ridge, porticoGable);

    // Clock / emblem on central portico pediment
    const emblem = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.75, 0.75, 0.2, 16)),
      mats.goldAccent
    );
    emblem.rotation.x = Math.PI / 2;
    emblem.position.set(0, 8.2, 5.96);
    mainBldg.add(emblem);

    // Windows across 3 floors (left wing, right wing, front & back)
    const leftCols = [-9.8, -7.8, -5.8];
    const rightCols = [5.8, 7.8, 9.8];
    [2.0, 4.85, 7.75].forEach((wy) => {
      [...leftCols, ...rightCols].forEach((wx) => {
        const fFront = new THREE.Mesh(winFrameGeo, mats.metalWhite);
        fFront.position.set(wx, wy, 4.32);
        const gFront = new THREE.Mesh(winGlassGeo, mats.windowGlowWarm);
        gFront.position.set(wx, wy, 4.36);

        const fBack = new THREE.Mesh(winFrameGeo, mats.metalWhite);
        fBack.position.set(wx, wy, -4.32);
        const gBack = new THREE.Mesh(winGlassGeo, mats.windowGlowCool);
        gBack.position.set(wx, wy, -4.36);

        mainBldg.add(fFront, gFront, fBack, gBack);
      });
    });

    // Side windows
    addWindowGrid(
      mainBldg,
      3,
      3,
      5.2,
      2.85,
      2.0,
      11.82,
      mats.windowGlowWarm,
      mats.metalWhite,
      winGlassGeo,
      winFrameGeo,
      Math.PI / 2
    );
    addWindowGrid(
      mainBldg,
      3,
      3,
      5.2,
      2.85,
      2.0,
      -11.82,
      mats.windowGlowWarm,
      mats.metalWhite,
      winGlassGeo,
      winFrameGeo,
      -Math.PI / 2
    );

    const mainLight = new THREE.PointLight(0xffcf70, 0, 32, 1.4);
    mainLight.position.set(0, 6.5, 8.5);
    mainBldg.add(mainLight);
    anim.nightLights.push({ light: mainLight, maxIntensity: 3.2 });

    tagLocation(mainBldg, 'main-building', anim.interactables);
    scene.add(mainBldg);
  }

  // =========================================================================
  // 5. NATIONAL FLAGPOLE & CENTRAL PLAZA (CENTER: X=0, Z=+6)
  // =========================================================================
  {
    const flagGroup = new THREE.Group();
    flagGroup.position.set(0, 0, 5.5);

    // 3-step octagonal pedestal
    const step1 = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(3.2, 3.6, 0.35, 8)),
      mats.concreteLight
    );
    step1.position.set(0, 0.18, 0);
    const step2 = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(2.2, 2.5, 0.4, 8)),
      mats.wallCream
    );
    step2.position.set(0, 0.55, 0);
    const step3 = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(1.1, 1.4, 0.5, 8)),
      mats.roofBlue
    );
    step3.position.set(0, 1.0, 0);

    // Tall chrome mast & golden finial
    const mast = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.11, 0.18, 12.2, 12)),
      mats.metalChrome
    );
    mast.position.set(0, 7.1, 0);
    const finial = new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(0.26, 12, 12)),
      mats.goldAccent
    );
    finial.position.set(0, 13.35, 0);

    flagGroup.add(step1, step2, step3, mast, finial);

    // Animated Thai Tricolor Flag (vertex colors across 5 horizontal bands!)
    const segX = 16;
    const segY = 6;
    const flagW = 3.2;
    const flagH = 2.1;
    const flagGeo = trackGeo(new THREE.PlaneGeometry(flagW, flagH, segX, segY));
    // Shift so left edge attaches to mast
    flagGeo.translate(flagW / 2 + 0.12, 0, 0);

    const posAttr = flagGeo.attributes.position;
    const colors = new Float32Array(posAttr.count * 3);
    const red = new THREE.Color(0xa51931);
    const white = new THREE.Color(0xf4f5f8);
    const blue = new THREE.Color(0x2d2a4a);

    for (let i = 0; i < posAttr.count; i++) {
      const y = posAttr.getY(i); // -flagH/2 to +flagH/2
      const normY = (y + flagH / 2) / flagH; // 0 (bottom) to 1 (top)
      let c = red;
      if (normY > 1 / 6 && normY <= 2 / 6) c = white;
      else if (normY > 2 / 6 && normY <= 4 / 6) c = blue;
      else if (normY > 4 / 6 && normY <= 5 / 6) c = white;
      colors[i * 3] = c.r;
      colors[i * 3 + 1] = c.g;
      colors[i * 3 + 2] = c.b;
    }
    flagGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    const flagMat = trackMat(
      new THREE.MeshStandardMaterial({
        vertexColors: true,
        side: THREE.DoubleSide,
        roughness: 0.65,
        metalness: 0.02,
      })
    );
    const flagMesh = new THREE.Mesh(flagGeo, flagMat);
    flagMesh.position.set(0, 11.9, 0);
    flagGroup.add(flagMesh);

    anim.flagGeometry = flagGeo;
    anim.flagBasePositions = new Float32Array(posAttr.array as Float32Array);

    tagLocation(flagGroup, 'flagpole', anim.interactables);
    scene.add(flagGroup);
  }

  // =========================================================================
  // 6. MULTIPURPOSE DOME "โดมดอยหลวง" (LEFT ZONE: X=-28, Z=+8.5)
  // =========================================================================
  {
    const dome = new THREE.Group();
    dome.position.set(-28, 0, 8.5);

    // Concrete activity floor
    const floor = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(16.5, 0.32, 13.5)),
      mats.concreteLight
    );
    floor.position.set(0, 0.16, 0);
    const innerCourt = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(14.5, 0.36, 11.2)),
      mats.roofTeal
    );
    innerCourt.position.set(0, 0.19, 0);
    dome.add(floor, innerCourt);

    // 6 Steel columns on each side
    const colGeo = trackGeo(new THREE.CylinderGeometry(0.22, 0.25, 5.2, 8));
    [-6.2, -3.1, 0, 3.1, 6.2].forEach((x) => {
      [-5.6, 5.6].forEach((z) => {
        const col = new THREE.Mesh(colGeo, mats.metalWhite);
        col.position.set(x, 2.6, z);
        dome.add(col);
      });
      // Curved arch truss rib
      const rib = new THREE.Mesh(
        trackGeo(new THREE.TorusGeometry(5.6, 0.18, 6, 18, Math.PI)),
        mats.metalWhite
      );
      rib.rotation.y = Math.PI / 2;
      rib.position.set(x, 4.9, 0);
      dome.add(rib);
    });

    // Curved arched dome canopy
    const canopyGeo = trackGeo(
      new THREE.CylinderGeometry(5.85, 5.85, 14.8, 16, 1, true, 0, Math.PI)
    );
    canopyGeo.rotateZ(Math.PI / 2);
    canopyGeo.rotateX(-Math.PI / 2);
    const canopyMat = trackMat(
      new THREE.MeshPhysicalMaterial({
        color: 0x38bdf8,
        roughness: 0.38,
        metalness: 0.08,
        side: THREE.DoubleSide,
        flatShading: true,
      })
    );
    const canopy = new THREE.Mesh(canopyGeo, canopyMat);
    canopy.position.set(0, 4.95, 0);
    dome.add(canopy);

    // Gable front signboard "โดมดอยหลวง"
    const domeTex = trackTex(
      createBannerSignTexture(
        'โดมอเนกประสงค์',
        'โดมดอยหลวง · MULTIPURPOSE DOME',
        '#0369a1',
        '#ffffff',
        '#7dd3fc',
        maxAnisotropy
      )
    );
    const domeSignMat = trackMat(
      new THREE.MeshStandardMaterial({
        map: domeTex,
        emissive: new THREE.Color(0xffffff),
        emissiveMap: domeTex,
        emissiveIntensity: 0.1,
        roughness: 0.4,
      })
    );
    mats.windowMaterials.push(domeSignMat);
    const domeSign = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(5.6, 1.3, 0.2)),
      domeSignMat
    );
    domeSign.position.set(0, 5.8, 5.85);
    dome.add(domeSign);

    const domeLight = new THREE.PointLight(0xfff1c9, 0, 26, 1.4);
    domeLight.position.set(0, 7.2, 0);
    dome.add(domeLight);
    anim.nightLights.push({ light: domeLight, maxIntensity: 3.4 });

    tagLocation(dome, 'dome', anim.interactables);
    scene.add(dome);
  }

  // =========================================================================
  // 7. OUTDOOR BASKETBALL COURT (LEFT ZONE: X=-28, Z=+24)
  // =========================================================================
  {
    const bball = new THREE.Group();
    bball.position.set(-28, 0, 24);

    const courtTex = trackTex(createBasketballCourtTexture(maxAnisotropy));
    const courtMat = trackMat(
      new THREE.MeshStandardMaterial({
        map: courtTex,
        roughness: 0.72,
        metalness: 0.04,
      })
    );
    const courtBase = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(16, 0.18, 9.2)),
      courtMat
    );
    courtBase.position.set(0, 0.09, 0);
    bball.add(courtBase);

    // Two detailed basketball hoops (East & West ends)
    [-7.1, 7.1].forEach((hx) => {
      const dir = hx < 0 ? 1 : -1;
      const pole = new THREE.Mesh(
        trackGeo(new THREE.CylinderGeometry(0.11, 0.14, 3.2, 8)),
        mats.metalWhite
      );
      pole.position.set(hx, 1.6, 0);
      const arm = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(0.9, 0.12, 0.12)),
        mats.metalWhite
      );
      arm.position.set(hx + dir * 0.4, 3.05, 0);
      const board = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(0.12, 1.15, 1.65)),
        mats.wallIvory
      );
      board.position.set(hx + dir * 0.85, 3.15, 0);
      const rim = new THREE.Mesh(
        trackGeo(new THREE.TorusGeometry(0.32, 0.045, 8, 14)),
        mats.roofCoral
      );
      rim.rotation.x = Math.PI / 2;
      rim.position.set(hx + dir * 1.15, 2.85, 0);
      bball.add(pole, arm, board, rim);
    });

    // Bleachers along south edge
    for (let i = 0; i < 3; i++) {
      const tier = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(10.5, 0.35, 0.75)),
        i % 2 === 0 ? mats.roofCoral : mats.wallCream
      );
      tier.position.set(0, 0.25 + i * 0.36, 5.2 + i * 0.65);
      bball.add(tier);
    }

    // 4 Corner court floodlight poles
    [
      [-7.8, -4.4],
      [7.8, -4.4],
      [-7.8, 4.4],
      [7.8, 4.4],
    ].forEach(([lx, lz]) => {
      const lPole = new THREE.Mesh(
        trackGeo(new THREE.CylinderGeometry(0.08, 0.1, 5.4, 6)),
        mats.metalWhite
      );
      lPole.position.set(lx, 2.7, lz);
      const bulb = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(0.65, 0.32, 0.4)),
        mats.lampBulbGlow
      );
      bulb.position.set(lx, 5.45, lz);
      bball.add(lPole, bulb);
    });

    const courtLight = new THREE.PointLight(0xfff3d6, 0, 22, 1.4);
    courtLight.position.set(0, 6.2, 0);
    bball.add(courtLight);
    anim.nightLights.push({ light: courtLight, maxIntensity: 2.8 });

    tagLocation(bball, 'basketball', anim.interactables);
    scene.add(bball);
  }

  // =========================================================================
  // 8. SCHOOL CANTEEN (โรงอาหาร - RIGHT ZONE: X=+27, Z=+18)
  // =========================================================================
  {
    const canteen = new THREE.Group();
    canteen.position.set(27, 0, 18);

    // Tile floor slab
    const floor = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(15.5, 0.32, 10.5)),
      mats.wallPeach
    );
    floor.position.set(0, 0.16, 0);
    canteen.add(floor);

    // Back kitchen/food stalls wall
    const stallsWall = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(14.6, 3.6, 2.4)),
      mats.wallCream
    );
    stallsWall.position.set(0, 1.95, -3.6);
    canteen.add(stallsWall);

    // Colorful stall awnings
    const stallColors = [mats.roofCoral, mats.roofTeal, mats.roofTerracotta, mats.roofBlue];
    for (let i = 0; i < 4; i++) {
      const awning = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(3.2, 0.22, 1.3)),
        stallColors[i]
      );
      awning.rotation.x = 0.25;
      awning.position.set(-5.1 + i * 3.4, 2.7, -2.0);
      canteen.add(awning);
    }

    // Open-air columns
    [-6.8, -2.3, 2.3, 6.8].forEach((cx) => {
      const col = new THREE.Mesh(
        trackGeo(new THREE.CylinderGeometry(0.18, 0.2, 4.1, 8)),
        mats.wallIvory
      );
      col.position.set(cx, 2.15, 4.4);
      canteen.add(col);
    });

    // Cheerful Coral-Orange Pitched Roof + Vent Monitor
    const roof = new THREE.Mesh(
      trackGeo(new THREE.ConeGeometry(10.2, 2.5, 4)),
      mats.roofCoral
    );
    roof.rotation.y = Math.PI / 4;
    roof.scale.set(1.22, 1, 0.85);
    roof.position.set(0, 5.2, 0);
    const roofVent = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(6.8, 0.8, 2.2)),
      mats.wallCream
    );
    roofVent.position.set(0, 5.8, 0);
    const ventCap = new THREE.Mesh(
      trackGeo(new THREE.ConeGeometry(4.5, 1.1, 4)),
      mats.roofTerracotta
    );
    ventCap.rotation.y = Math.PI / 4;
    ventCap.scale.set(1.3, 1, 0.45);
    ventCap.position.set(0, 6.55, 0);
    canteen.add(roof, roofVent, ventCap);

    // Canteen sign
    const canteenTex = trackTex(
      createBannerSignTexture(
        'โรงอาหารวิทยาลัย',
        'CANTEEN & FOOD COURT',
        '#c2410c',
        '#ffffff',
        '#fde047',
        maxAnisotropy
      )
    );
    const canteenSignMat = trackMat(
      new THREE.MeshStandardMaterial({
        map: canteenTex,
        emissive: new THREE.Color(0xffffff),
        emissiveMap: canteenTex,
        emissiveIntensity: 0.1,
        roughness: 0.4,
      })
    );
    mats.windowMaterials.push(canteenSignMat);
    const canteenSign = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(4.6, 1.1, 0.18)),
      canteenSignMat
    );
    canteenSign.position.set(0, 4.15, 4.85);
    canteen.add(canteenSign);

    // Rows of cute dining tables & glowing pendant bulbs
    const tableGeo = trackGeo(new THREE.BoxGeometry(2.1, 0.12, 1.0));
    const legGeo = trackGeo(new THREE.BoxGeometry(1.7, 0.65, 0.75));
    for (let tx = -4.5; tx <= 4.5; tx += 3.0) {
      for (let tz = -0.2; tz <= 2.6; tz += 2.2) {
        const tbl = new THREE.Mesh(tableGeo, mats.woodWarm);
        tbl.position.set(tx, 0.9, tz);
        const leg = new THREE.Mesh(legGeo, mats.metalWhite);
        leg.position.set(tx, 0.55, tz);
        canteen.add(tbl, leg);
      }
      const bulb = new THREE.Mesh(
        trackGeo(new THREE.SphereGeometry(0.22, 8, 8)),
        mats.lampBulbGlow
      );
      bulb.position.set(tx, 3.65, 1.2);
      canteen.add(bulb);
    }

    const canteenLight = new THREE.PointLight(0xffcc70, 0, 24, 1.4);
    canteenLight.position.set(0, 3.6, 1.5);
    canteen.add(canteenLight);
    anim.nightLights.push({ light: canteenLight, maxIntensity: 3.0 });

    tagLocation(canteen, 'canteen', anim.interactables);
    scene.add(canteen);
  }

  // =========================================================================
  // 9. AGRICULTURAL PLOTS & GREENHOUSES (แปลงเกษตร - RIGHT: X=+47, Z=+18)
  // =========================================================================
  {
    const agri = new THREE.Group();
    agri.position.set(47, 0, 18);

    // Raised soil plot rows (แปลงผัก)
    const bedGeo = trackGeo(new THREE.BoxGeometry(6.8, 0.28, 1.45));
    const cabbageGeo = trackGeo(new THREE.DodecahedronGeometry(0.32, 0));
    const flowerGeo = trackGeo(new THREE.DodecahedronGeometry(0.24, 0));
    for (let row = 0; row < 5; row++) {
      const z = -6.5 + row * 2.3;
      const bed = new THREE.Mesh(bedGeo, mats.soilDark);
      bed.position.set(-2.4, 0.14, z);
      agri.add(bed);

      for (let col = -2.6; col <= 2.6; col += 0.95) {
        const crop = new THREE.Mesh(
          row % 2 === 0 ? cabbageGeo : flowerGeo,
          row === 2 ? mats.goldAccent : row % 2 === 0 ? mats.foliageLight : mats.foliageDark
        );
        crop.position.set(-2.4 + col, 0.45, z);
        agri.add(crop);
      }
    }

    // Two arched Greenhouses (โรงเรือนปลูกพืช)
    [4.6, 4.6].forEach((gx, idx) => {
      const gz = idx === 0 ? -4.2 : 1.4;
      const ghBase = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(5.6, 0.45, 4.0)),
        mats.concreteLight
      );
      ghBase.position.set(gx, 0.22, gz);

      const archGeo = trackGeo(
        new THREE.CylinderGeometry(2.0, 2.0, 5.4, 12, 1, false, 0, Math.PI)
      );
      archGeo.rotateZ(Math.PI / 2);
      archGeo.rotateX(-Math.PI / 2);
      const ghGlass = new THREE.Mesh(archGeo, mats.greenhouseGlass);
      ghGlass.position.set(gx, 1.15, gz);

      const ghWalls = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(5.4, 1.0, 3.9)),
        mats.greenhouseGlass
      );
      ghWalls.position.set(gx, 0.75, gz);
      agri.add(ghBase, ghWalls, ghGlass);
    });

    // Sufficiency Economy Learning Pavilion (ศูนย์เรียนรู้เศรษฐกิจพอเพียง)
    const pavFloor = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(6.4, 0.35, 4.8)),
      mats.woodWarm
    );
    pavFloor.position.set(0, 0.18, 7.6);
    const pavRoof = new THREE.Mesh(
      trackGeo(new THREE.ConeGeometry(4.8, 1.9, 4)),
      mats.roofTerracotta
    );
    pavRoof.rotation.y = Math.PI / 4;
    pavRoof.scale.set(1.15, 1, 0.9);
    pavRoof.position.set(0, 3.8, 7.6);
    [-2.4, 2.4].forEach((px) => {
      [-1.8, 1.8].forEach((pz) => {
        const post = new THREE.Mesh(
          trackGeo(new THREE.CylinderGeometry(0.14, 0.16, 2.9, 8)),
          mats.woodDark
        );
        post.position.set(px, 1.6, 7.6 + pz);
        agri.add(post);
      });
    });
    agri.add(pavFloor, pavRoof);

    const ghLight = new THREE.PointLight(0x86efac, 0, 20, 1.5);
    ghLight.position.set(4.6, 2.2, -1.4);
    agri.add(ghLight);
    anim.nightLights.push({ light: ghLight, maxIntensity: 2.2 });

    tagLocation(agri, 'agri-plots', anim.interactables);
    scene.add(agri);
  }

  // =========================================================================
  // 10. LIVESTOCK FARM - RED BARN & COWS (NORTH-RIGHT: X=+22, Z=-34)
  // =========================================================================
  {
    const farm = new THREE.Group();
    farm.position.set(22, 0, -34);

    // Classic Red Barn (ฟาร์มวัว)
    const barnBody = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(8.2, 4.4, 6.2)),
      mats.roofRed
    );
    barnBody.position.set(-2.5, 2.2, 0);
    const barnRoof = new THREE.Mesh(
      trackGeo(new THREE.ConeGeometry(6.4, 2.8, 4)),
      mats.wallIvory
    );
    barnRoof.rotation.y = Math.PI / 4;
    barnRoof.scale.set(1.15, 1, 0.9);
    barnRoof.position.set(-2.5, 5.7, 0);

    // White X barn door
    const doorBg = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(2.6, 2.9, 0.18)),
      mats.wallCream
    );
    doorBg.position.set(-2.5, 1.45, 3.12);
    // Silo next to barn
    const silo = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(1.4, 1.4, 6.4, 12)),
      mats.metalChrome
    );
    silo.position.set(3.2, 3.2, -1.2);
    const siloCap = new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(1.4, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2)),
      mats.roofRed
    );
    siloCap.position.set(3.2, 6.4, -1.2);
    farm.add(barnBody, barnRoof, doorBg, silo, siloCap);

    // Wooden pasture fence
    const fenceRailGeo = trackGeo(new THREE.BoxGeometry(14, 0.14, 0.14));
    [0.55, 1.0].forEach((fy) => {
      const fFront = new THREE.Mesh(fenceRailGeo, mats.woodWarm);
      fFront.position.set(3.5, fy, 6.5);
      const fBack = new THREE.Mesh(fenceRailGeo, mats.woodWarm);
      fBack.position.set(3.5, fy, -3.5);
      farm.add(fFront, fBack);
    });

    // Cute Low-Poly Cows grazing!
    const cowPositions: [number, number, number][] = [
      [5.5, 2.8, 0.4],
      [8.2, 4.4, -0.8],
      [7.1, 0.6, 2.1],
    ];
    const cowBodyGeo = trackGeo(new THREE.BoxGeometry(1.3, 0.75, 0.75));
    const cowHeadGeo = trackGeo(new THREE.BoxGeometry(0.5, 0.5, 0.55));
    const cowSpotGeo = trackGeo(new THREE.BoxGeometry(0.5, 0.45, 0.78));
    const cowLegGeo = trackGeo(new THREE.BoxGeometry(0.16, 0.45, 0.16));
    const blackMat = trackMat(
      new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.85, flatShading: true })
    );

    cowPositions.forEach(([cx, cz, rot], idx) => {
      const cow = new THREE.Group();
      cow.position.set(cx, 0, cz);
      cow.rotation.y = rot;

      const torso = new THREE.Mesh(cowBodyGeo, mats.wallIvory);
      torso.position.set(0, 0.72, 0);
      const spot = new THREE.Mesh(cowSpotGeo, blackMat);
      spot.position.set(-0.15, 0.78, 0);
      const head = new THREE.Mesh(cowHeadGeo, mats.wallIvory);
      head.position.set(0.75, 0.92, 0);
      [
        [-0.4, -0.22],
        [0.4, -0.22],
        [-0.4, 0.22],
        [0.4, 0.22],
      ].forEach(([lx, lz]) => {
        const leg = new THREE.Mesh(cowLegGeo, mats.wallIvory);
        leg.position.set(lx, 0.22, lz);
        cow.add(leg);
      });
      cow.add(torso, spot, head);
      farm.add(cow);
      anim.cows.push({ group: cow, baseY: 0, phase: idx * 2.1, baseRotY: rot });
    });

    const barnLight = new THREE.PointLight(0xffd080, 0, 18, 1.5);
    barnLight.position.set(-2.5, 3.8, 4.2);
    farm.add(barnLight);
    anim.nightLights.push({ light: barnLight, maxIntensity: 2.2 });

    tagLocation(farm, 'livestock', anim.interactables);
    scene.add(farm);
  }

  // =========================================================================
  // 11. SUPPORTING MAP LANDMARKS (Library, Auditorium, Mechanics, Dorms, Houses)
  // =========================================================================

  // A) Library (อาคารวิทยบริการ - Center-Right: X=+19, Z=-16)
  {
    const lib = new THREE.Group();
    lib.position.set(19, 0, -16);
    const body = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(10.5, 5.4, 6.2)),
      mats.wallPink
    );
    body.position.set(0, 2.7, 0);
    const roof = new THREE.Mesh(
      trackGeo(new THREE.ConeGeometry(8.2, 2.2, 4)),
      mats.roofTerracotta
    );
    roof.rotation.y = Math.PI / 4;
    roof.scale.set(1.15, 1, 0.75);
    roof.position.set(0, 6.5, 0);
    lib.add(body, roof);
    addWindowGrid(lib, 4, 2, 7.2, 2.3, 1.65, 3.12, mats.windowGlowCool, mats.metalWhite, winGlassGeo, winFrameGeo);
    tagLocation(lib, 'library', anim.interactables);
    scene.add(lib);
  }

  // B) Auditorium (หอประชุมคำมอกหลวง - Left: X=-46, Z=+6)
  {
    const aud = new THREE.Group();
    aud.position.set(-46, 0, 6);
    const body = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(11.5, 5.2, 8.6)),
      mats.wallPeach
    );
    body.position.set(0, 2.6, 0);
    const roof = new THREE.Mesh(
      trackGeo(new THREE.ConeGeometry(8.8, 2.8, 4)),
      mats.roofTerracotta
    );
    roof.rotation.y = Math.PI / 4;
    roof.scale.set(1.15, 1, 0.88);
    roof.position.set(0, 6.6, 0);
    const portico = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(4.2, 4.0, 1.5)),
      mats.wallCream
    );
    portico.position.set(0, 2.0, 4.8);
    aud.add(body, roof, portico);
    addWindowGrid(aud, 4, 1, 7.8, 2.0, 2.6, 4.32, mats.windowGlowWarm, mats.metalWhite, winGlassGeo, winFrameGeo);
    tagLocation(aud, 'auditorium', anim.interactables);
    scene.add(aud);
  }

  // C) Agricultural Mechanics & Fix-It (ช่างกลเกษตร - Left-Back: X=-44, Z=-15)
  {
    const mech = new THREE.Group();
    mech.position.set(-44, 0, -15);
    const body = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(13.0, 4.6, 7.2)),
      mats.wallIvory
    );
    body.position.set(0, 2.3, 0);
    const roof = new THREE.Mesh(
      trackGeo(new THREE.ConeGeometry(9.6, 2.2, 4)),
      mats.roofRed
    );
    roof.rotation.y = Math.PI / 4;
    roof.scale.set(1.22, 1, 0.72);
    roof.position.set(0, 5.7, 0);
    // 3 Workshop garage bays
    [-3.8, 0, 3.8].forEach((bx) => {
      const bay = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(2.6, 2.9, 0.2)),
        mats.asphaltRoad
      );
      bay.position.set(bx, 1.45, 3.62);
      mech.add(bay);
    });
    // Cute low-poly green tractor parked outside!
    const tractorBody = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(2.1, 1.1, 1.2)),
      mats.foliageDark
    );
    tractorBody.position.set(4.5, 0.85, 5.4);
    const tractorCab = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(1.0, 1.1, 1.1)),
      mats.windowGlowCool
    );
    tractorCab.position.set(4.1, 1.65, 5.4);
    const wheelGeo = trackGeo(new THREE.CylinderGeometry(0.55, 0.55, 0.35, 10));
    wheelGeo.rotateX(Math.PI / 2);
    [
      [3.9, 6.05],
      [3.9, 4.75],
    ].forEach(([wx, wz]) => {
      const w = new THREE.Mesh(wheelGeo, mats.asphaltRoad);
      w.position.set(wx, 0.55, wz);
      mech.add(w);
    });
    mech.add(body, roof, tractorBody, tractorCab);
    tagLocation(mech, 'mechanics', anim.interactables);
    scene.add(mech);
  }

  // D) Plant Science Pavilions (อาคารแผนกวิชาพืชศาสตร์ - Center-South: X=-2, Z=+25.5)
  {
    const plantBldg = new THREE.Group();
    plantBldg.position.set(-2, 0, 26.5);
    [-6.2, 0, 6.2].forEach((px) => {
      const pav = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(5.2, 2.8, 3.6)),
        mats.wallCream
      );
      pav.position.set(px, 1.4, 0);
      const r = new THREE.Mesh(
        trackGeo(new THREE.ConeGeometry(4.0, 1.4, 4)),
        mats.roofTerracotta
      );
      r.rotation.y = Math.PI / 4;
      r.scale.set(1.1, 1, 0.85);
      r.position.set(px, 3.5, 0);
      const w = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(2.8, 1.1, 0.14)),
        mats.windowGlowWarm
      );
      w.position.set(px, 1.5, 1.82);
      plantBldg.add(pav, r, w);
    });
    plantBldg.traverse((c) => {
      if ((c as THREE.Mesh).isMesh) {
        c.castShadow = true;
        c.receiveShadow = true;
      }
    });
    scene.add(plantBldg);
  }

  // E) Dormitories & Teacher Cottages (หอชายอินทนิล, หอหญิงสารภี, บ้านพักครู)
  const houseBodyGeo = trackGeo(new THREE.BoxGeometry(3.4, 2.2, 3.0));
  const houseRoofGeo = trackGeo(new THREE.ConeGeometry(2.8, 1.4, 4));
  houseRoofGeo.rotateY(Math.PI / 4);
  const houseWinGeo = trackGeo(new THREE.BoxGeometry(1.3, 0.9, 0.14));

  const spawnCottage = (x: number, z: number, rotY = 0, wallMat = mats.wallYellow, roofMat = mats.roofTerracotta) => {
    const h = new THREE.Group();
    h.position.set(x, 0, z);
    h.rotation.y = rotY;
    const b = new THREE.Mesh(houseBodyGeo, wallMat);
    b.position.y = 1.1;
    const r = new THREE.Mesh(houseRoofGeo, roofMat);
    r.position.y = 2.9;
    const w = new THREE.Mesh(houseWinGeo, mats.windowGlowWarm);
    w.position.set(0, 1.2, 1.52);
    h.add(b, r, w);
    h.traverse((c) => {
      if ((c as THREE.Mesh).isMesh) {
        c.castShadow = true;
        c.receiveShadow = true;
      }
    });
    scene.add(h);
  };

  // หอชายอินทนิล (East border dorm row from map)
  for (let z = -22; z <= 22; z += 7.5) {
    spawnCottage(60, z, -Math.PI / 2, mats.wallYellow, mats.roofTerracotta);
  }
  // หอหญิงสารภี (North-West diagonal dorm row from map)
  for (let i = 0; i < 5; i++) {
    spawnCottage(-58 + i * 5.2, -36 + i * 2.2, 0.35, mats.wallYellow, mats.roofCoral);
  }
  // บ้านพักครู (West residential cottages)
  for (let i = 0; i < 4; i++) {
    spawnCottage(-56 + i * 5.4, 22, 0, mats.wallPeach, mats.roofTerracotta);
  }

  // F) Large Pond Interactive Anchor (สระน้ำใหญ่ - East-Center: X=+32, Z=-3)
  {
    const pondAnchor = new THREE.Group();
    pondAnchor.position.set(32, 0, -3);
    // Cute wooden waterfront pavilion beside the big pond
    const dock = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(4.6, 0.25, 4.6)),
      mats.woodWarm
    );
    dock.position.set(0, 0.25, 0);
    [-1.8, 1.8].forEach((px) => {
      [-1.8, 1.8].forEach((pz) => {
        const post = new THREE.Mesh(
          trackGeo(new THREE.CylinderGeometry(0.1, 0.12, 2.5, 6)),
          mats.woodDark
        );
        post.position.set(px, 1.4, pz);
        pondAnchor.add(post);
      });
    });
    const roof = new THREE.Mesh(
      trackGeo(new THREE.ConeGeometry(3.6, 1.4, 4)),
      mats.roofBlue
    );
    roof.rotation.y = Math.PI / 4;
    roof.position.set(0, 3.3, 0);
    const bulb = new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(0.2, 8, 8)),
      mats.lampBulbGlow
    );
    bulb.position.set(0, 2.45, 0);
    pondAnchor.add(dock, roof, bulb);
    tagLocation(pondAnchor, 'pond', anim.interactables);
    scene.add(pondAnchor);
  }

  return anim;
}
