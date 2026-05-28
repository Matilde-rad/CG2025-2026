import { CGFappearance, CGFshader } from '../../lib/CGF.js';
import { MySphere } from '../render/primitives/MySphere.js';
import { CloudView } from '../render/views/CloudView.js';

export class Environment {
    constructor(scene, config) {
        this.cfg = config;

        this.sky = new MySphere(scene, config.skySlices, config.skyStacks, true, true);
        this.skyMat = new CGFappearance(scene);
        this.skyMat.setAmbient(0, 0, 0, 1);
        this.skyMat.setDiffuse(0, 0, 0, 1);
        this.skyMat.setSpecular(0, 0, 0, 1);
        this.skyMat.setEmission(1, 1, 1, 1);
        this.skyMat.setShininess(1);
        this.skyMat.loadTexture(config.skyTexture);
        this.skyMat.setTextureWrap('REPEAT', 'REPEAT');
        this.skyShader = new CGFshader(scene.gl, config.skyShaderVert, config.skyShaderFrag);

        this.sun = new MySphere(scene, config.sunSlices, config.sunStacks);
        this.sunMat = new CGFappearance(scene);
        this.sunMat.setAmbient(1.0, 0.95, 0.5, 1);
        this.sunMat.setDiffuse(1.0, 0.98, 0.5, 1);
        this.sunMat.setSpecular(1.0, 1.0, 0.9, 1);
        this.sunMat.setEmission(1.0, 0.98, 0.6, 1);
        this.sunMat.setShininess(100);

        this.clouds = [];
        // Fixed positions for clouds, but they generate randomly
        const cloudPositions = [
            { x: -30, y: 150, z: 20 },
            { x: 25, y: 160, z: -35 },
            { x: 0, y: 140, z: 40 },
            { x: -40, y: 170, z: -20 },
            { x: 35, y: 145, z: 30 }
        ];

        for (let i = 0; i < Math.min(config.numClouds, cloudPositions.length); i++) {
            const pos = cloudPositions[i];
            const scale = config.cloudScaleMin + Math.random() * (config.cloudScaleMax - config.cloudScaleMin);
            const iterations = config.cloudIterMin + Math.floor(Math.random() * (config.cloudIterMax - config.cloudIterMin + 1));
            this.clouds.push({
                view: new CloudView(scene, iterations, config),
                pos: [pos.x, pos.y, pos.z],
                scale,
            });
        }
    }

    render(scene, t) {
        const cfg = this.cfg;

        scene.setActiveShader(this.skyShader);
        scene.pushMatrix();
        scene.scale(cfg.skyRadius, cfg.skyRadius, cfg.skyRadius);
        this.skyMat.apply();
        this.sky.display();
        scene.popMatrix();
        scene.setActiveShader(scene.defaultShader);

        scene.pushMatrix();
        scene.translate(cfg.sunPosition[0], cfg.sunPosition[1], cfg.sunPosition[2]);
        scene.scale(cfg.sunScale, cfg.sunScale, cfg.sunScale);
        this.sunMat.apply();
        this.sun.display();
        scene.popMatrix();

        const driftAngle = t * cfg.cloudDriftSpeed;
        scene.pushMatrix();
        scene.rotate(driftAngle, 0, 1, 0);
        for (const c of this.clouds) {
            scene.pushMatrix();
            scene.translate(c.pos[0], c.pos[1], c.pos[2]);
            scene.scale(c.scale, c.scale, c.scale);
            c.view.render(scene, t);
            scene.popMatrix();
        }
        scene.popMatrix();
    }
}
