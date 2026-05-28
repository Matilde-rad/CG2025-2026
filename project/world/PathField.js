import { distXZ } from './vec.js';

// Paths represented as a union of discs around each waypoint. Spawners
// use containsPoint to keep entities off the path; the renderer reads
// .edges directly for its strip meshes.
export class PathField {
    constructor(edges, discRadius) {
        this.edges = edges;
        this.discRadius = discRadius;
    }

    containsPoint(x, z, padding = 0) {
        const r = this.discRadius + padding;
        for (const wps of this.edges) {
            for (const p of wps) {
                if (distXZ(p, { x, z }) < r) return true;
            }
        }
        return false;
    }
}
