export class InventorySystem {
    constructor(config) {
        this.cfg = config.inventory;
    }

    tick(world, dt, input, events) {
        const wagon = world.wagon;

        const pressed = code => events.some(e => e.type === 'input_edge' && e.code === code);

        if (pressed(this.cfg.pickupKey)) this._tryPickup(world, wagon, events);
        if (pressed(this.cfg.dropKey))   this._dropAll(world, wagon, events);
    }

    _tryPickup(world, wagon, events) {
        if (wagon.carriedBales.length >= this.cfg.capacity) return;
        const carried = new Set(wagon.carriedBales);
        const overlap = events.find(e =>
            e.type === 'wagon_bale_overlap' && !carried.has(e.baleId));
        if (!overlap) return;

        const bale = world.bales.find(b => b.id === overlap.baleId);
        if (!bale || !bale.visible) return;
        bale.visible = false;
        wagon.carriedBales.push(bale.id);
        events.push({ type: 'bale_picked', baleId: bale.id });
    }

    _dropAll(world, wagon, events) {
        const ids = wagon.carriedBales;
        if (ids.length === 0) return;

        const cosH = Math.cos(wagon.headingRad);
        const sinH = Math.sin(wagon.headingRad);
        const back  = { x: -sinH, z: -cosH };
        const right = { x:  cosH, z: -sinH };
        const off   = this.cfg.dropOffset;
        const side  = 2.0;

        for (let i = 0; i < ids.length; i++) {
            const bale = world.bales.find(b => b.id === ids[i]);
            if (!bale) continue;
            const lateral = i - (ids.length - 1) / 2;
            bale.position = {
                x: wagon.position.x + back.x * off + right.x * lateral * side,
                y: 0,
                z: wagon.position.z + back.z * off + right.z * lateral * side,
            };
            bale.visible = true;
        }

        wagon.carriedBales = [];
        events.push({ type: 'bales_dropped', count: ids.length });
    }
}
