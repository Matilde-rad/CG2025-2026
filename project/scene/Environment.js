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

        this.cloudShader = new CGFshader(scene.gl, config.cloudShaderVert, config.cloudShaderFrag);
        this.cloudShader.setUniformsValues({
            uSoftness: config.cloudSoftness,
            uDensity: config.cloudDensity,
            uBaseColor: config.cloudBaseColor,
            uShadowColor: config.cloudShadowColor,
        });
        this._cloudFrameUniforms = { uTime: 0 };

        this.sun = new MySphere(scene, config.sunSlices, config.sunStacks);
        this.sunMat = new CGFappearance(scene);
        this.sunMat.setAmbient(1.0, 0.95, 0.5, 1);
        this.sunMat.setDiffuse(1.0, 0.98, 0.5, 1);
        this.sunMat.setSpecular(1.0, 1.0, 0.9, 1);
        this.sunMat.setEmission(1.0, 0.98, 0.6, 1);
        this.sunMat.setShininess(100);

        const wind = config.cloudWindDir;
        const wlen = Math.max(Math.hypot(wind[0], wind[2]), 1e-6);
        this._windX = wind[0] / wlen;
        this._windZ = wind[2] / wlen;

        const halfP = config.cloudWrapHalfRange;
        const halfQ = config.cloudPerpHalfRange;
        const fade = config.cloudFadeBand;
        const visibleP = Math.max(halfP - fade, 1);

        this.clouds = [];
        for (let i = 0; i < config.numClouds; i++) {
            const shape = config.cloudShapes[Math.floor(Math.random() * config.cloudShapes.length)];
            const scale = config.cloudScaleMin + Math.random() * (config.cloudScaleMax - config.cloudScaleMin);
            const bobAmp = config.cloudBobAmpMin + Math.random() * (config.cloudBobAmpMax - config.cloudBobAmpMin);

            const parallel = -visibleP + Math.random() * (2 * visibleP);
            const perp = -halfQ + Math.random() * (2 * halfQ);
            const x = parallel * this._windX - perp * this._windZ;
            const z = parallel * this._windZ + perp * this._windX;
            const y = config.cloudYMin + Math.random() * (config.cloudYMax - config.cloudYMin);

            this.clouds.push({
                view: new CloudView(scene, shape, config),
                basePos: [x, y, z],
                scale,
                bobPhase: Math.random() * Math.PI * 2,
                bobAmp,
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

        const sec = t / 1000.0;
        const wxn = this._windX;
        const wzn = this._windZ;
        const drift = cfg.cloudDriftSpeed * sec;
        const half = cfg.cloudWrapHalfRange;
        const span = 2 * half;
        const fadeBand = Math.max(cfg.cloudFadeBand, 1e-3);
        const gl = scene.gl;

        scene.setActiveShader(this.cloudShader);
        gl.enable(gl.BLEND);
        gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
        gl.depthMask(false);

        this._cloudFrameUniforms.uTime = sec % 6283.185;
        this.cloudShader.setUniformsValues(this._cloudFrameUniforms);

        for (const c of this.clouds) {
            const baseX = c.basePos[0];
            const baseZ = c.basePos[2];
            const baseParallel = baseX * wxn + baseZ * wzn;
            const basePerp = -baseX * wzn + baseZ * wxn;

            const parallel = baseParallel + drift;
            const wrapped = ((parallel + half) % span + span) % span - half;

            const x = wrapped * wxn - basePerp * wzn;
            const z = wrapped * wzn + basePerp * wxn;
            const y = c.basePos[1] + Math.sin(sec * cfg.cloudBobFreq + c.bobPhase) * c.bobAmp;

            const distFromEdge = half - Math.abs(wrapped);
            const opacity = Math.max(0, Math.min(1, distFromEdge / fadeBand));

            scene.pushMatrix();
            scene.translate(x, y, z);
            scene.scale(c.scale, c.scale, c.scale);
            c.view.draw(this.cloudShader, opacity);
            scene.popMatrix();
        }

        gl.depthMask(true);
        gl.disable(gl.BLEND);
        scene.setActiveShader(scene.defaultShader);
    }
}
