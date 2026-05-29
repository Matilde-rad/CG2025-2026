import { CGFobject } from '../../../lib/CGF.js';

// All puffs of one cloud baked into a single VBO. Vertex positions live in
// cloud-local space (cluster offset + unit-sphere * puff radius); normals are
// unit-sphere normals so the fresnel-style alpha in the fragment shader stays
// correct after the per-cloud MV transform.
class CloudMesh extends CGFobject {
    constructor(scene, puffs, slices, stacks) {
        super(scene);
        this._puffs = puffs;
        this._slices = slices;
        this._stacks = stacks;
        this.initBuffers();
    }

    initBuffers() {
        const verts = [], normals = [], texCoords = [], indices = [];
        const sl = this._slices, st = this._stacks;
        const cols = sl + 1;
        let baseIdx = 0;

        for (const puff of this._puffs) {
            const sx = puff.sx, sy = puff.sy, sz = puff.sz;
            const cosY = Math.cos(puff.yaw), sinY = Math.sin(puff.yaw);

            for (let i = 0; i <= st; i++) {
                const phi = Math.PI * i / st;
                const sinPhi = Math.sin(phi);
                const cosPhi = Math.cos(phi);
                for (let j = 0; j <= sl; j++) {
                    const theta = 2 * Math.PI * j / sl;
                    const ux = sinPhi * Math.cos(theta);
                    const uy = cosPhi;
                    const uz = sinPhi * Math.sin(theta);

                    const lx = ux * sx;
                    const ly = uy * sy;
                    const lz = uz * sz;

                    // Ellipsoid surface normal is the implicit gradient,
                    // not the unit-sphere direction. Otherwise the fresnel
                    // alpha gets the silhouette wrong for stretched puffs.
                    let nx = ux / sx;
                    let ny = uy / sy;
                    let nz = uz / sz;
                    const nlen = Math.hypot(nx, ny, nz) || 1;
                    nx /= nlen; ny /= nlen; nz /= nlen;

                    const rx = lx * cosY + lz * sinY;
                    const rz = -lx * sinY + lz * cosY;
                    const rnx = nx * cosY + nz * sinY;
                    const rnz = -nx * sinY + nz * cosY;

                    verts.push(puff.x + rx, puff.y + ly, puff.z + rz);
                    normals.push(rnx, ny, rnz);
                    texCoords.push(0, 0);
                }
            }
            for (let i = 0; i < st; i++) {
                for (let j = 0; j < sl; j++) {
                    const tl = baseIdx + i * cols + j;
                    const tr = tl + 1;
                    const bl = tl + cols;
                    const br = bl + 1;
                    indices.push(tl, tr, bl, tr, br, bl);
                }
            }
            baseIdx += (sl + 1) * (st + 1);
        }

        this.vertices = verts;
        this.normals = normals;
        this.texCoords = texCoords;
        this.indices = indices;
        this.primitiveType = this.scene.gl.TRIANGLES;
        this.initGLBuffers();
    }
}

export class CloudView {
    constructor(scene, shape, config = {}) {
        this.shape = shape;
        this.cloudSeed = [
            Math.random() * 100.0,
            Math.random() * 100.0,
            Math.random() * 100.0,
        ];
        this._cloudUniforms = { uCloudSeed: this.cloudSeed, uCloudAlpha: 1.0 };

        this.scalePower = config?.cloudScalePower ?? 0.75;
        this.offsetScaleMultiplier = config?.cloudOffsetScaleMultiplier ?? 1.2;
        this.puffScaleBase = config?.cloudPuffScaleBase ?? 1.2;
        this.puffScaleVariance = config?.cloudPuffScaleVariance ?? 0.6;
        this.angleRange = config?.cloudAngleRange ?? 60;
        this.distanceBase = config?.cloudDistanceBase ?? 1.5;
        this.distanceVariance = config?.cloudDistanceVariance ?? 1.5;
        this.yOffsetMultiplier = config?.cloudYOffsetMultiplier ?? 0.5;

        this.initGrammar();
        this.initProductions();
        this.buildPuffs();

        const slices = config?.cloudPuffSlices ?? 10;
        const stacks = config?.cloudPuffStacks ?? 10;
        this.mesh = new CloudMesh(scene, this.puffs, slices, stacks);
    }

    initGrammar() {
        this.grammar = ["C"];
    }

    initProductions() {
        this.predecessor = ["C", "C", "C", "C", "C", "C"];
        this.successor = [
            "CC[+C][-C][/C][\\C]",
            "CC[^C][&C][+C][-C]",
            "CCC[+C][-C][/C]",
            "CC[/C][\\C][^C][&C]",
            "CCC[+C][-C]",
            "CC[^C][&C][/C][\\C]"
        ];
    }

