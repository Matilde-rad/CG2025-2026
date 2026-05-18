import { CGFappearance, CGFshader } from '../../lib/CGF.js';
import { MySphere } from '../render/primitives/MySphere.js';
import { CloudView } from '../render/views/CloudView.js';

const CONFIG = {
    skyRadius: 100,
    skySlices: 32,
    skyStacks: 16,
    skyTexture: 'textures/sky.jpeg',

    sunPosition: [50, 70, 30],
    sunScale: 5,
    sunSlices: 16,
    sunStacks: 16,

    numClouds: 5,
    cloudYMin: 50,
    cloudYMax: 75,
    cloudXZRange: 100,
    cloudScaleMin: 2,
    cloudScaleMax: 4.5,
    cloudIterMin: 1,
    cloudIterMax: 3,
    cloudDriftSpeed: 0.0002,
};

export class Environment {
    constructor(scene) {
        this.scene = scene;

        this.sky = new MySphere(scene, CONFIG.skySlices, CONFIG.skyStacks, true, true);
        this.skyMat = new CGFappearance(scene);
        this.skyMat.setAmbient(0, 0, 0, 1);
        this.skyMat.setDiffuse(0, 0, 0, 1);
        this.skyMat.setSpecular(0, 0, 0, 1);
        this.skyMat.setEmission(1, 1, 1, 1);
        this.skyMat.setShininess(1);
        this.skyMat.loadTexture(CONFIG.skyTexture);
        this.skyMat.setTextureWrap('REPEAT', 'CLAMP_TO_EDGE');
        this.skyShader = new CGFshader(scene.gl, 'shaders/sky.vert', 'shaders/sky.frag');

        this.sun = new MySphere(scene, CONFIG.sunSlices, CONFIG.sunStacks);
        this.sunMat = new CGFappearance(scene);
        this.sunMat.setAmbient(1.0, 0.95, 0.5, 1);
        this.sunMat.setDiffuse(1.0, 0.98, 0.5, 1);
        this.sunMat.setSpecular(1.0, 1.0, 0.9, 1);
        this.sunMat.setEmission(1.0, 0.98, 0.6, 1);
        this.sunMat.setShininess(100);

        this.driftAngle = 0;
        this.initClouds();
    }

    initClouds() {
        this.clouds = [];
        for (let i = 0; i < CONFIG.numClouds; i++) {
            const x = (Math.random() - 0.5) * CONFIG.cloudXZRange;
            const y = CONFIG.cloudYMin + Math.random() * (CONFIG.cloudYMax - CONFIG.cloudYMin);
            const z = (Math.random() - 0.5) * CONFIG.cloudXZRange;
            const scale = CONFIG.cloudScaleMin + Math.random() * (CONFIG.cloudScaleMax - CONFIG.cloudScaleMin);
            const iterations = CONFIG.cloudIterMin + Math.floor(Math.random() * (CONFIG.cloudIterMax - CONFIG.cloudIterMin + 1));
            this.clouds.push({
                cloud: new CloudView(this.scene, iterations),
                pos: [x, y, z],
                scale,
            });
        }
    }

    regenerateClouds() {
        this.initClouds();
    }

    update(t, dt) {
        this.driftAngle += CONFIG.cloudDriftSpeed;
    }

    display() {
        const scene = this.scene;

        scene.setActiveShader(this.skyShader);
        scene.pushMatrix();
        scene.scale(CONFIG.skyRadius, CONFIG.skyRadius, CONFIG.skyRadius);
        this.skyMat.apply();
        this.sky.display();
        scene.popMatrix();
        scene.setActiveShader(scene.defaultShader);

        scene.pushMatrix();
        scene.translate(...CONFIG.sunPosition);
        scene.scale(CONFIG.sunScale, CONFIG.sunScale, CONFIG.sunScale);
        this.sunMat.apply();
        this.sun.display();
        scene.popMatrix();

        scene.pushMatrix();
        scene.rotate(this.driftAngle, 0, 1, 0);
        for (const c of this.clouds) {
            scene.pushMatrix();
            scene.translate(c.pos[0], c.pos[1], c.pos[2]);
            scene.scale(c.scale, c.scale, c.scale);
            c.cloud.display();
            scene.popMatrix();
        }
        scene.popMatrix();
    }
}
