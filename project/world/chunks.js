export function chunkOf(position, chunkSize) {
    return {
        cx: Math.floor(position.x / chunkSize),
        cz: Math.floor(position.z / chunkSize),
    };
}

export function chunkChebyshev(a, b) {
    return Math.max(Math.abs(a.cx - b.cx), Math.abs(a.cz - b.cz));
}
