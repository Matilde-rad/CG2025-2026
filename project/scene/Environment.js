import { CGFappearance, CGFshader } from '../../lib/CGF.js';
import { MySphere } from '../render/primitives/MySphere.js';
import { CloudView } from '../render/views/CloudView.js';

export class Environment {
    constructor(scene, config) {
        this.scene = scene;
        this.cfg = config;

        this.sky = new MySphere(scene, config.skySlices, config.skyStacks, true, true);
        this.skyMat = new CGFappearance(scene);
        this.skyMat.setAmbient(0, 0, 0, 1);
        this.skyMat.setDiffuse(0, 0, 0, 1);
        this.skyMat.setSpecular(0, 0, 0, 1);
        this.skyMat.setEmission(1, 1, 1, 1);
        this.skyMat.setShininess(1);
        this.skyMat.loadTexture(config.skyTexture);
        this.skyMat.setTextureWrap('REPEAT', 'CLAMP_TO_EDGE');
        this.skyShader = new CGFshader(scene.gl, config.skyShaderVert, config.skyShaderFrag);

        this.sun = new MySphere(scene, config.sunSlices, config.sunStacks);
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
        const cfg = this.cfg;
        this.clouds = [];
        for (let i = 0; i < cfg.numClouds; i++) {
            const x = (Math.random() - 0.5) * cfg.cloudXZRange;
            const y = cfg.cloudYMin + Math.random() * (cfg.cloudYMax - cfg.cloudYMin);
            const z = (Math.random() - 0.5) * cfg.cloudXZRange;
            const scale = cfg.cloudScaleMin + Math.random() * (cfg.cloudScaleMax - cfg.cloudScaleMin);
            const iterations = cfg.cloudIterMin + Math.floor(Math.random() * (cfg.cloudIterMax - cfg.cloudIterMin + 1));
            this.clouds.push({
                cloud: new CloudView(this.scene, iterations),
                pos: [x, y, z],
                scale,
            });
        }
    }

    update(t, dt) {
        this.driftAngle += this.cfg.cloudDriftSpeed;
    }

    display() {
        const scene = this.scene;
        const cfg = this.cfg;

        scene.setActiveShader(this.skyShader);
        scene.pushMatrix();
        scene.scale(cfg.skyRadius, cfg.skyRadius, cfg.skyRadius);
        this.skyMat.apply();
        this.sky.display();
        scene.popMatrix();
        scene.setActiveShader(scene.defaultShader);

        scene.pushMatrix();
        scene.translate(...cfg.sunPosition);
        scene.scale(cfg.sunScale, cfg.sunScale, cfg.sunScale);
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
