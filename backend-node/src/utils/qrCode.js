import QRCode from 'qrcode';

export async function generateQrCodePng(text) {
  return QRCode.toBuffer(String(text), {
    type: 'png',
    width: 200,
    margin: 1,
  });
}
