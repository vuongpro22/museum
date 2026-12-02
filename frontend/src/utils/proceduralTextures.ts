import * as THREE from "three";

/**
 * Creates a subtle tileable plaster/matte-paint bump & roughness texture pair
 * using an offscreen HTML5 canvas so walls and ceilings catch spotlight falloff naturally.
 */
export function createPlasterTextures(repeatX = 6, repeatY = 2): {
  bumpMap: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
} {
  const size = 256;
  const bumpCanvas = document.createElement("canvas");
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bCtx = bumpCanvas.getContext("2d");

  const roughCanvas = document.createElement("canvas");
  roughCanvas.width = size;
  roughCanvas.height = size;
  const rCtx = roughCanvas.getContext("2d");

  if (bCtx && rCtx) {
    const bImg = bCtx.createImageData(size, size);
    const rImg = rCtx.createImageData(size, size);

    // Deterministic pseudo-random grain for consistent plaster feel
    let seed = 1337;
    const nextRand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };

    for (let i = 0; i < size * size; i++) {
      const idx = i * 4;
      const fine = nextRand();
      const bumpVal = Math.floor(118 + fine * 22);
      const roughVal = Math.floor(195 + fine * 45);

      bImg.data[idx] = bumpVal;
      bImg.data[idx + 1] = bumpVal;
      bImg.data[idx + 2] = bumpVal;
      bImg.data[idx + 3] = 255;

      rImg.data[idx] = roughVal;
      rImg.data[idx + 1] = roughVal;
      rImg.data[idx + 2] = roughVal;
      rImg.data[idx + 3] = 255;
    }

    bCtx.putImageData(bImg, 0, 0);
    rCtx.putImageData(rImg, 0, 0);

    // Subtle soft brush/trowel strokes for subtle organic depth
    bCtx.globalAlpha = 0.08;
    for (let s = 0; s < 40; s++) {
      const x = nextRand() * size;
      const y = nextRand() * size;
      const rad = 12 + nextRand() * 26;
      const shade = nextRand() > 0.5 ? "#ffffff" : "#666666";
      bCtx.fillStyle = shade;
      bCtx.beginPath();
      bCtx.arc(x, y, rad, 0, Math.PI * 2);
      bCtx.fill();
    }
  }

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(repeatX, repeatY);

  const roughnessMap = new THREE.CanvasTexture(roughCanvas);
  roughnessMap.wrapS = THREE.RepeatWrapping;
  roughnessMap.wrapT = THREE.RepeatWrapping;
  roughnessMap.repeat.set(repeatX, repeatY);

  return { bumpMap, roughnessMap };
}
