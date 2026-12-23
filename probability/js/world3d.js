// =========================================================================
// ProbBlox Academy — 3D Roblox-Style World Engine (Three.js)
// 8 Floating Studded Islands, Obby Bridges, Avatar + Cosmetics + Pets,
// and 8 Live Animated 3D Probability Machines
// =========================================================================

import * as THREE from 'three';
import {
  createStudTexture,
  createFaceTexture,
  createDieFaceTexture,
  createCoinFaceTexture,
  createSignSprite
} from './textures.js';
import { SHOP_ITEMS } from './storage.js';
import { sfx } from './audio.js';

const ISLAND_SPACING = 34;

export class ProbBloxWorld {
  constructor(container, worldsData, callbacks) {
    this.container = container;
    this.worldsData = worldsData;
    this.callbacks = callbacks; // { onCoinPickup, onEnterWorld, onInteractNPC, onNearWorld }

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x5ec8ff);
    this.scene.fog = new THREE.FogExp2(0x7dd3fc, 0.0052);

    this.camera = new THREE.PerspectiveCamera(
      56,
      container.clientWidth / container.clientHeight,
      0.1,
      450
    );

    this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    this.renderer.setSize(container.clientWidth, container.clientHeight);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.08;
    container.appendChild(this.renderer.domElement);

    // State
    this.clock = new THREE.Clock();
    this.elapsed = 0;
    this.islands = [];
    this.bridges = [];
    this.platforms = []; // { minX, maxX, minZ, maxZ, y, unlockedWorldId }
    this.coins = [];
    this.particles = [];
    this.clouds = [];
    this.machines = {};
    this.unlockedCheck = () => true;

    // Player physics & controls
    this.keys = {};
    this.touchDir = { x: 0, z: 0 };
    this.playerPos = new THREE.Vector3(0, 1.5, 4);
    this.playerVel = new THREE.Vector3();
    this.playerYaw = Math.PI;
    this.onGround = true;
    this.currentWorldId = 0;
    this.nearInteractable = null;
    this.inputPaused = false;

    // Camera orbit
    this.camYaw = 0;
    this.camPitch = 0.42;
    this.camDist = 14.5;
    this.isDragging = false;
    this.dragMoved = false;
    this.lastPointer = { x: 0, y: 0 };
    this.labFocusTarget = null; // { pos, lookAt } when 3D lab drawer is open

    // Raycaster for clicking islands/NPCs
    this.raycaster = new THREE.Raycaster();
    this.clickableTargets = [];

    // Pet & Trail
    this.petGroup = null;
    this.petPos = new THREE.Vector3(1.8, 2.2, 5.2);
    this.trailTimer = 0;
    this.equipped = { outfit: 'outfit_pink', hat: 'hat_none', accessory: 'acc_none', pet: 'pet_none', trail: 'trail_none' };

