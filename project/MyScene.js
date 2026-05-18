import { CGFscene, CGFcamera, CGFaxis, CGFappearance } from '../lib/CGF.js';
import { MySphere } from './primitives/MySphere.js';
import { Terrain } from './scene/Terrain.js';
import { Environment } from './scene/Environment.js';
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
        this.environment = new Environment(this);
        this.ground = new Terrain(this, 200, 50);  // Reduced from 100 to 50 divisions
        this.player = new MySphere(this, 16, 16);
        this.flower = new Flower(this, 6);

        this.playerMat = new CGFappearance(this);
        this.playerMat.setAmbient(0.3, 0.5, 0.9, 1);
        this.playerMat.setDiffuse(0.4, 0.6, 1.0, 1);
        this.playerMat.setSpecular(0.8, 0.8, 0.9, 1);
        this.playerMat.setShininess(50);

        this.displayAxis = true;

        this.setUpdatePeriod(16);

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
        if (this._lastTime === null) { this._lastTime = t; return; }
        const dt = (t - this._lastTime) / 1000.0;
        this._lastTime = t;
        this.environment.update(t, dt);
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

        this.environment.display();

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
    }
}
