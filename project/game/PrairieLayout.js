import { PathField } from '../world/PathField.js';
import { findFreePosition } from './spawnSampler.js';

export class PrairieLayout {
    static seed(config) {
        const flowerPatches = [];
        const patchCfg = config.flowerPatches;
        const flowerCfg = config.flower;
        const numPatches = patchCfg.count;
        const terrainSize = config.terrain.size;
        // Scatter everything inside the dome so nothing pokes past the horizon.
        const scatterRadius = config.environment.skyRadius;

        const barn = {
            position: { ...config.barn.position },
            headingRad: config.barn.headingRad,
            radius: config.barn.radius,
            deliveryZoneRadius: config.barn.deliveryZoneRadius,
        };
        const paths = PrairieLayout._seedPaths(config);
        const pathField = new PathField(paths, config.paths.width / 2);
        const wagon = {
            position: {
                x: barn.position.x + Math.sin(barn.headingRad) * (barn.deliveryZoneRadius + 4),
                y: 0,
                z: barn.position.z + Math.cos(barn.headingRad) * (barn.deliveryZoneRadius + 4),
            },
            headingRad: barn.headingRad,
        };
        const barnExclusion  = { position: barn.position,  radius: barn.deliveryZoneRadius };
        const wagonExclusion = { position: wagon.position, radius: config.collision.wagonRadius };

        const radiusSpan      = patchCfg.radiusMax - patchCfg.radiusMin;
        const flowerCountSpan = patchCfg.flowersPerPatchMax - patchCfg.flowersPerPatchMin + 1;
        const stemSpan        = flowerCfg.stemHeightMax - flowerCfg.stemHeightMin;
        const tiltSpan        = flowerCfg.tiltMax - flowerCfg.tiltMin;
        const scaleSpan       = flowerCfg.scaleMax - flowerCfg.scaleMin;
        const randScale = () => flowerCfg.scaleMin + Math.random() * scaleSpan;
        const randStem  = () => flowerCfg.stemHeightMin + Math.random() * stemSpan;
      
        const randColor = () => Math.floor(Math.random() * 256);

        for (let i = 0; i < numPatches; i++) {
            const radius = patchCfg.radiusMin + Math.random() * radiusSpan;
            const pos = findFreePosition({
                boundsRadius: scatterRadius,
                pathField,
                obstacles: [{ position: barn.position, radius: barn.radius }],
                radius,
                pathPadding: radius,
            });
            if (!pos) {
                console.warn(`PrairieLayout: placed ${flowerPatches.length}/${numPatches} flower patches (sampler exhausted)`);
                break;
            }
            const centerX = pos.x;
            const centerZ = pos.z;

            const flowerCount = patchCfg.flowersPerPatchMin + Math.floor(Math.random() * flowerCountSpan);
            const flowers = [];

            // Center flower (upright)
            flowers.push({
                position: { x: centerX, y: 0, z: centerZ },
                colorIndex: randColor(),
                stemHeight: randStem(),
                inclineAngle: 0,
                inclineAmount: 0,
                scale: randScale(),
            });

            // Surrounding flowers (tilted outward)
            const distanceSpan = Math.max(0, radius - patchCfg.innerRadius);
            for (let j = 1; j < flowerCount; j++) {
                const angle = (j / (flowerCount - 1)) * Math.PI * 2 + Math.random() * 0.3; // Evenly distributed
                const distance = patchCfg.innerRadius + Math.random() * distanceSpan;
                const offsetX = Math.cos(angle) * distance;
                const offsetZ = Math.sin(angle) * distance;

                flowers.push({
                    position: {
                        x: centerX + offsetX,
                        y: 0,
                        z: centerZ + offsetZ
                    },
                    colorIndex: randColor(),
                    stemHeight: randStem(),
                    inclineAngle: angle,  // Tilt away from center
                    inclineAmount: flowerCfg.tiltMin + Math.random() * tiltSpan,
                    scale: randScale(),
                });
            }

            flowerPatches.push({
                center: { x: centerX, z: centerZ },
                flowers
            });
        }

        const baseExclusions = [barnExclusion, wagonExclusion];
        const rocks = PrairieLayout._scatterRocks(config, scatterRadius, pathField, baseExclusions);
        const bales = PrairieLayout._scatterBales(config, scatterRadius, pathField, [...baseExclusions, ...rocks]);

        return {
            wagon,
            pathField,
            flowerPatches,
            rocks,
            bales,
            barn,
            paths,
        };
    }

