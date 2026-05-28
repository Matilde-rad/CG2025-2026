import { findFreePosition } from '../game/spawnSampler.js';

export class BaleSpawner {
    constructor(config) {
        this.cfg         = config.bales;
        this.terrainCfg  = config.terrain;
        this.wagonRadius = config.collision.wagonRadius;
    }

    tick(world, dt, input, events) {
        const spread = this.terrainCfg.size * 0.7;

        for (const bale of world.bales) {
            if (bale.respawnIn == null) continue;
            bale.respawnIn -= dt;
            if (bale.respawnIn > 0) continue;

            const obstacles = [
                { position: world.barn.position,  radius: world.barn.deliveryZoneRadius },
                { position: world.wagon.position, radius: this.wagonRadius },
                ...world.rocks,
            ];
            for (const b of world.bales) {
                if (b === bale || !b.visible) continue;
                obstacles.push({ position: b.position, radius: this.cfg.radius });
            }
            const pos = findFreePosition({
                spread,
                pathField: world.pathField,
                obstacles,
                radius: this.cfg.radius,
            });
            if (!pos) {
                bale.respawnIn = this.cfg.respawnRetryDelay;
                continue;
            }
            bale.position  = { x: pos.x, y: 0, z: pos.z };
            bale.visible   = true;
            bale.respawnIn = null;
            events.push({ type: 'bale_spawned', baleId: bale.id });
        }
    }
}
