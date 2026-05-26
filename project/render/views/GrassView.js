import { CGFshader } from '../../../lib/CGF.js';
import { MyGrassBlade } from '../primitives/MyGrassBlade.js';

export class GrassView {
    constructor(scene, config) {
        this._cfg   = config;
        this.blade  = new MyGrassBlade(scene);
        this.shader = new CGFshader(scene.gl, config.shaderVert, config.shaderFrag);

        this._u = {
            uTime:         0,
            uWindStrength: config.windStrength,
            uWindSpeed:    config.windSpeed,
            uBladeX:       0,
            uBladeZ:       0,
        };

        this.greenBlades = [];
        this.dryBlades   = [];
        this._ready      = false;
    }

    buildBlades(terrain) {
        const cfg = this._cfg;
        this.greenBlades = this._generatePatch(
            cfg.patchCount,    cfg.bladesPerPatch,
            cfg.patchRadius,   terrain,
            cfg.bladeHeightMin, cfg.bladeHeightMax
        );
        this.dryBlades = this._generatePatch(
            cfg.dryPatchCount,  cfg.dryBladesPerPatch,
            cfg.dryPatchRadius, terrain,
            cfg.dryBladeHeightMin, cfg.dryBladeHeightMax
        );
        this._ready = true;
        console.log('[GrassView] buildBlades done —',
            this.greenBlades.length, 'green +', this.dryBlades.length, 'dry blades');
    }

    _generatePatch(patchCount, bladesPerPatch, patchRadius, terrain, hMin, hMax) {
        const blades = [];
        const spread = terrain.size * 0.68;
        for (let p = 0; p < patchCount; p++) {
            const cx = (Math.random() - 0.5) * spread;
            const cz = (Math.random() - 0.5) * spread;
            for (let b = 0; b < bladesPerPatch; b++) {
                const a = Math.random() * Math.PI * 2;
                const d = patchRadius * Math.sqrt(Math.random());
                const x = cx + Math.cos(a) * d;
                const z = cz + Math.sin(a) * d;
                blades.push({
                    x, y: terrain.heightAt(x, z), z,
                    scaleY: hMin + Math.random() * (hMax - hMin),
                });
            }
        }
        return blades;
    }

    render(scene, t) {
        if (!this._ready) return;

        this._u.uTime = (t / 1000.0) % 628.318;

        scene.setActiveShader(this.shader);
        for (const b of this.greenBlades) this._drawBlade(scene, b);
        for (const b of this.dryBlades)   this._drawBlade(scene, b);
        scene.setActiveShader(scene.defaultShader);
    }

    _drawBlade(scene, b) {
        this._u.uBladeX = b.x;
        this._u.uBladeZ = b.z;
        this.shader.setUniformsValues(this._u);

        scene.pushMatrix();
        scene.translate(b.x, b.y, b.z);
        scene.scale(1, b.scaleY, 1);
        this.blade.display();
        scene.popMatrix();
    }
}
