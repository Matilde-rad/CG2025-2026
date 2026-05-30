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
            this._pushOut(wagon.position, rock.position, wR + rock.radius);
        }

        this._pushOut(wagon.position, world.barn.position, wR + world.barn.radius);

        for (const bale of world.bales) {
            if (!bale.visible) continue;
            if (distXZ(wagon.position, bale.position) < wR + this.baleRadius) {
                events.push({ type: 'wagon_bale_overlap', baleId: bale.id });
            }
        }

        world.runState.inDeliveryZone =
            distXZ(wagon.position, world.barn.position) < wR + world.barn.deliveryZoneRadius;
    }

    // If the wagon is inside an obstacle, push it back out so the two
    // circles just touch.
    _pushOut(a, b, minDist) {
        const dx = a.x - b.x;
        const dz = a.z - b.z;
        const d  = Math.hypot(dx, dz);
        if (d >= minDist || d === 0) return;
        const push = (minDist - d) / d;
        a.x += dx * push;
        a.z += dz * push;
    }
}
