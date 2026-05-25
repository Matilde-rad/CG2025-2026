import { CGFshader } from '../../../lib/CGF.js';
import { MyPrism } from '../primitives/MyPrism.js';
import { MyCube } from '../primitives/MyCube.js';

export class ArrowView {
    constructor(scene, config) {
        this.cfg    = config;
        this.head   = new MyPrism(scene);
        this.body   = new MyCube(scene);
        this.shader = new CGFshader(scene.gl, config.shaderVert, config.shaderFrag);
        this.shader.setUniformsValues({ uArrowColor: config.color });
        this._timeUniforms = { uTime: 0 };
    }

    render(wagonPos, targetPos, scene, t) {
        const cfg = this.cfg;
        const seconds = t / 1000.0;
        const bob = Math.sin(seconds * cfg.bobFreq) * cfg.bobAmp;

        const dx = targetPos.x - wagonPos.x;
        const dz = targetPos.z - wagonPos.z;
        const yaw = (dx * dx + dz * dz < 1e-6) ? 0 : Math.atan2(dx, dz);

        scene.pushMatrix();
        scene.translate(wagonPos.x, wagonPos.y + cfg.hover + bob, wagonPos.z);
        scene.rotate(yaw, 0, 1, 0);
        scene.scale(cfg.scale, cfg.scale, cfg.scale);
        scene.translate(0, 0, cfg.forwardOffset);

        scene.setActiveShader(this.shader);
        this._timeUniforms.uTime = seconds;
        this.shader.setUniformsValues(this._timeUniforms);

        scene.pushMatrix();
        scene.translate(0, -cfg.thickness / 2, 0);
        scene.scale(cfg.headWidth, cfg.thickness, cfg.headLength);
        this.head.display();
        scene.popMatrix();

        scene.pushMatrix();
        scene.translate(0, -cfg.thickness / 2, -cfg.bodyLength / 2);
        scene.scale(cfg.bodyWidth, cfg.thickness, cfg.bodyLength);
        this.body.display();
        scene.popMatrix();

        scene.setActiveShader(scene.defaultShader);
        scene.popMatrix();
    }
}
