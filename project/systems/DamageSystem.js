export class DamageSystem {
    constructor(config) {
        this.cfg = config.damage;
    }

    tick(world, dt, input, events) {
        const rs = world.runState;
        const hits = new Set();
        for (const e of events) {
            if (e.type === 'wagon_rock_overlap') hits.add(e.rockIndex);
        }

        for (const idx of hits) {
            if (rs.activeRockHits.has(idx)) continue;
            const range  = this.cfg.hpMax - this.cfg.hpMin;
            const damage = this.cfg.hpMin + Math.floor(Math.random() * (range + 1));
            rs.hp = Math.max(0, rs.hp - damage);
            events.push({ type: 'wagon_hit_rock', damage });
            if (rs.hp === 0 && rs.phase !== 'gameover') {
                rs.phase = 'gameover';
                events.push({ type: 'gameover' });
            }
        }

        rs.activeRockHits = hits;
    }
}
