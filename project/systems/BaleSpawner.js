export class BaleSpawner {
    constructor(config) {
        this.cfg         = config.bales;
        this.terrainCfg  = config.terrain;
    }

    tick(world, dt, input, events) {
        const spread = this.terrainCfg.size * 0.7;

        for (const bale of world.bales) {
            if (bale.respawnIn == null) continue;
            bale.respawnIn -= dt;
            if (bale.respawnIn > 0) continue;

            const { x, z } = this._randomPos(spread);
            bale.position  = { x, y: 0, z };
            bale.visible   = true;
            bale.respawnIn = null;
            events.push({ type: 'bale_spawned', baleId: bale.id });
        }
    }

    _randomPos(spread) {
        let x, z;
        do {
            x = (Math.random() - 0.5) * spread;
            z = (Math.random() - 0.5) * spread;
        } while (Math.hypot(x, z) < this.cfg.minDistFromOrigin);
        return { x, z };
    }
}
