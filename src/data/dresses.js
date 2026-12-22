// Dresses for scripts/seedStock.mjs to add to the database.
// Photos live in public/images/products/<slug>/. The first photo is the main one.
// Leave a detail as null until it's known. The site hides empty ones.
// Measurements are in inches, such as M: { chest: 36, waist: 29, length: 58 }.
export const dresses = [
  {
    slug: "off-shoulder-lace-applique-ball-gown-raspberry",
    name: "Off Shoulder Lace Applique Ball Gown - Raspberry",
    colour: "Raspberry red",
    material: "Tulle",
    fit: null,
    stretch: null,
    measurements: {},
    photos: ["1.jpg", "2.jpg", "3.jpg"],
  },
  {
    slug: "blush-pink-sequin-off-shoulder-gown",
    name: "Blush Pink Sequin Off Shoulder Gown",
    colour: "Blush pink",
    material: "Tulle",
    fit: null,
    stretch: null,
    measurements: {},
    photos: ["1.jpg", "2.jpg"],
  },
  {
    slug: "sleeveless-beaded-ball-gown-with-sheer-v-inset-magenta",
    name: "Sleeveless Beaded Ball Gown With Sheer V Inset - Magenta",
    colour: "Magenta",
    material: "Tulle",
    fit: null,
    stretch: null,
    measurements: {},
    photos: ["1.jpg", "2.jpg"],
  },
  {
    slug: "champagne-off-shoulder-lace-applique-gown",
    name: "Champagne Off Shoulder Lace Applique Gown",
    colour: "Champagne",
    material: "Tulle",
    fit: null,
    stretch: null,
    measurements: {},
    photos: ["1.jpg", "2.jpg"],
  },
  {
    slug: "red-sleeveless-embroidered-tulle-ball-gown",
    name: "Red Sleeveless Embroidered Tulle Ball Gown",
    colour: "Red",
    material: "Tulle",
    fit: null,
    stretch: null,
    measurements: {},
    photos: ["1.jpg", "2.jpg", "3.jpg", "4.jpg"],
  },
];

export function dressImageUrl(slug, file) {
  return `/images/products/${slug}/${encodeURIComponent(file)}`;
}
