import { distXZ } from '../world/vec.js';

export class CollisionSystem {
    constructor(config) {
        this.wagonRadius = config.collision.wagonRadius;
        this.baleRadius  = config.bales.radius;
    }

    tick(world, dt, input, events) {
        const wagon = world.wagon;
        const wR    = this.wagonRadius;

        for (let i = 0; i < world.rocks.length; i++) {
            const rock = world.rocks[i];
            if (distXZ(wagon.position, rock.position) < wR + rock.radius) {
                events.push({ type: 'wagon_rock_overlap', rockIndex: i });
            }
        }

        for (const bale of world.bales) {
            if (!bale.visible) continue;
            if (distXZ(wagon.position, bale.position) < wR + this.baleRadius) {
                events.push({ type: 'wagon_bale_overlap', baleId: bale.id });
            }
        }

        if (distXZ(wagon.position, world.barn.position) < wR + world.barn.deliveryZoneRadius) {
            events.push({ type: 'wagon_in_delivery_zone' });
        }
    }
}
