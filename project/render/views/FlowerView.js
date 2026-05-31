import { CGFappearance, CGFobject } from '../../../lib/CGF.js';
import { MySphere } from '../primitives/MySphere.js';
import { MyCylinder } from '../primitives/MyCylinder.js';
import { MyPetal } from '../primitives/MyPetal.js';

// CGF/WebGL1 indices are Uint16, so each underlying CGFobject mesh maxes out
// at 65535 vertices. FlowerBatch rolls over to a new chunk transparently
const MAX_VERTS_PER_CHUNK = 65535;

class FlowerChunk extends CGFobject {
    constructor(scene) {
        super(scene);
        this.vertices = [];
        this.normals = [];
        this.indices = [];
        this.texCoords = [];
        this._base = 0;
    }

    add(geo, posM, normalM) {
        const vertCount = geo.vertices.length / 3;
        const verts = this.vertices, norms = this.normals;
        for (let i = 0; i < vertCount; i++) {
            const x = geo.vertices[i*3], y = geo.vertices[i*3+1], z = geo.vertices[i*3+2];
            verts.push(
                posM[0]*x + posM[1]*y + posM[2]*z  + posM[3],
                posM[4]*x + posM[5]*y + posM[6]*z  + posM[7],
                posM[8]*x + posM[9]*y + posM[10]*z + posM[11],
            );
            const nx = geo.normals[i*3], ny = geo.normals[i*3+1], nz = geo.normals[i*3+2];
            norms.push(
                normalM[0]*nx + normalM[1]*ny + normalM[2]*nz,
                normalM[3]*nx + normalM[4]*ny + normalM[5]*nz,
                normalM[6]*nx + normalM[7]*ny + normalM[8]*nz,
            );
            this.texCoords.push(0, 0);
        }
        for (const idx of geo.indices) this.indices.push(this._base + idx);
        this._base += vertCount;
    }

    finalize() {
        this.primitiveType = this.scene.gl.TRIANGLES;
        this.initGLBuffers();
    }
}

// Bakes many transformed copies of small primitives into a few large VBOs.
// `add(geo, posM, normalM)` takes a 12-float row-major 3x4 position matrix
// and a 9-float row-major 3x3 normal matrix.
class FlowerBatch {
    constructor(scene) {
        this._scene = scene;
        this._chunks = [];
        this._cur = null;
    }

    add(geo, posM, normalM) {
        const vertsNeeded = geo.vertices.length / 3;
        if (!this._cur || (this._cur.vertices.length / 3) + vertsNeeded > MAX_VERTS_PER_CHUNK) {
            this._cur = new FlowerChunk(this._scene);
            this._chunks.push(this._cur);
        }
        this._cur.add(geo, posM, normalM);
    }

    finalize() { for (const c of this._chunks) c.finalize(); }
    display()  { for (const c of this._chunks) c.display(); }
}

// Muted wildflower colors. Pure primaries look like plastic out on the prairie.
const PETAL_COLORS = [
    [0.88, 0.70, 0.78],   // dusty pink
    [0.80, 0.32, 0.32],   // muted red
    [0.72, 0.58, 0.82],   // soft lavender
    [0.88, 0.78, 0.38],   // butter yellow
    [0.86, 0.52, 0.22],   // burnt orange
    [0.86, 0.86, 0.82],   // off-white
    [0.40, 0.52, 0.78],   // dusty blue
];

export class FlowerView {
    constructor(scene, config) {
        this._scene = scene;
        this.numPetals = config.numPetals;
        this.stemRadius = config?.stemRadius ?? 0.05;
        this.petalYOffset = config?.petalYOffset ?? -0.08;
        this.petalZOffset = config?.petalZOffset ?? 0.08;
        this.petalRotation = config?.petalRotation ?? Math.PI / 3;
        this.centerScale = config?.centerScale ?? 0.08;

        // Per-petal cos/sin of the around-Y rotation, baked once.
        this._petalCos = new Float32Array(this.numPetals);
        this._petalSin = new Float32Array(this.numPetals);
        for (let i = 0; i < this.numPetals; i++) {
            const a = (2 * Math.PI * i) / this.numPetals;
            this._petalCos[i] = Math.cos(a);
            this._petalSin[i] = Math.sin(a);
        }

        // Unit primitives whose raw vertex data we sample from when batching.
        // Center sphere is intentionally low-poly — at 0.08 × flower.scale it's
        // a dot, no point spending 81 verts on it.
        this._stemGeo   = new MyCylinder(scene, this.stemRadius, 6);
        this._petalGeo  = new MyPetal(scene);
        this._centerGeo = new MySphere(scene, 6, 4);

        // Dusty olive stem, barely any shine — plant tissue isn't glossy.
        this.stemMaterial = new CGFappearance(scene);
        this.stemMaterial.setAmbient(0.18, 0.28, 0.12, 1.0);
        this.stemMaterial.setDiffuse(0.28, 0.38, 0.18, 1.0);
        this.stemMaterial.setSpecular(0.02, 0.02, 0.02, 1.0);
        this.stemMaterial.setShininess(2);

        this.petalMaterials = PETAL_COLORS.map(c => {
            const m = new CGFappearance(scene);
            m.setAmbient(c[0] * 0.7, c[1] * 0.7, c[2] * 0.7, 1.0);
            m.setDiffuse(c[0], c[1], c[2], 1.0);
            m.setSpecular(0.04, 0.04, 0.04, 1.0);
            m.setShininess(4);
            return m;
        });

        this.centerMaterial = new CGFappearance(scene);
        this.centerMaterial.setAmbient(0.55, 0.45, 0.12, 1.0);
        this.centerMaterial.setDiffuse(0.78, 0.66, 0.22, 1.0);
        this.centerMaterial.setSpecular(0.06, 0.06, 0.04, 1.0);
        this.centerMaterial.setShininess(6);

        this._stems = null;
        this._centers = null;
        this._petals = null;
    }

