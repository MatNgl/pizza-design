// Convertit un modèle (webp + meshopt) en modèle KTX2 + meshopt : les textures restent compressées en mémoire graphique.
// node scripts/ktx.mjs <entrée.glb> <sortie.glb> <côté couleur> <côté relief>
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS, EXTMeshoptCompression, KHRTextureBasisu, EXTTextureWebP } from '@gltf-transform/extensions';
import { MeshoptDecoder, MeshoptEncoder } from 'meshoptimizer';
import { encodeToKTX2 } from 'ktx2-encoder';
import sharp from 'sharp';
import fs from 'node:fs';
const [, , src, dst, colour = '1024', data = '512'] = process.argv;
await MeshoptDecoder.ready; await MeshoptEncoder.ready;
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.decoder': MeshoptDecoder, 'meshopt.encoder': MeshoptEncoder });
const doc = await io.read(src);
const mats = doc.getRoot().listMaterials();
const log = [];
for (const t of doc.getRoot().listTextures()) {
  const isColour = mats.some((m) => m.getBaseColorTexture() === t), isNormal = mats.some((m) => m.getNormalTexture() === t);
  const [w] = t.getSize(); const side = Math.min(w, +(isColour ? colour : data));
  const decode = async (buf) => {
    const { data: d, info } = await sharp(buf).resize(side, side, { kernel: 'lanczos3' }).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
    if (isNormal) for (let i = 0; i < d.length; i += 4) { // renormalise après réduction
      let x = d[i] / 127.5 - 1, y = d[i + 1] / 127.5 - 1, z = d[i + 2] / 127.5 - 1; const l = Math.hypot(x, y, z) || 1;
      d[i] = (x / l + 1) * 127.5; d[i + 1] = (y / l + 1) * 127.5; d[i + 2] = (z / l + 1) * 127.5;
    }
    return { data: new Uint8Array(d), width: info.width, height: info.height };
  };
  const big = isColour && side >= 2048;
  const uastc = isNormal || process.env.UASTC === '1' && big;
  const out = await encodeToKTX2(t.getImage(), {
    imageDecoder: decode, generateMipmap: true, isKTX2File: true, isPerceptual: isColour, isSetKTX2SRGBTransferFunc: isColour, isNormalMap: isNormal,
    ...(uastc ? { isUASTC: true, uastcLDRQualityLevel: 2, enableRDO: true, rdoQualityLevel: isNormal ? 1.5 : 1.2, needSupercompression: true }
      : { isUASTC: false, qualityLevel: isColour ? 245 : 200, compressionLevel: 2 }),
  });
  t.setImage(out).setMimeType('image/ktx2').setURI('');
  log.push(`${isColour ? 'couleur' : isNormal ? 'relief' : 'orm'} ${side} ${(out.length / 1024) | 0}Ko`);
}
doc.getRoot().listExtensionsUsed().filter((e) => e instanceof EXTTextureWebP).forEach((e) => e.dispose());
doc.createExtension(KHRTextureBasisu).setRequired(true);
doc.createExtension(EXTMeshoptCompression).setRequired(true);
const bin = await io.writeBinary(doc); fs.writeFileSync(dst, bin);
console.log(dst.split('/').pop(), (bin.length / 1024) | 0, 'Ko |', log.join(' | '));
