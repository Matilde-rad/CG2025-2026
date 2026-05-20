import { distXZ } from '../world/vec.js';

export class TargetingSystem {
    constructor(config) {}

    tick(world, dt, input, events) {
        const wagon   = world.wagon;
        const carried = wagon.carriedBales;

        let bestId   = null;
        let bestDist = Infinity;
        for (const bale of world.bales) {
            if (!bale.visible) continue;
            if (carried.indexOf(bale.id) !== -1) continue;
            const d = distXZ(wagon.position, bale.position);
            if (d < bestDist) {
                bestDist = d;
                bestId   = bale.id;
            }
        }
        world.runState.arrowTargetBaleId = bestId;
    }
}