    // Scatter nodes, connect them with an MST rooted at the barn (node 0).
    static _seedPaths(config) {
        const cfg = config.paths;
        const bp = config.barn.position;
        const spread = config.terrain.size * cfg.spreadFraction;

        const nodes = [{ x: bp.x, z: bp.z }];
        const maxAttempts = cfg.nodeCount * 40;
        for (let i = 0; nodes.length < cfg.nodeCount && i < maxAttempts; i++) {
            const x = (Math.random() - 0.5) * spread;
            const z = (Math.random() - 0.5) * spread;
            if (nodes.every(n => Math.hypot(n.x - x, n.z - z) >= cfg.nodeMinSeparation)) {
                nodes.push({ x, z });
            }
        }

        // Prim's MST: pull in the closest outside node, then relax distances.
        const n = nodes.length;
        const inTree = new Array(n).fill(false);
        const minDist = nodes.map(p => Math.hypot(p.x - nodes[0].x, p.z - nodes[0].z));
        const parent  = new Array(n).fill(0);
        inTree[0] = true;
        const paths = [];
        for (let step = 1; step < n; step++) {
            let best = -1, bestD = Infinity;
            for (let j = 0; j < n; j++) {
                if (!inTree[j] && minDist[j] < bestD) { bestD = minDist[j]; best = j; }
            }
            if (best < 0) break;
            inTree[best] = true;
            paths.push(PrairieLayout._bendEdge(nodes[parent[best]], nodes[best], cfg, step * 17.3));
            for (let j = 0; j < n; j++) {
                if (inTree[j]) continue;
                const d = Math.hypot(nodes[best].x - nodes[j].x, nodes[best].z - nodes[j].z);
                if (d < minDist[j]) { minDist[j] = d; parent[j] = best; }
            }
        }
        return paths;
    }

    // Push each step sideways by noise. The sin envelope is zero at both
    // ends so a and b stay pinned.
    static _bendEdge(a, b, cfg, seed) {
        const n = cfg.pointsPerPath;
        const dx = b.x - a.x, dz = b.z - a.z;
        const len = Math.hypot(dx, dz) || 1;
        const perpX = -dz / len, perpZ = dx / len;
        const amp = Math.min(cfg.noiseAmplitude, len * cfg.amplitudePerLength);
        const wps = [];
        for (let i = 0; i <= n; i++) {
            const t = i / n;
            const cx = a.x + dx * t, cz = a.z + dz * t;
            const env = Math.sin(t * Math.PI);
            const off = PrairieLayout._noise2D(cx * cfg.noiseFreq + seed, cz * cfg.noiseFreq + seed) * amp * env;
            wps.push({ x: cx + perpX * off, z: cz + perpZ * off });
        }
        return wps;
    }

    // Cheap deterministic noise, output in [-1, 1].
    static _noise2D(x, y) {
        const ix = Math.floor(x), iy = Math.floor(y);
        const fx = x - ix, fy = y - iy;
        const sx = fx * fx * (3 - 2 * fx);
        const sy = fy * fy * (3 - 2 * fy);
        const hash = (xi, yi) => {
            let v = (Math.imul(xi, 374761393) + Math.imul(yi, 668265263)) | 0;
            v = Math.imul(v ^ (v >>> 13), 1274126177);
            v = (v ^ (v >>> 16)) >>> 0;
            return (v / 4294967296) * 2 - 1;
        };
        const v00 = hash(ix, iy), v10 = hash(ix + 1, iy);
        const v01 = hash(ix, iy + 1), v11 = hash(ix + 1, iy + 1);
        const a = v00 * (1 - sx) + v10 * sx;
        const b = v01 * (1 - sx) + v11 * sx;
        return a * (1 - sy) + b * sy;
    }

    static _scatterRocks(config, scatterRadius, pathField, baseExclusions) {
        const cfg = config.rocks;
        const rocks = [];
        const obstacles = [...baseExclusions];
        for (let i = 0; i < cfg.count; i++) {
            const radius = cfg.radiusMin + Math.random() * (cfg.radiusMax - cfg.radiusMin);
            const pos = findFreePosition({ boundsRadius: scatterRadius, pathField, obstacles, radius, pathPadding: radius });
            if (!pos) {
                console.warn(`PrairieLayout: placed ${rocks.length}/${cfg.count} rocks (sampler exhausted)`);
                break;
            }
            const rock = {
                position: { x: pos.x, y: 0, z: pos.z },
                radius,
                variant: Math.floor(Math.random() * cfg.variants),
                rotation: Math.random() * Math.PI * 2,
            };
            rocks.push(rock);
            obstacles.push(rock);
        }
        return rocks;
    }

    static _scatterBales(config, scatterRadius, pathField, baseExclusions) {
        const cfg = config.bales;
        const bales = [];
        const obstacles = [...baseExclusions];
        for (let i = 0; i < cfg.count; i++) {
            const pos = findFreePosition({ boundsRadius: scatterRadius, pathField, obstacles, radius: cfg.radius });
            if (!pos) {
                console.warn(`PrairieLayout: placed ${bales.length}/${cfg.count} bales (sampler exhausted)`);
                break;
            }
            const bale = {
                id: i,
                position: { x: pos.x, y: 0, z: pos.z },
                visible: true,
            };
            bales.push(bale);
            obstacles.push({ position: bale.position, radius: cfg.radius });
        }
        return bales;
    }
}
