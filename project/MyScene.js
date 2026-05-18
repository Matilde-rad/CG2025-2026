import { CGFscene, CGFcamera, CGFaxis } from '../lib/CGF.js';
import { Terrain } from './world/Terrain.js';
import { TerrainView } from './render/views/TerrainView.js';
import { Environment } from './scene/Environment.js';
import { FlowerView } from './render/views/FlowerView.js';
import { WagonView } from './render/views/WagonView.js';
import { InputState } from './controls/InputState.js';
import { WagonKinematics } from './systems/WagonKinematics.js';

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
        this.terrain = new Terrain({
            size: 200,
            heightScale: 7,
            heightmapPath: 'textures/terrainMap.jpg',
        });
        this.terrainView = new TerrainView(this, 200, 50);
        this.wagon = new WagonView(this);
        this.flower = new FlowerView(this, 6);

        this.displayAxis = true;

        this.setUpdatePeriod(16);

        this.input = new InputState();
        this.kinematics = new WagonKinematics();
        this._lastTime = null;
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

        const k = this.kinematics;
        if (this.input.isDown('KeyW'))      k.accelerate(dt);
        else if (this.input.isDown('KeyS')) k.brake(dt);
        else                                k.decay(dt);
        if (this.input.isDown('KeyA'))      k.steer(dt, -1);
        else if (this.input.isDown('KeyD')) k.steer(dt, 1);
        k.integrate(dt);

        this.wagon.position.x = k.position.x;
        this.wagon.position.y = this.terrain.heightAt(k.position.x, k.position.z) + 1;
        this.wagon.position.z = k.position.z;
        this.wagon.headingRad = k.headingRad;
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

        this.terrainView.render(this.terrain, this);

        // Wagon
        this.pushMatrix();
        this.wagon.applyPose(this);
        this.wagon.display(this);
        this.popMatrix();

        // Flower
        this.pushMatrix();
        this.translate(0, this.terrain.heightAt(0, 0), 0);
        this.flower.display();
        this.popMatrix();
    }
}
