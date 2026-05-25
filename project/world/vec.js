export function clamp(v, lo, hi) {
    return Math.max(lo, Math.min(hi, v));
}

export function dist(a, b) {
    const dx = a.x - b.x;
    const dy = (a.y || 0) - (b.y || 0);
    const dz = a.z - b.z;
    return Math.sqrt(dx * dx + dy * dy + dz * dz);
}

export function distXZ(a, b) {
    const dx = a.x - b.x;
    const dz = a.z - b.z;
    return Math.sqrt(dx * dx + dz * dz);
}

export function lerp(a, b, t) {
    return a + (b - a) * t;
}
