import { CGFobject, CGFshader } from '../../../lib/CGF.js';

// One blade is a cross of two quads (each quad = 2 triangles). Local origin
// is at the blade's base; tip is at y=1 before scaling.
const BLADE_LOCAL_VERTS = [
    [-0.06, 0,  0   ],
    [ 0.06, 0,  0   ],
    [ 0,    1,  0   ],
    [ 0,    0, -0.06],
    [ 0,    0,  0.06],
    [ 0,    1,  0   ],
];
const BLADE_LOCAL_NORMALS = [
    [0, 0, 1], [0, 0, 1], [0, 0, 1],
    [1, 0, 0], [1, 0, 0], [1, 0, 0],
];
const BLADE_LOCAL_INDICES = [0, 1, 2,  1, 0, 2,  3, 4, 5,  4, 3, 5];

// CGF's CGFobject builds its index buffer as a Uint16Array, so a single merged
// mesh can address at most 65,536 vertices. At 6 verts/blade that's 10,922
// blades; we cap a chunk well under that and split larger fields across
// multiple meshes so indices never wrap.
const MAX_BLADES_PER_CHUNK = 10000;

// All blades of one color group baked into a single VBO. World positions
// are pre-multiplied; per-blade phase and per-vertex height weight ride
// along inside texCoord (the fragment shader doesn't sample a texture).
class GrassFieldMesh extends CGFobject {
    constructor(scene, blades) {
        super(scene);
        this._blades = blades;
        this.initBuffers();
    }

    initBuffers() {
        const verts = [], normals = [], texCoords = [], indices = [];
        let baseIdx = 0;

        //combining all of the blades into a single vbo
        for (const b of this._blades) {
            for (let vi = 0; vi < 6; vi++) {
                const lv = BLADE_LOCAL_VERTS[vi];
                const ln = BLADE_LOCAL_NORMALS[vi];
                // correcting to world position
                verts.push(
                    b.x + lv[0],
                    b.y + lv[1] * b.scaleY,
                    b.z + lv[2],
                );
                normals.push(ln[0], ln[1], ln[2]);
                texCoords.push(b.phase, lv[1]);   // .s = phase, .t = height weight
            }
            for (const i of BLADE_LOCAL_INDICES) indices.push(baseIdx + i);
            baseIdx += 6;
        }
        this.vertices  = verts;
        this.normals   = normals;
        this.texCoords = texCoords;
        this.indices   = indices;
        this.primitiveType = this.scene.gl.TRIANGLES;
        this.initGLBuffers();
    }
}

export class GrassView {
    constructor(scene, config, boundsRadius) {
        this._scene  = scene;
        this._cfg    = config;
        this._boundsRadius = boundsRadius;
        this.shader  = new CGFshader(scene.gl, config.shaderVert, config.shaderFrag);
        this._uFrame = {
            uTime:         0,
            uWindStrength: config.windStrength,
            uWindSpeed:    config.windSpeed,
        };
        this.greenMeshes = [];
        this.dryMeshes   = [];
        this._ready    = false;

        this._greenColors = {
            uColorBase: [0.07, 0.28, 0.07],
            uColorTip:  [0.07, 0.43, 0.07],
        };
        this._dryColors = {
            uColorBase: [0.42, 0.32, 0.10],
            uColorTip:  [0.78, 0.66, 0.28],
        };
    }

    buildBlades(terrain, pathField) {
        const cfg = this._cfg;
        const greenBlades = this._generatePatch(
            cfg.patchCount,    cfg.bladesPerPatch,
            cfg.patchRadius,   terrain, pathField,
            cfg.bladeHeightMin, cfg.bladeHeightMax
        );
        const dryBlades = this._generatePatch(
            cfg.dryPatchCount,  cfg.dryBladesPerPatch,
            cfg.dryPatchRadius, terrain, pathField,
            cfg.dryBladeHeightMin, cfg.dryBladeHeightMax
        );
        this.greenMeshes = this._buildChunks(greenBlades);
        this.dryMeshes   = this._buildChunks(dryBlades);
        this._ready    = true;
        console.log('[GrassView] buildBlades done —',
            greenBlades.length, 'green +', dryBlades.length, 'dry blades (',
            this.greenMeshes.length + this.dryMeshes.length, 'merged draws/frame)');
    }

    _buildChunks(blades) {
        const meshes = [];
        for (let i = 0; i < blades.length; i += MAX_BLADES_PER_CHUNK) {
            meshes.push(new GrassFieldMesh(this._scene, blades.slice(i, i + MAX_BLADES_PER_CHUNK)));
        }
        return meshes;
    }

    _generatePatch(patchCount, bladesPerPatch, patchRadius, terrain, pathField, hMin, hMax) {
        const blades = [];
        const boundsRadius = this._boundsRadius;
        for (let p = 0; p < patchCount; p++) {
            // Pick a random patch center inside the dome. The sqrt on the
            // distance keeps patches spread evenly instead of bunching up
            // near the middle.
            const patchDistance = boundsRadius * Math.sqrt(Math.random());
            const patchAngle = Math.random() * Math.PI * 2;
            const cx = Math.cos(patchAngle) * patchDistance;
            const cz = Math.sin(patchAngle) * patchDistance;
            for (let b = 0; b < bladesPerPatch; b++) {
                const bladeAngle = Math.random() * Math.PI * 2;
                const bladeDistance = patchRadius * Math.sqrt(Math.random());
                const x = cx + Math.cos(bladeAngle) * bladeDistance;
                const z = cz + Math.sin(bladeAngle) * bladeDistance;
                if (pathField && pathField.containsPoint(x, z)) continue;
                blades.push({
                    x, y: terrain.heightAt(x, z), z,
                    scaleY: hMin + Math.random() * (hMax - hMin),
                    phase: x * 0.15 + z * 0.05,
                });
            }
        }
        return blades;
    }

    render(scene, t) {
        if (!this._ready) return;

        this._uFrame.uTime = (t / 1000.0) % 628.318;
       
        scene.setActiveShader(this.shader);
        this.shader.setUniformsValues(this._uFrame);
        this.shader.setUniformsValues(this._greenColors);
        for (const m of this.greenMeshes) m.display();
        this.shader.setUniformsValues(this._dryColors);
        for (const m of this.dryMeshes) m.display();
        scene.setActiveShader(scene.defaultShader);
    }
}
