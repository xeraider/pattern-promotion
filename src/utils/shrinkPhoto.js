// Runs in the browser only.
// A Server Action accepts 1 MB, including the rest of the form.
const MAX_BYTES = 900 * 1000;

// Tried in order until the photo is small enough. `side` is the longest side in pixels.
const ATTEMPTS = [
  { side: 1600, quality: 0.85 },
  { side: 1600, quality: 0.7 },
  { side: 1200, quality: 0.7 },
  { side: 900, quality: 0.6 },
];

function toJpeg(image, { side, quality }) {
  const scale = Math.min(1, side / Math.max(image.width, image.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(image.width * scale);
  canvas.height = Math.round(image.height * scale);

  const context = canvas.getContext("2d");
  // JPEG has no transparency, so see-through areas would turn black.
  context.fillStyle = "white";
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.drawImage(image, 0, 0, canvas.width, canvas.height);
  return new Promise((resolve) => canvas.toBlob(resolve, "image/jpeg", quality));
}

// Makes a JPEG small enough to upload. Drawing it again also removes hidden data, such as
// where the photo was taken. Throws if the browser can't open the file.
export async function shrinkPhoto(file) {
  const image = await createImageBitmap(file);
  for (const attempt of ATTEMPTS) {
    const photo = await toJpeg(image, attempt);
    if (photo && photo.size <= MAX_BYTES) return photo;
  }
  throw new Error("The photo is too large.");
}
