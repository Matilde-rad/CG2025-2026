export function loadHeightmap(path, onReady) {
    const img = new Image();
    img.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = img.width;
        canvas.height = img.height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0);
        const imageData = ctx.getImageData(0, 0, img.width, img.height);
        onReady({
            width: img.width,
            height: img.height,
            data: imageData.data,
        });
    };
    img.src = path;
}
