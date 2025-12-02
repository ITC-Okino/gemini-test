import QRCode from "qrcode";

/**
 * 画像QRコード生成する
 */
async function generateQrCode(text: string, size = 500): Promise<string> {
  try {
    return await QRCode.toDataURL(text, {
      width: size,
      margin: 0,
      color: {
        dark: "#000000",
        light: "#ffffff",
      },
    });
  } catch (err) {
    console.error(err);
    throw new Error("QRコードの生成に失敗しました");
  }
}

export { generateQrCode };
