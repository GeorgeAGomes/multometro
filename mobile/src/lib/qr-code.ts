import qrcode from 'qrcode-generator';

export function encodeQrCode(value: string) {
  const qr = qrcode(0, 'M');
  qr.addData(value);
  qr.make();

  const quietZone = 4;
  const modules = qr.getModuleCount();
  const size = modules + quietZone * 2;
  const segments: string[] = [];
  for (let row = 0; row < modules; row++) {
    for (let column = 0; column < modules; column++) {
      if (qr.isDark(row, column)) {
        segments.push(`M${column + quietZone} ${row + quietZone}h1v1h-1z`);
      }
    }
  }

  return { size, path: segments.join('') };
}
