import { CGFscene, CGFcamera, CGFaxis, CGFappearance, CGFtexture, CGFobject, CGFshader } from '../lib/CGF.js';
import { MySphere } from './primitives/MySphere.js';
import { Terrain } from './scene/Terrain.js';
import { Cloud } from './entities/Cloud.js';
import { Flower } from './entities/Flower.js';

export class MyScene extends CGFscene {
    constructor() { super(); }

    init(application) {
        super.init(application);
        this.initCameras();
        this.initLights();

        this.gl.clearColor(0, 0, 0, 1.0);
        this.gl.clearDepth(200.0);
        this.gl.enable(this.gl.DEPTH_TEST);
        this.gl.enable(this.gl.CULL_FACE);
        this.gl.depthFunc(this.gl.LEQUAL);
        this.enableTextures(true);

        this.axis   = new CGFaxis(this);
        this.sky    = new MySphere(this, 32, 16, true, true);
        this.ground = new Terrain(this, 200, 50);  // Reduced from 100 to 50 divisions
        this.sun   = new MySphere(this, 16, 16);
        this.player = new MySphere(this, 16, 16);
        this.flower = new Flower(this, 6);

        this.numClouds = 5;
        this.cloudIterations = 2;

        this.regenerateClouds = function() {
            this.initClouds();
        };

        this.initClouds();

        this.skyMat = new CGFappearance(this);
        this.skyMat.setAmbient(0, 0, 0, 1);
        this.skyMat.setDiffuse(0, 0, 0, 1);
        this.skyMat.setSpecular(0, 0, 0, 1);
        this.skyMat.setEmission(1, 1, 1, 1);
        this.skyMat.setShininess(1);

        this.sunMat = new CGFappearance(this);
        this.sunMat.setAmbient(1.0, 0.95, 0.5, 1);
        this.sunMat.setDiffuse(1.0, 0.98, 0.5, 1);
        this.sunMat.setSpecular(1.0, 1.0, 0.9, 1);
        this.sunMat.setEmission(1.0, 0.98, 0.6, 1);
        this.sunMat.setShininess(100);

        this.playerMat = new CGFappearance(this);
        this.playerMat.setAmbient(0.3, 0.5, 0.9, 1);
        this.playerMat.setDiffuse(0.4, 0.6, 1.0, 1);
        this.playerMat.setSpecular(0.8, 0.8, 0.9, 1);
        this.playerMat.setShininess(50);

        this.skyMat.loadTexture('textures/sky.jpeg');
        this.skyMat.setTextureWrap('REPEAT', 'CLAMP_TO_EDGE');

        this.skyShader = new CGFshader(this.gl, 'shaders/sky.vert', 'shaders/sky.frag');

        this.displayAxis = true;

        // Cloud drift animation
        this.setUpdatePeriod(16);
        this.cloudDriftAngle = 0;

        // movement basics
        this.posX = 0;
        this.posZ = 0;
        this.angle = 0;
        this.speed = 0;
        this._lastTime = null;
        this.keys = {};
        document.addEventListener('keydown', e => this.keys[e.code] = true);
        document.addEventListener('keyup',   e => this.keys[e.code] = false);

    }

    initClouds() {
        this.clouds = [];

        for (let i = 0; i < this.numClouds; i++) {
            const x = (Math.random() - 0.5) * 100;
            const y = 50 + Math.random() * 25;
            const z = (Math.random() - 0.5) * 100;
            const scale = 2 + Math.random() * 2.5;

            // Random iterations for variety (1-3)
            const iterations = 1 + Math.floor(Math.random() * 3);

            this.clouds.push({
                cloud: new Cloud(this, iterations),
                pos: [x, y, z],
                scale: scale
            });
        }
    }

    initCameras() {
        this.camera = new CGFcamera(
            0.5, 0.1, 1500,
            vec3.fromValues(20, 20, 30),
            vec3.fromValues(0, 0, 0)
        );
    }

    initLights() {
        this.lights[0].setPosition(50, 80, 30, 0);
        this.lights[0].setAmbient(0.3, 0.3, 0.3, 1);
        this.lights[0].setDiffuse(1.0, 0.95, 0.8, 1);
        this.lights[0].setSpecular(0.8, 0.8, 0.7, 1);
        this.lights[0].enable();
        this.lights[0].update();
    }

    update(t) {
        this.cloudDriftAngle += 0.0002;
        if (this._lastTime === null) { this._lastTime = t; return; }
        const dt = (t - this._lastTime) / 1000.0;
        this._lastTime = t;
        const k = this.keys;
        if (k['KeyW'])      this.speed = Math.min(this.speed + 5 * dt, 8);
        else if (k['KeyS']) this.speed = Math.max(this.speed - 8 * dt, 0);
        else                this.speed = Math.max(this.speed - 4 * dt, 0);
        if (k['KeyA'])      this.angle -= 1.5 * dt;
        else if (k['KeyD']) this.angle += 1.5 * dt;
        this.posX += this.speed * Math.sin(this.angle) * dt;
        this.posZ += this.speed * Math.cos(this.angle) * dt;
    }

    setDefaultAppearance() {
        this.setAmbient(0.4, 0.4, 0.4, 1);
        this.setDiffuse(0.6, 0.6, 0.6, 1);
        this.setSpecular(0.1, 0.1, 0.1, 1);
        this.setShininess(10);
    }

    display() {
        this.gl.viewport(0, 0, this.gl.canvas.width, this.gl.canvas.height);
        this.gl.clear(this.gl.COLOR_BUFFER_BIT | this.gl.DEPTH_BUFFER_BIT);
        this.updateProjectionMatrix();
        this.loadIdentity();
        this.applyViewMatrix();

        if (this.displayAxis) this.axis.display();

        this.setDefaultAppearance();

        // Sky dome
        this.setActiveShader(this.skyShader);
        this.pushMatrix();
        this.scale(100, 100, 100);
        this.skyMat.apply();
        this.sky.display();
        this.popMatrix();
        this.setActiveShader(this.defaultShader);

        // Sun
        this.pushMatrix();
        this.translate(50, 70, 30);
        this.scale(5, 5, 5);
        this.sunMat.apply();
        this.sun.display();
        this.popMatrix();

        this.ground.display();

        // Player
        this.pushMatrix();
        const terrainHeight = this.ground.getHeightAt(this.posX, this.posZ);
        this.translate(this.posX, terrainHeight + 1, this.posZ);
        this.rotate(this.angle, 0, 1, 0);
        this.playerMat.apply();
        this.player.display();
        this.popMatrix();

        // Flower
        this.pushMatrix();
        this.translate(0, this.ground.getHeightAt(0,0), 0);
        this.flower.display();
        this.popMatrix();

        // Clouds with drift animation
        this.pushMatrix();
        this.rotate(this.cloudDriftAngle, 0, 1, 0);

        for (let cloudData of this.clouds) {
            this.pushMatrix();
            this.translate(cloudData.pos[0], cloudData.pos[1], cloudData.pos[2]);
            this.scale(cloudData.scale, cloudData.scale, cloudData.scale);
            cloudData.cloud.display();
            this.popMatrix();
        }

        this.popMatrix();
        
    }
}
