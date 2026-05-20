export class DeliverySystem {
    constructor(config) {
        this.cfg = config.delivery;
    }

    tick(world, dt, input, events) {
        const wagon = world.wagon;
        if (wagon.carriedBales.length === 0) return;
        if (!events.some(e => e.type === 'wagon_in_delivery_zone')) return;

        const count   = wagon.carriedBales.length;
        const hpGain  = count * this.cfg.hpPerBale;
        const rs      = world.runState;

        rs.hp = Math.min(100, rs.hp + hpGain);
        rs.balesDelivered += count;
        for (const id of wagon.carriedBales) {
            const bale = world.bales.find(b => b.id === id);
            if (bale) bale.respawnIn = this.cfg.baleRespawnDelay;
        }
        wagon.carriedBales = [];

        events.push({ type: 'bale_delivered', count, hpGained: hpGain });
    }
}