    // Bake every flower into a small set of merged meshes. Call this AFTER
    // _bakeGroundHeights — we read flower.groundY for the world Y.
    buildBatch(flowers) {
        this._stems   = new FlowerBatch(this._scene);
        this._centers = new FlowerBatch(this._scene);
        this._petals  = PETAL_COLORS.map(() => new FlowerBatch(this._scene));

        const cosPetalRot = Math.cos(this.petalRotation);
        const sinPetalRot = Math.sin(this.petalRotation);
        const petalYOff   = this.petalYOffset;
        const petalZOff   = this.petalZOffset;
        const centerScale = this.centerScale;

        // Reusable scratch matrices so we don't allocate per flower/petal.
        const stemMatrix   = new Float32Array(12);
        const centerMatrix = new Float32Array(12);
        const petalMatrix  = new Float32Array(12);
        const normalMatrix = new Float32Array(9);

        for (const f of flowers) {
            // Flower tilt: Rodrigues rotation around axis (axisX, 0, axisZ)
            // by tiltAngle. |axis| = 1 by construction in Flower.js.
            const tiltAngle      = -f.inclineAmount;
            const cosTilt        = Math.cos(tiltAngle);
            const sinTilt        = Math.sin(tiltAngle);
            const oneMinusCos    = 1 - cosTilt;
            const axisX          = f.tiltAxisX;
            const axisZ          = f.tiltAxisZ;
            // Rotation matrix R, row-major:
            const r00 = cosTilt + axisX*axisX*oneMinusCos;
            const r01 = -axisZ*sinTilt;
            const r02 = axisX*axisZ*oneMinusCos;
            const r10 = axisZ*sinTilt;
            const r11 = cosTilt;
            const r12 = -axisX*sinTilt;
            const r20 = axisZ*axisX*oneMinusCos;
            const r21 = axisX*sinTilt;
            const r22 = cosTilt + axisZ*axisZ*oneMinusCos;

            const flowerScale = f.scale ?? 1;
            const baseX       = f.position.x;
            const baseY       = f.groundY ?? 0;
            const baseZ       = f.position.z;
            const stemHeight  = f.stemHeight;

            // Normals only need the rotation part (uniform scale doesn't
            // change direction).
            normalMatrix[0]=r00; normalMatrix[1]=r01; normalMatrix[2]=r02;
            normalMatrix[3]=r10; normalMatrix[4]=r11; normalMatrix[5]=r12;
            normalMatrix[6]=r20; normalMatrix[7]=r21; normalMatrix[8]=r22;

            // Stem: unit cylinder has y in [0,1] which we stretch to stemHeight.
            // Fold stemHeight into the y-column, then flowerScale into all
            // rotation columns. Stem normals have y=0 so the non-uniform
            // Y-scale doesn't affect them.
            const yColScale = flowerScale * stemHeight;
            stemMatrix[0]  = r00*flowerScale;  stemMatrix[1]  = r01*yColScale;  stemMatrix[2]  = r02*flowerScale;  stemMatrix[3]  = baseX;
            stemMatrix[4]  = r10*flowerScale;  stemMatrix[5]  = r11*yColScale;  stemMatrix[6]  = r12*flowerScale;  stemMatrix[7]  = baseY;
            stemMatrix[8]  = r20*flowerScale;  stemMatrix[9]  = r21*yColScale;  stemMatrix[10] = r22*flowerScale;  stemMatrix[11] = baseZ;
            this._stems.add(this._stemGeo, stemMatrix, normalMatrix);

            // Center: uniform scale `centerScale * flowerScale`, lifted to the
            // top of the stem in flower-local frame (y += stemHeight). Lifting
            // in local frame contributes (R · flowerScale) · (0, stemHeight, 0)
            // to the world translation, i.e. (r01, r11, r21) * yColScale.
            const centerWorldScale = centerScale * flowerScale;
            centerMatrix[0]  = r00*centerWorldScale;  centerMatrix[1]  = r01*centerWorldScale;  centerMatrix[2]  = r02*centerWorldScale;  centerMatrix[3]  = baseX + r01*yColScale;
            centerMatrix[4]  = r10*centerWorldScale;  centerMatrix[5]  = r11*centerWorldScale;  centerMatrix[6]  = r12*centerWorldScale;  centerMatrix[7]  = baseY + r11*yColScale;
            centerMatrix[8]  = r20*centerWorldScale;  centerMatrix[9]  = r21*centerWorldScale;  centerMatrix[10] = r22*centerWorldScale;  centerMatrix[11] = baseZ + r21*yColScale;
            this._centers.add(this._centerGeo, centerMatrix, normalMatrix);

            // Petals: each petal's local-frame transform is
            //   rotY(petalAngle) · translate(0, petalYOff, petalZOff) · rotX(petalRotation)
            // then lifted by (0, stemHeight, 0) and put through the flower transform.
            // Compose flower ⊗ petal-local into petalMatrix directly per petal.
            const petalBucket = this._petals[f.colorIndex % this._petals.length];
            const invFlowerScale = 1 / flowerScale;
            for (let i = 0; i < this.numPetals; i++) {
                const cosPetalAngle = this._petalCos[i];
                const sinPetalAngle = this._petalSin[i];
                // Petal-local 3x4 matrix (row=output axis, col=input dim):
                //   x' =  cosPetalAngle·x + sinPetalAngle·sinPetalRot·y + sinPetalAngle·cosPetalRot·z + sinPetalAngle·petalZOff
                //   y' =                    cosPetalRot·y               - sinPetalRot·z               + petalYOff + stemHeight
                //   z' = -sinPetalAngle·x + cosPetalAngle·sinPetalRot·y + cosPetalAngle·cosPetalRot·z + cosPetalAngle·petalZOff
                const p00 = cosPetalAngle;
                const p01 = sinPetalAngle*sinPetalRot;
                const p02 = sinPetalAngle*cosPetalRot;
                const p03 = sinPetalAngle*petalZOff;
                const p10 = 0;
                const p11 = cosPetalRot;
                const p12 = -sinPetalRot;
                const p13 = petalYOff + stemHeight;
                const p20 = -sinPetalAngle;
                const p21 = cosPetalAngle*sinPetalRot;
                const p22 = cosPetalAngle*cosPetalRot;
                const p23 = cosPetalAngle*petalZOff;
                // Compose flower (R · flowerScale, translate) with petal-local 3x4.
                petalMatrix[0]  = flowerScale*(r00*p00 + r01*p10 + r02*p20);
                petalMatrix[1]  = flowerScale*(r00*p01 + r01*p11 + r02*p21);
                petalMatrix[2]  = flowerScale*(r00*p02 + r01*p12 + r02*p22);
                petalMatrix[3]  = baseX + flowerScale*(r00*p03 + r01*p13 + r02*p23);
                petalMatrix[4]  = flowerScale*(r10*p00 + r11*p10 + r12*p20);
                petalMatrix[5]  = flowerScale*(r10*p01 + r11*p11 + r12*p21);
                petalMatrix[6]  = flowerScale*(r10*p02 + r11*p12 + r12*p22);
                petalMatrix[7]  = baseY + flowerScale*(r10*p03 + r11*p13 + r12*p23);
                petalMatrix[8]  = flowerScale*(r20*p00 + r21*p10 + r22*p20);
                petalMatrix[9]  = flowerScale*(r20*p01 + r21*p11 + r22*p21);
                petalMatrix[10] = flowerScale*(r20*p02 + r21*p12 + r22*p22);
                petalMatrix[11] = baseZ + flowerScale*(r20*p03 + r21*p13 + r22*p23);
                // Petal normals: rotation part of (flower · petal-local-rotation).
                // petalMatrix's left 3x3 divided by flowerScale is exactly that
                // rotation. normalMatrix gets rebuilt for the next flower's
                // stem/center at the top of the outer loop, so overwriting it
                // here is safe.
                normalMatrix[0] = petalMatrix[0]  * invFlowerScale;
                normalMatrix[1] = petalMatrix[1]  * invFlowerScale;
                normalMatrix[2] = petalMatrix[2]  * invFlowerScale;
                normalMatrix[3] = petalMatrix[4]  * invFlowerScale;
                normalMatrix[4] = petalMatrix[5]  * invFlowerScale;
                normalMatrix[5] = petalMatrix[6]  * invFlowerScale;
                normalMatrix[6] = petalMatrix[8]  * invFlowerScale;
                normalMatrix[7] = petalMatrix[9]  * invFlowerScale;
                normalMatrix[8] = petalMatrix[10] * invFlowerScale;
                petalBucket.add(this._petalGeo, petalMatrix, normalMatrix);
            }
        }

        this._stems.finalize();
        this._centers.finalize();
        for (const batch of this._petals) batch.finalize();
    }

    renderAll() {
        if (!this._stems) return;
        this.stemMaterial.apply();
        this._stems.display();
        this.centerMaterial.apply();
        this._centers.display();
        for (let i = 0; i < this._petals.length; i++) {
            this.petalMaterials[i].apply();
            this._petals[i].display();
        }
    }
}
