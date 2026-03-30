import QRCode from "qrcode";

export async function generateQrBase64(batchNumber) {
  return QRCode.toDataURL(batchNumber, {
    errorCorrectionLevel: "M",
    margin: 1,
    width: 280
  });
}
