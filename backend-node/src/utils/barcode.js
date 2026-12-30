import bwipjs from 'bwip-js';

export async function generateBarcodePng(text) {
  return bwipjs.toBuffer({
    bcid: 'code128',
    text: String(text),
    scale: 2,
    height: 12,
    includetext: true,
    textxalign: 'center',
  });
}
