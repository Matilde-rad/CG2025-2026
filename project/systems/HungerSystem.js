export class HungerSystem {
    constructor(config) {
        this.cfg = config.hunger;
    }

    tick(world, dt, input, events) {
        const rs = world.runState;
        const carrying = world.wagon.carriedBales.length;

        const rate = this.cfg.baseHpPerSec + carrying * this.cfg.burdenHpPerSec;
        rs.hp = Math.max(0, rs.hp - rate * dt);

        if (rs.hp === 0 && rs.phase !== 'gameover') {
            rs.phase = 'gameover';
            events.push({ type: 'gameover' });
        }
    }
}
