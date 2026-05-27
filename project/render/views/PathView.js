import { CGFappearance } from '../../../lib/CGF.js';
import { MyPathStrip } from '../primitives/MyPathStrip.js';

export class PathView {
    constructor(scene, config) {
        this.scene = scene;
        this.cfg = config;
        this.meshes = [];

        this.material = new CGFappearance(scene);
        this.material.setAmbient(0.5, 0.5, 0.5, 1);
        this.material.setDiffuse(0.8, 0.8, 0.8, 1);
        this.material.setSpecular(0.1, 0.1, 0.1, 1);
        this.material.setShininess(10);
        this.material.loadTexture(config.diffuseTexture);
        this.material.setTextureWrap('REPEAT', 'REPEAT');
    }

    buildMeshes(paths, terrain) {
        const cfg = this.cfg;
        const sampleY = (x, z) => terrain.heightAt(x, z) + cfg.lift;
        // Tabs past each endpoint hide the V-gap where paths meet at a node.
        const ext = cfg.width / 2;
        this.meshes = paths.map(wps => {
            if (wps.length < 2) return new MyPathStrip(this.scene, wps, cfg.width, cfg.textureDensity, sampleY);
            const stretched = [...wps];
            const f0 = stretched[0], f1 = stretched[1];
            const fl = Math.hypot(f0.x - f1.x, f0.z - f1.z) || 1;
            stretched.unshift({ x: f0.x + (f0.x - f1.x) / fl * ext, z: f0.z + (f0.z - f1.z) / fl * ext });
            const l1 = stretched[stretched.length - 1], l0 = stretched[stretched.length - 2];
            const ll = Math.hypot(l1.x - l0.x, l1.z - l0.z) || 1;
            stretched.push({ x: l1.x + (l1.x - l0.x) / ll * ext, z: l1.z + (l1.z - l0.z) / ll * ext });
            return new MyPathStrip(this.scene, stretched, cfg.width, cfg.textureDensity, sampleY);
        });
    }

    render() {
        if (this.meshes.length === 0) return;
        this.material.apply();
        for (const m of this.meshes) m.display();
    }
}
