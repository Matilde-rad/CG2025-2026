import { CGFappearance, CGFshader, CGFtexture } from '../../../lib/CGF.js';
import { MyCylinder } from '../primitives/MyCylinder.js';

export class HayBaleView {
    constructor(scene, config) {
        this.scene = scene;
        this.radius = config?.radius ?? 0.8;
        this.length = config?.length ?? 2.0;
        this.body = new MyCylinder(scene, 1, 16);

        this.material = new CGFappearance(scene);
        this.material.setAmbient(0.50, 0.42, 0.18, 1);
        this.material.setDiffuse(0.85, 0.72, 0.30, 1);
        this.material.setSpecular(0.2, 0.18, 0.10, 1);
        this.material.setShininess(8);

        this.material.loadTexture('textures/hay.jpg');
        this.material.setTextureWrap('REPEAT', 'REPEAT');

        this.shader = new CGFshader(scene.gl, 'shaders/haybale.vert', 'shaders/haybale.frag');
        this.texture = new CGFtexture(scene, 'textures/hay.jpg');
    }

    startRender(scene) {
        scene.setActiveShader(this.shader);
    }

    render(bale, scene) {
        this.texture.bind(0);
        this.shader.setUniformsValues({ uSampler: 0 });

        scene.translate(0, this.radius, 0);
        scene.rotate(Math.PI / 2, 0, 0, 1);
        scene.scale(this.radius, this.length, this.radius);
        scene.translate(0, -0.5, 0);
        this.body.display();
    }

    stopRender(scene) {
        scene.setActiveShader(scene.defaultShader);
    }
}