    this.setupLights();
    this.setupEnvironment();
    this.buildArchipelago();
    this.buildAvatar();
    this.bindEvents();
    this.animate();
  }

  setUnlockedChecker(fn) {
    this.unlockedCheck = fn;
    this.refreshBridgeLocks();
  }

  setInputPaused(paused) {
    this.inputPaused = paused;
    if (paused) this.keys = {};
  }

  setupLights() {
    const hemi = new THREE.HemisphereLight(0xe0f2fe, 0x3b82f6, 0.9);
    this.scene.add(hemi);

    const sun = new THREE.DirectionalLight(0xfffbeb, 1.35);
    sun.position.set(55, 95, 45);
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    sun.shadow.camera.near = 10;
    sun.shadow.camera.far = 320;
    const d = 140;
    sun.shadow.camera.left = -d;
    sun.shadow.camera.right = d;
    sun.shadow.camera.top = d;
    sun.shadow.camera.bottom = -d;
    sun.shadow.bias = -0.0005;
    this.scene.add(sun);
  }

  setupEnvironment() {
    // Distant sparkling water/cloud sea below the floating islands
    const seaGeo = new THREE.PlaneGeometry(900, 900);
    const seaMat = new THREE.MeshStandardMaterial({
      color: 0x0284c7,
      roughness: 0.28,
      metalness: 0.15,
      transparent: true,
      opacity: 0.65
    });
    const sea = new THREE.Mesh(seaGeo, seaMat);
    sea.rotation.x = -Math.PI / 2;
    sea.position.y = -22;
    this.scene.add(sea);

    // Blocky Roblox Clouds
    const cloudMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.85 });
    for (let i = 0; i < 34; i++) {
      const grp = new THREE.Group();
      const blocks = 2 + Math.floor(Math.random() * 3);
      for (let b = 0; b < blocks; b++) {
        const m = new THREE.Mesh(
          new THREE.BoxGeometry(4 + Math.random() * 6, 1.8 + Math.random() * 1.4, 3.5 + Math.random() * 4),
          cloudMat
        );
        m.position.set((b - 1) * 3.2, Math.random() * 0.7, (Math.random() - 0.5) * 2.5);
        grp.add(m);
      }
      // Keep high clouds well above the highest island (World 8 ~ y=18),
      // and place lower scenic clouds strictly outside the archipelago corridor (|x| > 48)
      const isSideCloud = i % 3 === 0;
      const sideSign = i % 2 === 0 ? 1 : -1;
      const cx = isSideCloud
        ? sideSign * (48 + Math.random() * 70)
        : (Math.random() - 0.5) * 260;
      const cy = isSideCloud
        ? 4 + Math.random() * 14
        : 32 + Math.random() * 20;
      grp.position.set(
        cx,
        cy,
        -10 - Math.random() * 290
      );
      grp.userData.speed = 0.4 + Math.random() * 0.7;
      grp.userData.isSideCloud = isSideCloud;
      this.scene.add(grp);
      this.clouds.push(grp);
    }
  }

  getIslandPosition(index) {
    // Gentle winding S-curve ascending gently like a classic Roblox sky obby!
    const x = Math.sin(index * 0.92) * 18;
    const y = index * 1.6;
    const z = -index * ISLAND_SPACING;
    return new THREE.Vector3(x, y, z);
  }

  buildArchipelago() {
    this.worldsData.forEach((w, idx) => {
      const center = this.getIslandPosition(idx);
      this.buildIsland(w, center);
      if (idx < this.worldsData.length - 1) {
        const nextCenter = this.getIslandPosition(idx + 1);
        this.buildObbyBridge(idx, idx + 1, center, nextCenter);
      }
    });
  }

  buildIsland(world, center) {
    const grp = new THREE.Group();
    grp.position.copy(center);

    const W = 20;
    const D = 20;
    const H = 2.2;

    // Top studded Roblox deck
    const topTex = createStudTexture(world.islandColor, 8, 8);
    const sideMat = new THREE.MeshStandardMaterial({ color: world.islandColor, roughness: 0.4 });
    const topMat = new THREE.MeshStandardMaterial({ map: topTex, roughness: 0.35 });
    const deck = new THREE.Mesh(
      new THREE.BoxGeometry(W, H, D),
      [sideMat, sideMat, topMat, sideMat, sideMat, sideMat]
    );
    deck.position.y = -H / 2;
    deck.receiveShadow = true;
    deck.castShadow = true;
    deck.userData = { clickType: 'island', worldId: world.id };
    grp.add(deck);
    this.clickableTargets.push(deck);

    // Chunky floating island underside layers (Roblox rock/stud base)
    const under1 = new THREE.Mesh(
      new THREE.BoxGeometry(W - 3.5, 2.2, D - 3.5),
      new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.7 })
    );
    under1.position.y = -H - 1.1;
    grp.add(under1);

    const under2 = new THREE.Mesh(
      new THREE.BoxGeometry(W - 8.5, 2.4, D - 8.5),
      new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.75 })
    );
    under2.position.y = -H - 3.3;
    grp.add(under2);

    // Glowing neon trim border around island edge
    const trimMat = new THREE.MeshStandardMaterial({
      color: world.accentColor,
      emissive: world.accentColor,
      emissiveIntensity: 0.45,
      roughness: 0.25
    });
    const trimEdges = [
      [W + 0.3, 0.35, 0.4, 0, 0.12, D / 2],
      [W + 0.3, 0.35, 0.4, 0, 0.12, -D / 2],
      [0.4, 0.35, D + 0.3, W / 2, 0.12, 0],
      [0.4, 0.35, D + 0.3, -W / 2, 0.12, 0]
    ];
    for (const [bw, bh, bd, bx, by, bz] of trimEdges) {
      const bar = new THREE.Mesh(new THREE.BoxGeometry(bw, bh, bd), trimMat);
      bar.position.set(bx, by, bz);
      grp.add(bar);
    }

    // Island Billboard Name Sign (shown when viewing from afar; hidden on current island to avoid duplicating HUD banner)
    const sign = createSignSprite(
      `${world.emoji} ${world.id + 1}. ${world.name}`,
      world.grade,
      '#' + new THREE.Color(world.accentColor).getHexString()
    );
    sign.scale.set(5.6, 1.75, 1);
    sign.position.set(0, 8.2, -5.5);
    grp.add(sign);

    // Blocky thematic corner decorations (trees, lollipops, crystals, towers)
    this.addIslandDecor(grp, world);

    // Friendly Blocky NPC Guide on the right front
    const npcPosLocal = new THREE.Vector3(5.2, 0, 3.2);
    const npc = this.createNPC(world);
    npc.position.copy(npcPosLocal);
    npc.rotation.y = -0.5;
    grp.add(npc);

    // Glowing Interaction Pad in front of NPC & Machine
    const pad = new THREE.Mesh(
      new THREE.CylinderGeometry(2.1, 2.2, 0.22, 24),
      new THREE.MeshStandardMaterial({
        color: 0x38bdf8,
        emissive: 0x0ea5e9,
        emissiveIntensity: 0.55,
        roughness: 0.2
      })
    );
    pad.position.set(0, 0.12, 2.2);
    pad.userData = { clickType: 'npc', worldId: world.id };
    grp.add(pad);
    this.clickableTargets.push(pad);

    // Signature Animated 3D Probability Machine!
    const machinePosLocal = new THREE.Vector3(-1.2, 0, -3.4);
    const machineObj = this.buildProbabilityMachine(world, grp, machinePosLocal, center);
    this.machines[world.id] = machineObj;

    // Collectible floating Probux gems on the island corners
    const coinOffsets = [
      [-7, 1.3, 6.5],
      [7, 1.3, -6.5],
      [-7.2, 1.3, -6.5]
    ];
    coinOffsets.forEach(([cx, cy, cz]) => {
      this.spawnCoin(new THREE.Vector3(center.x + cx, center.y + cy, center.z + cz), world.id);
    });

    this.scene.add(grp);
    this.islands.push({
      id: world.id,
      world,
      center,
      group: grp,
      sign,
      npc,
      pad,
      machineWorldPos: center.clone().add(machinePosLocal)
    });

    // Register walkable platform collision box
    this.platforms.push({
      minX: center.x - W / 2 - 0.3,
      maxX: center.x + W / 2 + 0.3,
      minZ: center.z - D / 2 - 0.3,
      maxZ: center.z + D / 2 + 0.3,
      y: center.y,
      worldId: world.id,
      unlockedWorldId: world.id
    });
  }

  addIslandDecor(grp, world) {
    const corners = [
      [-7.8, -7.8],
      [7.8, -7.8],
      [-7.8, 7.6],
      [7.8, 7.6]
    ];
    corners.forEach(([x, z], i) => {
      if (world.machineType === 'spinner' || world.machineType === 'tree') {
        // Classic Roblox blocky tree
        const trunk = new THREE.Mesh(
          new THREE.BoxGeometry(1.1, 3.2, 1.1),
          new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.8 })
        );
        trunk.position.set(x, 1.6, z);
        trunk.castShadow = true;
        grp.add(trunk);

        const leaves = new THREE.Mesh(
          new THREE.BoxGeometry(3.2, 2.6, 3.2),
          new THREE.MeshStandardMaterial({ map: createStudTexture(world.machineType === 'tree' ? 0x059669 : 0x16a34a, 2, 2) })
        );
        leaves.position.set(x, 4.1, z);
        leaves.castShadow = true;
        grp.add(leaves);
      } else if (world.machineType === 'gumball') {
        // Giant blocky candy lollipop
        const stick = new THREE.Mesh(
          new THREE.CylinderGeometry(0.2, 0.2, 3.6, 8),
          new THREE.MeshStandardMaterial({ color: 0xffffff })
        );
        stick.position.set(x, 1.8, z);
        grp.add(stick);
        const candyColors = [0xef4444, 0x3b82f6, 0xfacc15, 0xa855f7];
        const candy = new THREE.Mesh(
          new THREE.CylinderGeometry(1.3, 1.3, 0.6, 16),
          new THREE.MeshStandardMaterial({ color: candyColors[i % 4], roughness: 0.25 })
        );
        candy.rotation.x = Math.PI / 2;
        candy.position.set(x, 3.8, z);
        grp.add(candy);
      } else if (world.machineType === 'venn') {
        // Glowing Amethyst / Sapphire Crystals
        const crys = new THREE.Mesh(
          new THREE.OctahedronGeometry(1.4, 0),
          new THREE.MeshStandardMaterial({
            color: i % 2 === 0 ? 0x38bdf8 : 0xf472b6,
            emissive: i % 2 === 0 ? 0x0284c7 : 0xdb2777,
            emissiveIntensity: 0.4,
            roughness: 0.15
          })
        );
        crys.scale.set(0.8, 1.7, 0.8);
        crys.position.set(x, 1.8, z);
        grp.add(crys);
      } else {
        // Glowing Roblox Stud Pillars / Lanterns
        const pillar = new THREE.Mesh(
          new THREE.BoxGeometry(1.3, 3.4, 1.3),
          new THREE.MeshStandardMaterial({ map: createStudTexture(world.trimColor, 1, 2) })
        );
        pillar.position.set(x, 1.7, z);
        pillar.castShadow = true;
        grp.add(pillar);

        const lamp = new THREE.Mesh(
          new THREE.BoxGeometry(1.5, 0.9, 1.5),
          new THREE.MeshStandardMaterial({
            color: world.accentColor,
            emissive: world.accentColor,
            emissiveIntensity: 0.75
          })
        );
        lamp.position.set(x, 3.8, z);
        grp.add(lamp);
      }
    });
  }

  createNPC(world) {
    const npc = new THREE.Group();
    const torsoColor = world.accentColor;
    const legMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.45 });
    const torsoMat = new THREE.MeshStandardMaterial({ color: torsoColor, roughness: 0.35 });
    const skinMat = new THREE.MeshStandardMaterial({ color: 0xfde68a, roughness: 0.45 });
    const faceMat = new THREE.MeshStandardMaterial({ map: createFaceTexture('npc'), roughness: 0.4 });

    const leftLeg = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.9, 0.45), legMat);
    leftLeg.position.set(-0.25, 0.45, 0);
    const rightLeg = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.9, 0.45), legMat);
    rightLeg.position.set(0.25, 0.45, 0);

    const torso = new THREE.Mesh(new THREE.BoxGeometry(1.0, 1.05, 0.55), torsoMat);
    torso.position.y = 1.42;
    torso.castShadow = true;

    const lArm = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.95, 0.4), skinMat);
    lArm.position.set(-0.72, 1.42, 0);
    const rArm = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.95, 0.4), skinMat);
    rArm.position.set(0.72, 1.55, 0);
    rArm.rotation.z = 0.35; // friendly wave!

    const head = new THREE.Mesh(
      new THREE.BoxGeometry(0.85, 0.85, 0.85),
      [skinMat, skinMat, skinMat, skinMat, faceMat, skinMat]
    );
    head.position.y = 2.42;
    head.castShadow = true;

    // Floating Quest Star above NPC head
    const star = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.35, 0),
      new THREE.MeshStandardMaterial({ color: 0xfacc15, emissive: 0xf59e0b, emissiveIntensity: 0.7 })
    );
    star.position.y = 3.55;

    const hitBox = new THREE.Mesh(
      new THREE.BoxGeometry(2.2, 4, 2.2),
      new THREE.MeshBasicMaterial({ visible: false })
    );
    hitBox.position.y = 2;
    hitBox.userData = { clickType: 'npc', worldId: world.id };
    this.clickableTargets.push(hitBox);

    npc.add(leftLeg, rightLeg, torso, lArm, rArm, head, star, hitBox);
    npc.userData.star = star;
    npc.userData.rArm = rArm;
    return npc;
  }

  buildObbyBridge(fromId, toId, fromPos, toPos) {
    const steps = 4;
    const bridgeBlocks = [];
    const bridgePlatforms = [];

    for (let i = 0; i < steps; i++) {
      // Span strictly across the gap between island edges (t in [0.35, 0.65])
      const t = 0.35 + (i / (steps - 1)) * 0.3;
      const p = new THREE.Vector3().lerpVectors(fromPos, toPos, t);
      p.y += Math.sin(((t - 0.35) / 0.3) * Math.PI) * 0.45;

      const mat = new THREE.MeshStandardMaterial({
        map: createStudTexture(0x38bdf8, 2, 2),
        emissive: 0x0284c7,
        emissiveIntensity: 0.35,
        transparent: true,
        opacity: 0.95
      });

      const block = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.7, 3.0), mat);
      block.position.set(p.x, p.y - 0.35, p.z);
      block.receiveShadow = true;
      block.castShadow = true;
      this.scene.add(block);
      bridgeBlocks.push(block);

      const plat = {
        minX: p.x - 1.85,
        maxX: p.x + 1.85,
        minZ: p.z - 1.65,
        maxZ: p.z + 1.65,
        y: p.y,
        worldId: fromId,
        unlockedWorldId: toId
      };
      this.platforms.push(plat);
      bridgePlatforms.push(plat);

      if (i === 1) {
        this.spawnCoin(new THREE.Vector3(p.x, p.y + 1.4, p.z), toId);
      }
    }

    this.bridges.push({ fromId, toId, blocks: bridgeBlocks, platforms: bridgePlatforms });
  }

  refreshBridgeLocks() {
    for (const br of this.bridges) {
      const open = this.unlockedCheck(br.toId);
      for (const block of br.blocks) {
        if (open) {
          block.material.color.setHex(0xffffff);
          block.material.emissive.setHex(0x0ea5e9);
          block.material.emissiveIntensity = 0.4;
          block.material.opacity = 0.98;
        } else {
          block.material.color.setHex(0x64748b);
          block.material.emissive.setHex(0x1e293b);
          block.material.emissiveIntensity = 0.1;
          block.material.opacity = 0.32;
        }
      }
    }
  }

  spawnCoin(pos, worldId) {
    const geo = new THREE.OctahedronGeometry(0.55, 0);
    const mat = new THREE.MeshStandardMaterial({
      color: 0xfde047,
      emissive: 0xf59e0b,
      emissiveIntensity: 0.55,
      metalness: 0.3,
      roughness: 0.2
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.copy(pos);
    this.scene.add(mesh);
    this.coins.push({ mesh, baseY: pos.y, collected: false, worldId });
  }

  // =========================================================================
  // 8 SIGNATURE ANIMATED 3D PROBABILITY MACHINES
  // =========================================================================
  buildProbabilityMachine(world, islandGrp, localPos, islandCenter) {
    const grp = new THREE.Group();
    grp.position.copy(localPos);
    islandGrp.add(grp);

    const worldPos = islandCenter.clone().add(localPos);

    // Base pedestal
    const ped = new THREE.Mesh(
      new THREE.BoxGeometry(5.6, 0.7, 4.4),
      new THREE.MeshStandardMaterial({ map: createStudTexture(0x1e293b, 3, 2) })
    );
    ped.position.y = 0.35;
    ped.receiveShadow = true;
    grp.add(ped);

    if (world.machineType === 'spinner') {
      // WORLD 1: Giant 8-slice 3D Spinner Wheel
      const post = new THREE.Mesh(
        new THREE.BoxGeometry(0.8, 4.2, 0.8),
        new THREE.MeshStandardMaterial({ color: 0x334155 })
      );
      post.position.set(0, 2.5, -0.6);
      grp.add(post);

      const wheel = new THREE.Group();
      wheel.position.set(0, 3.8, 0.05);
      const sliceColors = [0xec4899, 0x38bdf8, 0xfacc15, 0x22c55e, 0xec4899, 0x38bdf8, 0xa855f7, 0x38bdf8];
      const sliceNames = ['Pink', 'Blue', 'Gold', 'Green', 'Pink', 'Blue', 'Purple', 'Blue'];
      const n = sliceColors.length;
      const sliceAngle = (Math.PI * 2) / n;

      for (let i = 0; i < n; i++) {
        const shape = new THREE.Shape();
        shape.moveTo(0, 0);
        shape.absarc(0, 0, 2.55, i * sliceAngle, (i + 1) * sliceAngle, false);
        shape.lineTo(0, 0);
        const geo = new THREE.ExtrudeGeometry(shape, { depth: 0.32, bevelEnabled: false });
        const mesh = new THREE.Mesh(
          geo,
          new THREE.MeshStandardMaterial({ color: sliceColors[i], roughness: 0.3 })
        );
        mesh.position.z = -0.16;
        wheel.add(mesh);
      }
      const hub = new THREE.Mesh(
        new THREE.CylinderGeometry(0.45, 0.45, 0.55, 16),
        new THREE.MeshStandardMaterial({ color: 0xfde047, metalness: 0.4 })
      );
      hub.rotation.x = Math.PI / 2;
      wheel.add(hub);
      grp.add(wheel);

      // Top Pointer
      const pointer = new THREE.Mesh(
        new THREE.ConeGeometry(0.38, 0.85, 4),
        new THREE.MeshStandardMaterial({ color: 0xff4d6d, emissive: 0xff4d6d, emissiveIntensity: 0.35 })
      );
      pointer.rotation.z = Math.PI;
      pointer.position.set(0, 6.65, 0.25);
      grp.add(pointer);

      return {
        type: 'spinner',
        group: grp,
        worldPos,
        wheel,
        sliceNames,
        sliceColors,
        angle: 0,
        targetAngle: 0,
        spinning: false,
        onSpinEnd: null,
        spinTo(index, cb) {
          // Top pointer is at +PI/2 in wheel coordinates
          const sliceCenter = (index + 0.5) * sliceAngle;
          const desiredMod = (Math.PI / 2 - sliceCenter + Math.PI * 4) % (Math.PI * 2);
          const curMod = ((this.angle % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
          let delta = desiredMod - curMod;
          if (delta < 0) delta += Math.PI * 2;
          this.targetAngle = this.angle + Math.PI * 8 + delta;
          this.spinning = true;
          this.onSpinEnd = cb;
        },
        update(dt) {
          if (this.spinning) {
            const diff = this.targetAngle - this.angle;
            if (diff < 0.015) {
              this.angle = this.targetAngle;
              this.spinning = false;
              if (this.onSpinEnd) {
                const fn = this.onSpinEnd;
                this.onSpinEnd = null;
                fn();
              }
            } else {
              this.angle += Math.max(diff * 3.8, 0.45) * dt;
            }
            this.wheel.rotation.z = this.angle;
          } else {
            // gentle idle sway when not spinning? keep exact angle so result stays visible!
          }
        }
      };
    }

    if (world.machineType === 'gumball') {
      // WORLD 2: Giant 3D Gumball Dispenser
      const base = new THREE.Mesh(
        new THREE.CylinderGeometry(1.5, 1.9, 2.2, 16),
        new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.3 })
      );
      base.position.y = 1.8;
      grp.add(base);

      const globe = new THREE.Mesh(
        new THREE.SphereGeometry(2.15, 24, 24),
        new THREE.MeshPhysicalMaterial({
          color: 0xe0f2fe,
          transparent: true,
          opacity: 0.35,
          roughness: 0.1,
          transmission: 0.4
        })
      );
      globe.position.y = 4.4;
      grp.add(globe);

      const cap = new THREE.Mesh(
        new THREE.CylinderGeometry(0.9, 1.2, 0.45, 16),
        new THREE.MeshStandardMaterial({ color: 0xfacc15, metalness: 0.4 })
      );
      cap.position.y = 6.55;
      grp.add(cap);

      // Inside colorful marbles (3 Red, 5 Blue, 4 Yellow)
      const gumballs = [];
      const palette = [
        ...Array(3).fill(0xef4444),
        ...Array(5).fill(0x3b82f6),
        ...Array(4).fill(0xfacc15)
      ];
      palette.forEach((col, i) => {
        const ball = new THREE.Mesh(
          new THREE.SphereGeometry(0.42, 14, 14),
          new THREE.MeshStandardMaterial({ color: col, roughness: 0.2 })
        );
        const angle = (i / palette.length) * Math.PI * 2;
        const rad = 0.55 + (i % 3) * 0.42;
        ball.position.set(Math.cos(angle) * rad, 3.6 + (i % 4) * 0.55, Math.sin(angle) * rad);
        grp.add(ball);
        gumballs.push(ball);
      });

      // Popped-out showcase gumball
      const popped = new THREE.Mesh(
        new THREE.SphereGeometry(0.58, 18, 18),
        new THREE.MeshStandardMaterial({ color: 0x3b82f6, emissive: 0x1d4ed8, emissiveIntensity: 0.35 })
      );
      popped.position.set(0, 1.25, 2.0);
      popped.visible = false;
      grp.add(popped);

      return {
        type: 'gumball',
        group: grp,
        worldPos,
        gumballs,
        popped,
        bounceT: 0,
        dispense(hexColor) {
          this.popped.material.color.setHex(hexColor);
          this.popped.material.emissive.setHex(hexColor);
          this.popped.visible = true;
          this.bounceT = 1.0;
        },
        update(dt, elapsed) {
          this.gumballs.forEach((b, i) => {
            b.position.y += Math.sin(elapsed * 3 + i) * 0.004;
          });
          if (this.bounceT > 0) {
            this.bounceT = Math.max(0, this.bounceT - dt * 2.2);
            this.popped.position.y = 1.25 + Math.sin(this.bounceT * Math.PI) * 1.4;
            this.popped.scale.setScalar(1 + Math.sin(this.bounceT * Math.PI) * 0.35);
          }
        }
      };
    }

    if (world.machineType === 'dice') {
      // WORLD 3: Giant Tumbling 3D Die + 6 Rising 3D Histogram Bars
      const dieMats = [1, 2, 3, 4, 5, 6].map(
        (n) => new THREE.MeshStandardMaterial({ map: createDieFaceTexture(n), roughness: 0.25 })
      );
      const die = new THREE.Mesh(new THREE.BoxGeometry(1.7, 1.7, 1.7), dieMats);
      die.position.set(-1.5, 2.2, 0.5);
      die.castShadow = true;
      grp.add(die);

      const bars = [];
      const barColors = [0xef4444, 0xf97316, 0xfacc15, 0x22c55e, 0x38bdf8, 0xa855f7];
      for (let i = 0; i < 6; i++) {
        const bar = new THREE.Mesh(
          new THREE.BoxGeometry(0.55, 1, 0.55),
          new THREE.MeshStandardMaterial({
            color: barColors[i],
            emissive: barColors[i],
            emissiveIntensity: 0.3
          })
        );
        bar.position.set(0.3 + i * 0.72, 0.8, -0.6);
        bar.scale.y = 0.2;
        grp.add(bar);
        bars.push(bar);
      }

      return {
        type: 'dice',
        group: grp,
        worldPos,
        die,
        bars,
        rollT: 0,
        targetRot: new THREE.Euler(),
        triggerRoll(faceNum, counts) {
          this.rollT = 1.0;
          // Orient die so rolled face is approximately up/front
          const rots = {
            1: [0, -Math.PI / 2, 0],
            2: [0, Math.PI / 2, 0],
            3: [Math.PI / 2, 0, 0],
            4: [-Math.PI / 2, 0, 0],
            5: [0, 0, 0],
            6: [0, Math.PI, 0]
          };
          const [rx, ry, rz] = rots[faceNum] || [0, 0, 0];
          this.targetRot.set(rx, ry, rz);
          this.updateBars(counts);
        },
        updateBars(counts) {
          const maxC = Math.max(1, ...counts);
          for (let i = 0; i < 6; i++) {
            const h = 0.25 + (counts[i] / maxC) * 3.8;
            this.bars[i].userData.targetH = h;
          }
        },
        update(dt) {
          if (this.rollT > 0) {
            this.rollT = Math.max(0, this.rollT - dt * 2.2);
            this.die.rotation.x += dt * 13;
            this.die.rotation.y += dt * 15;
            this.die.position.y = 2.2 + Math.sin(this.rollT * Math.PI) * 2.4;
            if (this.rollT === 0) {
              this.die.rotation.copy(this.targetRot);
              this.die.position.y = 2.2;
            }
          }
          for (const bar of this.bars) {
            const th = bar.userData.targetH || 0.25;
            bar.scale.y += (th - bar.scale.y) * Math.min(1, dt * 8);
            bar.position.y = 0.7 + bar.scale.y / 2;
          }
        }
      };
    }

    if (world.machineType === 'arcade') {
      // WORLD 4: Giant Gold Coin Flipper + Giant Purple Die
      const coinMats = [
        new THREE.MeshStandardMaterial({ color: 0xf59e0b, metalness: 0.5, roughness: 0.2 }),
        new THREE.MeshStandardMaterial({ map: createCoinFaceTexture('H', '#fbbf24'), metalness: 0.35 }),
        new THREE.MeshStandardMaterial({ map: createCoinFaceTexture('T', '#f59e0b'), metalness: 0.35 })
      ];
      const coin = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.15, 0.24, 24), coinMats);
      coin.position.set(-1.35, 2.3, 0);
      coin.rotation.x = Math.PI / 2;
      grp.add(coin);

      const dieMats = [1, 2, 3, 4, 5, 6].map(
        (n) => new THREE.MeshStandardMaterial({ map: createDieFaceTexture(n, '#f3e8ff', '#581c87'), roughness: 0.25 })
      );
      const die = new THREE.Mesh(new THREE.BoxGeometry(1.55, 1.55, 1.55), dieMats);
      die.position.set(1.35, 2.3, 0);
      grp.add(die);

      return {
        type: 'arcade',
        group: grp,
        worldPos,
        coin,
        die,
        animT: 0,
        lastIsHeads: true,
        trigger(isHeads) {
          this.animT = 1.0;
          this.lastIsHeads = isHeads;
        },
        update(dt) {
          if (this.animT > 0) {
            this.animT = Math.max(0, this.animT - dt * 2.0);
            this.coin.rotation.x += dt * 18;
            this.coin.position.y = 2.3 + Math.sin(this.animT * Math.PI) * 2.8;
            this.die.rotation.x += dt * 12;
            this.die.rotation.y += dt * 14;
            this.die.position.y = 2.3 + Math.sin(this.animT * Math.PI) * 2.2;
            if (this.animT === 0) {
              this.coin.rotation.set(this.lastIsHeads ? Math.PI / 2 : -Math.PI / 2, 0, 0);
              this.coin.position.y = 2.3;
              this.die.position.y = 2.3;
            }
          }
        }
      };
    }

    if (world.machineType === 'tree') {
      // WORLD 5: Transparent Urn with 10 3D Removable Marbles (4 Gold, 6 Cyan)
      const jar = new THREE.Mesh(
        new THREE.CylinderGeometry(1.65, 1.65, 3.2, 20, 1, true),
        new THREE.MeshStandardMaterial({ color: 0xe0f2fe, transparent: true, opacity: 0.28, side: THREE.DoubleSide })
      );
      jar.position.y = 2.4;
      grp.add(jar);

      const marbles = [];
      // 4 Gold, 6 Cyan
      for (let i = 0; i < 10; i++) {
        const isGold = i < 4;
        const m = new THREE.Mesh(
          new THREE.SphereGeometry(0.4, 14, 14),
          new THREE.MeshStandardMaterial({
            color: isGold ? 0xfacc15 : 0x06b6d4,
            emissive: isGold ? 0xca8a04 : 0x0891b2,
            emissiveIntensity: 0.35
          })
        );
        const angle = (i / 10) * Math.PI * 2;
        const r = (i % 2 === 0 ? 0.45 : 1.0);
        m.position.set(Math.cos(angle) * r, 1.3 + Math.floor(i / 5) * 0.9, Math.sin(angle) * r);
        m.userData = { isGold, removed: false };
        grp.add(m);
        marbles.push(m);
      }

      return {
        type: 'tree',
        group: grp,
        worldPos,
        marbles,
        syncPool(goldLeft, cyanLeft) {
          let gSeen = 0;
          let cSeen = 0;
          for (const m of this.marbles) {
            if (m.userData.isGold) {
              m.visible = gSeen < goldLeft;
              gSeen++;
            } else {
              m.visible = cSeen < cyanLeft;
              cSeen++;
            }
          }
        },
        update(dt, elapsed) {
          this.marbles.forEach((m, i) => {
            if (m.visible) m.position.y += Math.sin(elapsed * 2.5 + i) * 0.002;
          });
        }
      };
    }

    if (world.machineType === 'venn') {
      // WORLD 6: Giant Holographic Glowing Venn Rings + Floating Gems
      const ringA = new THREE.Mesh(
        new THREE.TorusGeometry(1.75, 0.14, 12, 36),
        new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0284c7, emissiveIntensity: 0.7 })
      );
      ringA.position.set(-1.05, 3.1, 0);
      grp.add(ringA);

      const ringB = new THREE.Mesh(
        new THREE.TorusGeometry(1.75, 0.14, 12, 36),
        new THREE.MeshStandardMaterial({ color: 0xf472b6, emissive: 0xdb2777, emissiveIntensity: 0.7 })
      );
      ringB.position.set(1.05, 3.1, 0);
      grp.add(ringB);

      const gem = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.6, 0),
        new THREE.MeshStandardMaterial({ color: 0xfde047, emissive: 0xf59e0b, emissiveIntensity: 0.7 })
      );
      gem.position.set(0, 3.1, 0.3);
      grp.add(gem);

      return {
        type: 'venn',
        group: grp,
        worldPos,
        ringA,
        ringB,
        gem,
        highlightRegion(region) {
          // 'onlyA', 'both', 'onlyB', 'none'
          const xMap = { onlyA: -1.6, both: 0, onlyB: 1.6, none: 0 };
          const yMap = { onlyA: 3.1, both: 3.1, onlyB: 3.1, none: 5.4 };
          const colMap = { onlyA: 0x38bdf8, both: 0xfde047, onlyB: 0xf472b6, none: 0x94a3b8 };
          this.gem.position.set(xMap[region] ?? 0, yMap[region] ?? 3.1, 0.35);
          this.gem.material.color.setHex(colMap[region] ?? 0xfde047);
          this.gem.material.emissive.setHex(colMap[region] ?? 0xf59e0b);
        },
        update(dt, elapsed) {
          this.gem.rotation.y += dt * 2.5;
          this.ringA.rotation.y = Math.sin(elapsed * 0.9) * 0.12;
          this.ringB.rotation.y = -Math.sin(elapsed * 0.9) * 0.12;
        }
      };
    }

    if (world.machineType === 'combo') {
      // WORLD 7: 3D Combo Vault & Animated Podiums (tall 1st/2nd/3rd steps in Permutation mode, level in Combination mode!)
      const arch = new THREE.Mesh(
        new THREE.BoxGeometry(4.8, 3.8, 0.45),
        new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.4 })
      );
      arch.position.set(0, 2.6, -1.1);
      grp.add(arch);

      const dial = new THREE.Mesh(
        new THREE.TorusGeometry(1.05, 0.16, 10, 24),
        new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0284c7, emissiveIntensity: 0.65 })
      );
      dial.position.set(0, 3.3, -0.8);
      grp.add(dial);

      const slots = [];
      const gemPalette = [0xef4444, 0x3b82f6, 0x22c55e, 0xfacc15, 0xa855f7, 0xf97316];
      const slotX = [-1.45, 0, 1.45];
      const podiumHeights = [1.85, 1.3, 0.85];

      for (let i = 0; i < 3; i++) {
        const pod = new THREE.Mesh(
          new THREE.BoxGeometry(1.15, 1, 1.15),
          new THREE.MeshStandardMaterial({ map: createStudTexture(0xf97316, 1, 1) })
        );
        pod.position.set(slotX[i], 0.7 + podiumHeights[i] / 2, 0.45);
        pod.scale.y = podiumHeights[i];
        grp.add(pod);

        const gem = new THREE.Mesh(
          new THREE.OctahedronGeometry(0.48, 0),
          new THREE.MeshStandardMaterial({
            color: gemPalette[i],
            emissive: gemPalette[i],
            emissiveIntensity: 0.45,
            roughness: 0.2
          })
        );
        gem.position.set(slotX[i], 0.7 + podiumHeights[i] + 0.65, 0.45);
        grp.add(gem);
        slots.push({ pod, gem, targetH: podiumHeights[i], active: true });
      }

      return {
        type: 'combo',
        group: grp,
        worldPos,
        dial,
        slots,
        spinT: 0,
        setSelection(colorHexes, orderMatters) {
          this.spinT = 1.0;
          const permH = [1.85, 1.3, 0.85];
          for (let i = 0; i < 3; i++) {
            const s = this.slots[i];
            if (i < colorHexes.length) {
              s.active = true;
              s.gem.visible = true;
              s.pod.visible = true;
              s.gem.material.color.setHex(colorHexes[i]);
              s.gem.material.emissive.setHex(colorHexes[i]);
              s.targetH = orderMatters ? permH[i] : 1.05; // Equal height when order doesn't matter!
            } else {
              s.active = false;
              s.gem.visible = false;
              s.pod.visible = false;
            }
          }
        },
        update(dt, elapsed) {
          if (this.spinT > 0) {
            this.spinT = Math.max(0, this.spinT - dt * 1.8);
            this.dial.rotation.z += dt * 8;
          } else {
            this.dial.rotation.z += dt * 0.4;
          }
          this.slots.forEach((s, i) => {
            if (!s.active) return;
            s.pod.scale.y += (s.targetH - s.pod.scale.y) * Math.min(1, dt * 8);
            s.pod.position.y = 0.7 + s.pod.scale.y / 2;
            s.gem.position.y = 0.7 + s.pod.scale.y + 0.65 + Math.sin(elapsed * 3.5 + i) * 0.14;
            s.gem.rotation.y += dt * 2.2;
          });
        }
      };
    }

    if (world.machineType === 'detective') {
      // WORLD 7: 6 Mystery Chests (Gold vs Silver) + Scanning Laser Bar
      const chests = [];
      for (let i = 0; i < 6; i++) {
        const isGold = i < 2;
        const c = new THREE.Mesh(
          new THREE.BoxGeometry(0.85, 0.75, 0.75),
          new THREE.MeshStandardMaterial({
            color: isGold ? 0xfacc15 : 0x94a3b8,
            emissive: isGold ? 0xb45309 : 0x334155,
            emissiveIntensity: 0.35
          })
        );
        c.position.set(-2.1 + i * 0.84, 1.15, 0);
        c.userData = { isGold };
        grp.add(c);
        chests.push(c);
      }

      const scanner = new THREE.Mesh(
        new THREE.BoxGeometry(5.2, 0.16, 0.25),
        new THREE.MeshStandardMaterial({ color: 0xf43f5e, emissive: 0xf43f5e, emissiveIntensity: 1.0 })
      );
      scanner.position.set(0, 2.3, 0);
      grp.add(scanner);

      return {
        type: 'detective',
        group: grp,
        worldPos,
        chests,
        scanner,
        filterMode: 'all',
        setFilter(mode) {
          this.filterMode = mode;
          this.chests.forEach((c) => {
            const match = mode === 'all' || (mode === 'gold' && c.userData.isGold) || (mode === 'silver' && !c.userData.isGold);
            c.scale.setScalar(match ? 1.05 : 0.45);
            c.material.opacity = match ? 1 : 0.25;
            c.material.transparent = !match;
          });
        },
        update(dt, elapsed) {
          this.scanner.position.y = 1.6 + Math.sin(elapsed * 3.5) * 0.8;
        }
      };
    }

    // WORLD 8: 3D Golden Binomial Plinko / Galton Board
    const board = new THREE.Mesh(
      new THREE.BoxGeometry(4.8, 4.8, 0.25),
      new THREE.MeshStandardMaterial({ color: 0x312e81, roughness: 0.4 })
    );
    board.position.set(0, 3.2, -0.35);
    grp.add(board);

    const pegMat = new THREE.MeshStandardMaterial({ color: 0xfde047, emissive: 0xd97706, emissiveIntensity: 0.4 });
    for (let row = 0; row < 4; row++) {
      for (let col = 0; col <= row; col++) {
        const peg = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.45, 10), pegMat);
        peg.rotation.x = Math.PI / 2;
        peg.position.set((col - row / 2) * 0.9, 4.7 - row * 0.78, -0.05);
        grp.add(peg);
      }
    }

    const bucketBars = [];
    for (let b = 0; b < 5; b++) {
      const bar = new THREE.Mesh(
        new THREE.BoxGeometry(0.62, 1, 0.5),
        new THREE.MeshStandardMaterial({ color: 0xa855f7, emissive: 0x9333ea, emissiveIntensity: 0.45 })
      );
      bar.position.set((b - 2) * 0.9, 1.0, 0.15);
      bar.scale.y = 0.2;
      grp.add(bar);
      bucketBars.push(bar);
    }

    const activeBall = new THREE.Mesh(
      new THREE.SphereGeometry(0.22, 12, 12),
      new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: 0xfacc15, emissiveIntensity: 0.8 })
    );
    activeBall.visible = false;
    grp.add(activeBall);

    return {
      type: 'plinko',
      group: grp,
      worldPos,
      bucketBars,
      activeBall,
      ballPath: [],
      ballT: 0,
      dropBall(pathSteps, buckets) {
        this.ballPath = pathSteps; // array of x positions
        this.ballT = 0.01;
        this.activeBall.visible = true;
        const maxB = Math.max(1, ...buckets);
        for (let i = 0; i < 5; i++) {
          this.bucketBars[i].userData.targetH = 0.2 + (buckets[i] / maxB) * 1.45;
        }
      },
      update(dt) {
        if (this.ballT > 0) {
          this.ballT += dt * 3.2;
          const idx = Math.min(this.ballPath.length - 1, Math.floor(this.ballT));
          const nextIdx = Math.min(this.ballPath.length - 1, idx + 1);
          const frac = this.ballT - idx;
          const x = THREE.MathUtils.lerp(this.ballPath[idx], this.ballPath[nextIdx], frac);
          const y = 5.15 - Math.min(4, this.ballT) * 0.85;
          this.activeBall.position.set(x, y, 0.18);
          if (this.ballT >= this.ballPath.length) {
            this.ballT = 0;
            this.activeBall.visible = false;
          }
        }
        for (const bar of this.bucketBars) {
          const th = bar.userData.targetH || 0.2;
          bar.scale.y += (th - bar.scale.y) * Math.min(1, dt * 8);
          bar.position.y = 0.72 + bar.scale.y / 2;
        }
      }
    };
  }

  // =========================================================================
  // PLAYABLE BLOCKY ROBLOX AVATAR + COSMETICS + FLOATING 3D PETS
  // =========================================================================
  buildAvatar() {
    if (this.avatarGroup) this.scene.remove(this.avatarGroup);
    if (this.petGroup) this.scene.remove(this.petGroup);

    const eq = this.equipped;
    const outfitItem = SHOP_ITEMS.find((i) => i.id === eq.outfit) || SHOP_ITEMS[0];
    const shirtColor = outfitItem.color || '#ff4d8d';
    const accentColor = outfitItem.accent || '#ffe066';

    const grp = new THREE.Group();
    const skinMat = new THREE.MeshStandardMaterial({ color: 0xffdbac, roughness: 0.45 });
    const faceMat = new THREE.MeshStandardMaterial({ map: createFaceTexture('player'), roughness: 0.4 });
    const shirtMat = new THREE.MeshStandardMaterial({ color: shirtColor, roughness: 0.35 });
    const accentMat = new THREE.MeshStandardMaterial({ color: accentColor, roughness: 0.3 });
    const pantsMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.5 });

    // Legs (pivoted at hips)
    const leftLegPivot = new THREE.Group();
    leftLegPivot.position.set(-0.26, 0.95, 0);
    const leftLeg = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.95, 0.46), pantsMat);
    leftLeg.position.y = -0.475;
    leftLeg.castShadow = true;
    leftLegPivot.add(leftLeg);

    const rightLegPivot = new THREE.Group();
    rightLegPivot.position.set(0.26, 0.95, 0);
    const rightLeg = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.95, 0.46), pantsMat);
    rightLeg.position.y = -0.475;
    rightLeg.castShadow = true;
    rightLegPivot.add(rightLeg);

    // Torso + Roblox star badge stripe
    const torso = new THREE.Mesh(new THREE.BoxGeometry(1.04, 1.08, 0.56), shirtMat);
    torso.position.y = 1.49;
    torso.castShadow = true;

    const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.55, 0.6), accentMat);
    stripe.position.y = 1.52;
    stripe.rotation.z = Math.PI / 4;

    // Arms (pivoted at shoulders)
    const leftArmPivot = new THREE.Group();
    leftArmPivot.position.set(-0.74, 1.92, 0);
    const leftArm = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.95, 0.42), shirtMat);
    leftArm.position.y = -0.42;
    leftArm.castShadow = true;
    leftArmPivot.add(leftArm);

    const rightArmPivot = new THREE.Group();
    rightArmPivot.position.set(0.74, 1.92, 0);
    const rightArm = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.95, 0.42), shirtMat);
    rightArm.position.y = -0.42;
    rightArm.castShadow = true;
    rightArmPivot.add(rightArm);

    // Head
    const head = new THREE.Mesh(
      new THREE.BoxGeometry(0.88, 0.88, 0.88),
      [skinMat, skinMat, skinMat, skinMat, faceMat, skinMat]
    );
    head.position.y = 2.48;
    head.castShadow = true;

    // Default blocky hair back/top
    const hairMat = new THREE.MeshStandardMaterial({ color: 0x3b2314, roughness: 0.6 });
    const hairTop = new THREE.Mesh(new THREE.BoxGeometry(0.94, 0.25, 0.94), hairMat);
    hairTop.position.y = 2.95;
    const hairBack = new THREE.Mesh(new THREE.BoxGeometry(0.94, 0.82, 0.24), hairMat);
    hairBack.position.set(0, 2.55, -0.44);
    grp.add(hairTop, hairBack);

    // Hats
    if (eq.hat === 'hat_cap') {
      const capMat = new THREE.MeshStandardMaterial({ color: 0x00a2ff, roughness: 0.35 });
      const dome = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.36, 0.96), capMat);
      dome.position.y = 3.05;
      const brim = new THREE.Mesh(new THREE.BoxGeometry(0.94, 0.1, 0.55), new THREE.MeshStandardMaterial({ color: 0xfacc15 }));
      brim.position.set(0, 2.92, 0.55);
      grp.add(dome, brim);
    } else if (eq.hat === 'hat_cat') {
      const earMat = new THREE.MeshStandardMaterial({ color: 0xf472b6, emissive: 0xdb2777, emissiveIntensity: 0.35 });
      const e1 = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.46, 4), earMat);
      e1.position.set(-0.32, 3.22, 0.05);
      const e2 = e1.clone();
      e2.position.x = 0.32;
      grp.add(e1, e2);
    } else if (eq.hat === 'hat_headphones') {
      const band = new THREE.Mesh(new THREE.TorusGeometry(0.56, 0.08, 8, 20, Math.PI), new THREE.MeshStandardMaterial({ color: 0x0f172a }));
      band.position.y = 2.6;
      const cupMat = new THREE.MeshStandardMaterial({ color: 0x06b6d4, emissive: 0x06b6d4, emissiveIntensity: 0.6 });
      const c1 = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.42, 0.42), cupMat);
      c1.position.set(-0.54, 2.52, 0);
      const c2 = c1.clone();
      c2.position.x = 0.54;
      grp.add(band, c1, c2);
    } else if (eq.hat === 'hat_wizard') {
      const wizMat = new THREE.MeshStandardMaterial({ color: 0x7c3aed, roughness: 0.35 });
      const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.85, 0.1, 16), wizMat);
      brim.position.y = 2.98;
      const cone = new THREE.Mesh(new THREE.ConeGeometry(0.54, 1.2, 12), wizMat);
      cone.position.y = 3.58;
      const star = new THREE.Mesh(new THREE.OctahedronGeometry(0.16), new THREE.MeshStandardMaterial({ color: 0xfde047, emissive: 0xf59e0b, emissiveIntensity: 0.7 }));
      star.position.set(0, 3.45, 0.36);
      grp.add(brim, cone, star);
    } else if (eq.hat === 'hat_crown') {
      const goldMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, emissive: 0xd97706, emissiveIntensity: 0.35, metalness: 0.5, roughness: 0.2 });
      const base = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.44, 0.28, 8), goldMat);
      base.position.y = 3.12;
      grp.add(base);
      for (let i = 0; i < 4; i++) {
        const a = (i / 4) * Math.PI * 2;
        const spike = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.34, 4), goldMat);
        spike.position.set(Math.cos(a) * 0.36, 3.38, Math.sin(a) * 0.36);
        grp.add(spike);
      }
    }

    // Back Accessories
    let wings = null;
    if (eq.accessory === 'acc_backpack') {
      const pack = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.9, 0.42), new THREE.MeshStandardMaterial({ color: 0xf59e0b }));
      pack.position.set(0, 1.5, -0.48);
      grp.add(pack);
    } else if (eq.accessory === 'acc_wings') {
      wings = new THREE.Group();
      wings.position.set(0, 1.65, -0.35);
      const wingMat = new THREE.MeshStandardMaterial({
        color: 0x67e8f9,
        emissive: 0x38bdf8,
        emissiveIntensity: 0.5,
        transparent: true,
        opacity: 0.8
      });
      const wL = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.75, 0.08), wingMat);
      wL.position.set(-0.7, 0.15, -0.1);
      wL.rotation.y = 0.4;
      const wR = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.75, 0.08), wingMat);
      wR.position.set(0.7, 0.15, -0.1);
      wR.rotation.y = -0.4;
      wings.add(wL, wR);
      grp.add(wings);
    } else if (eq.accessory === 'acc_jetpack') {
      const jpMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.4 });
      const glowMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0ea5e9, emissiveIntensity: 0.9 });
      [-0.28, 0.28].forEach((tx) => {
        const tank = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.95, 12), jpMat);
        tank.position.set(tx, 1.55, -0.46);
        const flame = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.4, 8), glowMat);
        flame.rotation.x = Math.PI;
        flame.position.set(tx, 0.95, -0.46);
        grp.add(tank, flame);
      });
    } else if (eq.accessory === 'acc_cape') {
      const cape = new THREE.Mesh(
        new THREE.BoxGeometry(1.02, 1.35, 0.08),
        new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.5 })
      );
      cape.position.set(0, 1.32, -0.42);
      cape.rotation.x = 0.22;
      grp.add(cape);
    }

    grp.add(leftLegPivot, rightLegPivot, torso, stripe, leftArmPivot, rightArmPivot, head);
    grp.position.copy(this.playerPos);
    this.scene.add(grp);

    this.avatarGroup = grp;
    this.avatarLimbs = { leftLegPivot, rightLegPivot, leftArmPivot, rightArmPivot, wings };

    // Build 3D Floating Pet if equipped
    if (eq.pet && eq.pet !== 'pet_none') {
      this.petGroup = this.createPetMesh(eq.pet);
      this.petGroup.position.copy(this.petPos);
      this.scene.add(this.petGroup);
    }
  }

  createPetMesh(petId) {
    const p = new THREE.Group();
    if (petId === 'pet_corgi') {
      const body = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.6, 0.95), new THREE.MeshStandardMaterial({ color: 0xf59e0b }));
      const belly = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.3, 0.97), new THREE.MeshStandardMaterial({ color: 0xffffff }));
      belly.position.y = -0.15;
      const e1 = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.32, 0.14), new THREE.MeshStandardMaterial({ color: 0xd97706 }));
      e1.position.set(-0.26, 0.42, 0.22);
      const e2 = e1.clone();
      e2.position.x = 0.26;
      const eye1 = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.11, 0.08), new THREE.MeshStandardMaterial({ color: 0x0f172a }));
      eye1.position.set(-0.2, 0.1, 0.49);
      const eye2 = eye1.clone();
      eye2.position.x = 0.2;
      p.add(body, belly, e1, e2, eye1, eye2);
    } else if (petId === 'pet_bunny') {
      const body = new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.72, 0.78), new THREE.MeshStandardMaterial({ color: 0xf8fafc }));
      const earMat = new THREE.MeshStandardMaterial({ color: 0xfbcfe8 });
      const e1 = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.55, 0.14), earMat);
      e1.position.set(-0.2, 0.62, 0);
      const e2 = e1.clone();
      e2.position.x = 0.2;
      const eye1 = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.1, 0.08), new THREE.MeshStandardMaterial({ color: 0x0f172a }));
      eye1.position.set(-0.18, 0.1, 0.41);
      const eye2 = eye1.clone();
      eye2.position.x = 0.18;
      p.add(body, e1, e2, eye1, eye2);
    } else if (petId === 'pet_starbot') {
      const body = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.8, 0.8), new THREE.MeshStandardMaterial({ color: 0x38bdf8, metalness: 0.3 }));
      const visor = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.26, 0.1), new THREE.MeshStandardMaterial({ color: 0x0f172a, emissive: 0x22d3ee, emissiveIntensity: 0.7 }));
      visor.position.set(0, 0.08, 0.4);
      const ant = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 10), new THREE.MeshStandardMaterial({ color: 0xfacc15, emissive: 0xf59e0b, emissiveIntensity: 0.8 }));
      ant.position.y = 0.62;
      p.add(body, visor, ant);
    } else {
      // Nebula Dragon
      const body = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.75, 1.05), new THREE.MeshStandardMaterial({ color: 0x9333ea, emissive: 0x6b21a8, emissiveIntensity: 0.4 }));
      const wMat = new THREE.MeshStandardMaterial({ color: 0xf472b6, emissive: 0xdb2777, emissiveIntensity: 0.5 });
      const wL = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.12, 0.55), wMat);
      wL.position.set(-0.75, 0.2, 0);
      const wR = wL.clone();
      wR.position.x = 0.75;
      const eyes = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.16, 0.1), new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: 0xfacc15, emissiveIntensity: 0.9 }));
      eyes.position.set(0, 0.12, 0.53);
      p.add(body, wL, wR, eyes);
    }
    return p;
  }

  applyCustomization(equipped) {
    this.equipped = { ...equipped };
    this.buildAvatar();
  }

  teleportToWorld(worldId) {
    const island = this.islands[worldId];
    if (!island) return;
    this.playerPos.set(island.center.x, island.center.y + 1.4, island.center.z + 5.6);
    this.playerVel.set(0, 0, 0);
    this.playerYaw = Math.PI;
    this.camYaw = 0;
    this.currentWorldId = worldId;
    this.spawnCelebrationBurst(this.playerPos, 0x38bdf8, 18);
    sfx.teleport();
    this.callbacks.onEnterWorld?.(worldId);
  }

  focusOnMachine(worldId) {
    const island = this.islands[worldId];
    if (!island) return;
    const mPos = island.machineWorldPos;
    this.labFocusTarget = {
      pos: new THREE.Vector3(mPos.x + 2.2, mPos.y + 4.8, mPos.z + 10.2),
      lookAt: new THREE.Vector3(mPos.x + 0.8, mPos.y + 3.0, mPos.z)
    };
  }

  clearMachineFocus() {
    this.labFocusTarget = null;
  }

  spawnCelebrationBurst(origin, colorHex = 0xfde047, count = 24) {
    const palette = [colorHex, 0x38bdf8, 0xf472b6, 0x4ade80, 0xfacc15];
    for (let i = 0; i < count; i++) {
      const m = new THREE.Mesh(
        new THREE.BoxGeometry(0.24, 0.24, 0.24),
        new THREE.MeshStandardMaterial({
          color: palette[i % palette.length],
          emissive: palette[i % palette.length],
          emissiveIntensity: 0.5
        })
      );
      m.position.copy(origin).add(new THREE.Vector3(0, 1.6, 0));
      const vel = new THREE.Vector3(
        (Math.random() - 0.5) * 9,
        3.5 + Math.random() * 6,
        (Math.random() - 0.5) * 9
      );
      this.scene.add(m);
      this.particles.push({ mesh: m, vel, life: 0.9 + Math.random() * 0.5 });
    }
  }

  celebratePlayer() {
    this.playerVel.y = 9.5;
    this.onGround = false;
    this.spawnCelebrationBurst(this.playerPos, 0x4ade80, 32);
  }

  // =========================================================================
  // INPUT & EVENTS
  // =========================================================================
  bindEvents() {
    window.addEventListener('resize', () => {
      const w = this.container.clientWidth;
      const h = this.container.clientHeight;
      this.camera.aspect = w / h;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(w, h);
    });

    window.addEventListener('keydown', (e) => {
      if (this.inputPaused) return;
      if (e.target && ['INPUT', 'TEXTAREA'].includes(e.target.tagName)) return;
      const k = e.code;
      this.keys[k] = true;
      if (k === 'Space' && this.onGround) {
        this.playerVel.y = 11.2;
        this.onGround = false;
        sfx.jump();
      }
      if (k === 'KeyE' && this.nearInteractable != null) {
        this.callbacks.onInteractNPC?.(this.nearInteractable);
      }
    });

    window.addEventListener('keyup', (e) => {
      this.keys[e.code] = false;
    });

    const el = this.renderer.domElement;
    el.addEventListener('pointerdown', (e) => {
      this.isDragging = true;
      this.dragMoved = false;
      this.lastPointer = { x: e.clientX, y: e.clientY };
    });

    window.addEventListener('pointermove', (e) => {
      if (!this.isDragging) return;
      const dx = e.clientX - this.lastPointer.x;
      const dy = e.clientY - this.lastPointer.y;
      if (Math.abs(dx) + Math.abs(dy) > 4) this.dragMoved = true;
      this.lastPointer = { x: e.clientX, y: e.clientY };
      this.camYaw -= dx * 0.0065;
      this.camPitch = THREE.MathUtils.clamp(this.camPitch + dy * 0.005, 0.14, 1.15);
    });

    window.addEventListener('pointerup', (e) => {
      if (this.isDragging && !this.dragMoved && e.target === el && !this.inputPaused) {
        this.handleCanvasClick(e);
      }
      this.isDragging = false;
    });

    el.addEventListener(
      'wheel',
      (e) => {
        this.camDist = THREE.MathUtils.clamp(this.camDist + e.deltaY * 0.01, 7.5, 26);
      },
      { passive: true }
    );
  }

  setTouchMove(x, z) {
    this.touchDir.x = x;
    this.touchDir.z = z;
  }

  triggerJump() {
    if (this.onGround && !this.inputPaused) {
      this.playerVel.y = 11.2;
      this.onGround = false;
      sfx.jump();
    }
  }

  handleCanvasClick(e) {
    const rect = this.renderer.domElement.getBoundingClientRect();
    const mouse = new THREE.Vector2(
      ((e.clientX - rect.left) / rect.width) * 2 - 1,
      -((e.clientY - rect.top) / rect.height) * 2 + 1
    );
    this.raycaster.setFromCamera(mouse, this.camera);
    const hits = this.raycaster.intersectObjects(this.clickableTargets, false);
    if (hits.length > 0) {
      const data = hits[0].object.userData;
      if (data.clickType === 'npc') {
        if (this.unlockedCheck(data.worldId)) {
          this.callbacks.onInteractNPC?.(data.worldId);
        }
      } else if (data.clickType === 'island' && data.worldId !== this.currentWorldId) {
        if (this.unlockedCheck(data.worldId)) {
          this.teleportToWorld(data.worldId);
        }
      }
    }
  }

  // =========================================================================
  // MAIN GAME LOOP
  // =========================================================================
  animate() {
    requestAnimationFrame(() => this.animate());
    const dt = Math.min(this.clock.getDelta(), 0.05);
    this.elapsed += dt;

    this.updatePlayer(dt);
    this.updateWorldAnimations(dt);
    this.updateParticles(dt);
    this.updateCamera(dt);

    this.renderer.render(this.scene, this.camera);
  }

  updatePlayer(dt) {
    // Keyboard camera turn with Q / R optional
    if (!this.inputPaused) {
      if (this.keys['KeyQ']) this.camYaw += dt * 1.8;
    }

    let moveX = this.touchDir.x;
    let moveZ = this.touchDir.z;
    if (!this.inputPaused) {
      if (this.keys['KeyW'] || this.keys['ArrowUp']) moveZ -= 1;
      if (this.keys['KeyS'] || this.keys['ArrowDown']) moveZ += 1;
      if (this.keys['KeyA'] || this.keys['ArrowLeft']) moveX -= 1;
      if (this.keys['KeyD'] || this.keys['ArrowRight']) moveX += 1;
    }

    const moving = Math.hypot(moveX, moveZ) > 0.05;
    const speed = 11.2;

    if (moving) {
      const len = Math.hypot(moveX, moveZ);
      moveX /= len;
      moveZ /= len;

      // Rotate input vector by camera yaw
      const sin = Math.sin(this.camYaw);
      const cos = Math.cos(this.camYaw);
      const wx = moveX * cos + moveZ * sin;
      const wz = -moveX * sin + moveZ * cos;

      this.playerPos.x += wx * speed * dt;
      this.playerPos.z += wz * speed * dt;

      const targetYaw = Math.atan2(wx, wz);
      let diff = targetYaw - this.playerYaw;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      this.playerYaw += diff * Math.min(1, dt * 14);
    }

    // Gravity & platform collision
    const prevY = this.playerPos.y;
    this.playerVel.y -= 28 * dt;
    this.playerPos.y += this.playerVel.y * dt;

    let landed = false;
    for (const p of this.platforms) {
      if (!this.unlockedCheck(p.unlockedWorldId)) continue;
      if (
        this.playerPos.x >= p.minX &&
        this.playerPos.x <= p.maxX &&
        this.playerPos.z >= p.minZ &&
        this.playerPos.z <= p.maxZ
      ) {
        if (this.playerVel.y <= 0 && prevY >= p.y - 0.55 && this.playerPos.y <= p.y + 0.05) {
          this.playerPos.y = p.y;
          this.playerVel.y = 0;
          landed = true;
          if (p.worldId !== this.currentWorldId && this.unlockedCheck(p.worldId)) {
            this.currentWorldId = p.worldId;
            this.callbacks.onEnterWorld?.(p.worldId);
          }
          break;
        }
      }
    }
    this.onGround = landed;

    // Safety respawn if player jumps off into the clouds
    if (this.playerPos.y < -14) {
      this.teleportToWorld(this.currentWorldId);
    }

    // Apply avatar transform & walk animation
    if (this.avatarGroup) {
      this.avatarGroup.position.copy(this.playerPos);
      this.avatarGroup.rotation.y = this.playerYaw;

      const { leftLegPivot, rightLegPivot, leftArmPivot, rightArmPivot, wings } = this.avatarLimbs;
      if (!this.onGround) {
        leftArmPivot.rotation.x = -2.4;
        rightArmPivot.rotation.x = -2.4;
        leftLegPivot.rotation.x = 0.35;
        rightLegPivot.rotation.x = -0.25;
      } else if (moving) {
        const swing = Math.sin(this.elapsed * 12) * 0.72;
        leftLegPivot.rotation.x = swing;
        rightLegPivot.rotation.x = -swing;
        leftArmPivot.rotation.x = -swing * 0.8;
        rightArmPivot.rotation.x = swing * 0.8;
      } else {
        leftLegPivot.rotation.x *= 0.8;
        rightLegPivot.rotation.x *= 0.8;
        leftArmPivot.rotation.x *= 0.8;
        rightArmPivot.rotation.x *= 0.8;
      }
      if (wings) {
        const flap = Math.sin(this.elapsed * 6) * 0.25;
        wings.children[0].rotation.y = 0.4 + flap;
        wings.children[1].rotation.y = -0.4 - flap;
      }
    }

    // Trail particles when moving
    if (moving && this.equipped.trail && this.equipped.trail !== 'trail_none') {
      this.trailTimer += dt;
      if (this.trailTimer > 0.08) {
        this.trailTimer = 0;
        const colors = {
          trail_sparkle: [0xfde047, 0xf59e0b],
          trail_rainbow: [0xef4444, 0xfacc15, 0x22c55e, 0x38bdf8, 0xa855f7],
          trail_hearts: [0xf472b6, 0x38bdf8, 0xfef08a]
        }[this.equipped.trail] || [0xfde047];
        const col = colors[Math.floor(Math.random() * colors.length)];
        const m = new THREE.Mesh(
          new THREE.BoxGeometry(0.24, 0.24, 0.24),
          new THREE.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: 0.7 })
        );
        m.position.set(this.playerPos.x, this.playerPos.y + 0.45, this.playerPos.z);
        this.scene.add(m);
        this.particles.push({ mesh: m, vel: new THREE.Vector3(0, 1.1, 0), life: 0.45 });
      }
    }

    // Pet follow smoothly behind right shoulder
    if (this.petGroup) {
      const targetPet = new THREE.Vector3(
        this.playerPos.x + Math.cos(this.playerYaw) * 1.75,
        this.playerPos.y + 1.85 + Math.sin(this.elapsed * 4) * 0.25,
        this.playerPos.z - Math.sin(this.playerYaw) * 1.75
      );
      this.petPos.lerp(targetPet, Math.min(1, dt * 5));
      this.petGroup.position.copy(this.petPos);
      this.petGroup.rotation.y = this.playerYaw;
    }

    // Coin pickup check
    for (const c of this.coins) {
      if (c.collected) continue;
      if (c.mesh.position.distanceTo(this.playerPos) < 1.85) {
        c.collected = true;
        c.mesh.visible = false;
        this.spawnCelebrationBurst(c.mesh.position, 0xfde047, 10);
        sfx.coin();
        this.callbacks.onCoinPickup?.(2);
      }
    }

    // Proximity check to current island NPC/Pad
    let closestWorld = null;
    for (const isl of this.islands) {
      if (!this.unlockedCheck(isl.id)) continue;
      const dist = this.playerPos.distanceTo(isl.center);
      if (dist < 11.5) {
        closestWorld = isl.id;
        break;
      }
    }
    if (closestWorld !== this.nearInteractable) {
      this.nearInteractable = closestWorld;
      this.callbacks.onNearWorld?.(closestWorld);
    }
  }

  updateWorldAnimations(dt) {
    // Drift clouds (keep side clouds outside the archipelago corridor so they never clip islands)
    for (const c of this.clouds) {
      if (c.userData.isSideCloud) {
        c.position.z += c.userData.speed * dt;
        if (c.position.z > 25) c.position.z = -270;
      } else {
        c.position.x += c.userData.speed * dt;
        if (c.position.x > 140) c.position.x = -140;
      }
    }

    // Spin floating coins
    for (const c of this.coins) {
      if (c.collected) continue;
      c.mesh.rotation.y += dt * 2.4;
      c.mesh.position.y = c.baseY + Math.sin(this.elapsed * 3 + c.baseY) * 0.24;
    }

    // Animate NPC waving & floating star + toggle island signs so current island doesn't collide with HUD banner
    for (const isl of this.islands) {
      if (isl.sign) {
        isl.sign.visible = isl.id !== this.currentWorldId;
      }
      const star = isl.npc.userData.star;
      const arm = isl.npc.userData.rArm;
      if (star) {
        star.rotation.y += dt * 2.2;
        star.position.y = 3.55 + Math.sin(this.elapsed * 3 + isl.id) * 0.2;
      }
      if (arm) {
        arm.rotation.z = 0.4 + Math.sin(this.elapsed * 4.5 + isl.id) * 0.22;
      }
    }

    // Update all 8 3D probability machines
    for (const key in this.machines) {
      this.machines[key]?.update?.(dt, this.elapsed);
    }
  }

  updateParticles(dt) {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life -= dt;
      p.vel.y -= 12 * dt;
      p.mesh.position.addScaledVector(p.vel, dt);
      p.mesh.rotation.x += dt * 6;
      p.mesh.rotation.y += dt * 5;
      p.mesh.scale.setScalar(Math.max(0.01, p.life));
      if (p.life <= 0) {
        this.scene.remove(p.mesh);
        this.particles.splice(i, 1);
      }
    }
  }

  updateCamera(dt) {
    if (this.labFocusTarget) {
      this.camera.position.lerp(this.labFocusTarget.pos, Math.min(1, dt * 6));
      this.camera.lookAt(this.labFocusTarget.lookAt);
      return;
    }

    const offsetX = Math.sin(this.camYaw) * Math.cos(this.camPitch) * this.camDist;
    const offsetY = Math.sin(this.camPitch) * this.camDist + 2.6;
    const offsetZ = Math.cos(this.camYaw) * Math.cos(this.camPitch) * this.camDist;

    const desiredPos = new THREE.Vector3(
      this.playerPos.x + offsetX,
      this.playerPos.y + offsetY,
      this.playerPos.z + offsetZ
    );
    this.camera.position.lerp(desiredPos, Math.min(1, dt * 8));
    this.camera.lookAt(this.playerPos.x, this.playerPos.y + 1.9, this.playerPos.z);
  }
}
