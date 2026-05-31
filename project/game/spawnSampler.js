import { distXZ } from '../world/vec.js';

// Try to find an empty spot for a new entity. By default we look inside a
// square area; if boundsRadius is given, we look inside a circle (handy to
// keep things inside the visible dome). We retry until we find a free spot,
// and give up after maxAttempts so a stubborn entity doesn't loop forever.
export function findFreePosition({
    spread,
    boundsRadius = null,
    pathField = null,
    obstacles = [],
    radius = 0,
    pathPadding = 0,
    maxAttempts = 60,
}) {
    for (let attempt = 0; attempt < maxAttempts; attempt++) {
        let candidate;
        if (boundsRadius !== null) {
            // Using sqrt on the random distance keeps points spread evenly
            // across the disk instead of bunching up near the center.
            const distanceFromCenter = boundsRadius * Math.sqrt(Math.random());
            const angle = Math.random() * Math.PI * 2;
            candidate = {
                x: Math.cos(angle) * distanceFromCenter,
                z: Math.sin(angle) * distanceFromCenter,
            };
        } else {
            candidate = {
                x: (Math.random() - 0.5) * spread,
                z: (Math.random() - 0.5) * spread,
            };
        }

        // Skip spots that fall on a path.
        if (pathField && pathField.containsPoint(candidate.x, candidate.z, pathPadding)) continue;

        // Skip spots that overlap something already placed.
        let overlapsObstacle = false;
        for (const obstacle of obstacles) {
            if (distXZ(obstacle.position, candidate) < obstacle.radius + radius) {
                overlapsObstacle = true;
                break;
            }
        }
        if (!overlapsObstacle) return candidate;
    }
    return null;
}
