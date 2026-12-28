// Match existing panels by district and local metres. Keep this artwork out of
// the random rotation and leave a replacement panel alone if the map changes.
export function sitePicture(miyapur: boolean, kind: string, x: number, z: number, usual: string) {
  if (miyapur) {
    // Miyapur Bus Stop, NH 65. Replace a wide picture on a portrait panel.
    if (kind === 'bus_shelter' && (usual === 'ad5' || usual === 'ad7') &&
        Math.abs(x + 433.83) < 0.25 && Math.abs(z + 73.59) < 0.25) return 'nervTall'
  } else if (kind === 'hoarding_uni' && usual === 'ad9') {
    // Only vacant boards on Mindspace Road and Khajaguda–Nanakramguda Road.
    if (Math.abs(x + 1167.24) < 0.25 && Math.abs(z + 438.61) < 0.25) return 'nervWide'
    if (Math.abs(x + 526.59) < 0.25 && Math.abs(z - 2030.27) < 0.25) return 'nervWide'
  }
  return usual
}