    buildPuffs() {
        const iterations = this.shape.iterations;
        const flatten = this.shape.flatten;
        const spread = this.shape.spread;
        const baseScale = Math.pow(this.scalePower, iterations - 1);
        const aspect = this.shape.puffAspect ?? [1, 1, 1];
        const aspectVar = this.shape.puffAspectVariance ?? [0, 0, 0];
        const yawRange = this.shape.puffYawRange ?? 0;

        this.puffs = [];
        for (const cluster of this.shape.clusters) {
            const axiom = this.expand(iterations);
            const clusterPuffs = this.tracePuffs(axiom, baseScale);
            for (const p of clusterPuffs) {
                const sx = p.scale * aspect[0] * (1 + (Math.random() - 0.5) * aspectVar[0]);
                const sy = p.scale * aspect[1] * (1 + (Math.random() - 0.5) * aspectVar[1]);
                const sz = p.scale * aspect[2] * (1 + (Math.random() - 0.5) * aspectVar[2]);
                const yaw = (Math.random() - 0.5) * yawRange;
                this.puffs.push({
                    x: (cluster[0] + p.x) * spread,
                    y: (cluster[1] + p.y) * flatten,
                    z: (cluster[2] + p.z) * spread,
                    sx, sy, sz, yaw,
                });
            }
        }
    }

    expand(iterations) {
        let axiom = "C";
        for (let i = 0; i < iterations; i++) {
            let newString = "";
            for (let j = 0; j < axiom.length; j++) {
                const productions = [];
                for (let p = 0; p < this.predecessor.length; p++) {
                    if (axiom[j] === this.predecessor[p]) {
                        productions.push(p);
                    }
                }
                if (productions.length === 0) {
                    newString += axiom[j];
                } else if (productions.length === 1) {
                    newString += this.successor[productions[0]];
                } else {
                    newString += this.successor[productions[Math.floor(Math.random() * productions.length)]];
                }
            }
            axiom = newString;
        }
        return axiom;
    }

    tracePuffs(axiom, baseScale) {
        const puffs = [];
        const stack = [];
        let currentPos = { x: 0, y: 0, z: 0 };
        let currentDir = { x: 1, y: 0, z: 0 };

        for (let i = 0; i < axiom.length; i++) {
            const char = axiom[i];

            if (char === 'C') {
                const randomOffset = {
                    x: (Math.random() - 0.5) * baseScale * this.offsetScaleMultiplier,
                    y: (Math.random() - 0.5) * baseScale * this.offsetScaleMultiplier,
                    z: (Math.random() - 0.5) * baseScale * this.offsetScaleMultiplier
                };
                const puffScale = baseScale * (this.puffScaleBase + Math.random() * this.puffScaleVariance);
                puffs.push({
                    x: currentPos.x + randomOffset.x,
                    y: currentPos.y + randomOffset.y,
                    z: currentPos.z + randomOffset.z,
                    scale: puffScale,
                });
            } else if (char === '[') {
                stack.push({ pos: { ...currentPos }, dir: { ...currentDir } });
            } else if (char === ']') {
                if (stack.length > 0) {
                    const state = stack.pop();
                    currentPos = state.pos;
                    currentDir = state.dir;
                }
            } else {
                const angle = (Math.random() * this.angleRange - this.angleRange / 2) * Math.PI / 180.0;
                const distance = baseScale * (this.distanceBase + Math.random() * this.distanceVariance);
                switch (char) {
                    case '+':
                    case '-':
                        currentPos.x += Math.cos(angle) * distance;
                        currentPos.z += Math.sin(angle) * distance;
                        break;
                    case '/':
                    case '\\':
                        currentPos.x += Math.cos(angle) * distance;
                        currentPos.y += Math.sin(angle) * distance * this.yOffsetMultiplier;
                        break;
                    case '^':
                    case '&':
                        currentPos.y += Math.sin(angle) * distance * this.yOffsetMultiplier;
                        currentPos.z += Math.cos(angle) * distance;
                        break;
                }
            }
        }
        return puffs;
    }

    // Caller is responsible for activating the cloud shader, enabling blend,
    // turning off depth writes, and setting per-frame uniforms (uTime). This
    // call only touches per-cloud state and issues the merged draw.
    draw(shader, opacity) {
        this._cloudUniforms.uCloudAlpha = opacity;
        shader.setUniformsValues(this._cloudUniforms);
        this.mesh.display();
    }
}
