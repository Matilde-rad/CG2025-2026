import { distXZ } from '../world/vec.js';

// Rejection sampler. Picks a random XZ in [-spread/2, spread/2]^2, skips
// hits on the path or any obstacle (sum-of-radii check), and gives up
// after maxAttempts so the caller can drop the entity instead of forcing it.
export function findFreePosition({
    spread,
    pathField = null,
    obstacles = [],
    radius = 0,
    pathPadding = 0,
    maxAttempts = 60,
}) {
    for (let i = 0; i < maxAttempts; i++) {
        const p = { x: (Math.random() - 0.5) * spread, z: (Math.random() - 0.5) * spread };

        if (pathField && pathField.containsPoint(p.x, p.z, pathPadding)) continue;

        let collides = false;
        for (const o of obstacles) {
            if (distXZ(o.position, p) < o.radius + radius) { collides = true; break; }
        }
        if (!collides) return p;
    }
    return null;
}
