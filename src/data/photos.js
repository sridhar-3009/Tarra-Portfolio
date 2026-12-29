// ─── Camera Roll ──────────────────────────────────────────────────────────────
// Every image in src/assets/photos/ is picked up automatically. Add a caption
// here (keyed by file name) if you want one shown in the closer look.

const captions = {
  // '2026-11-21-arthurs-seat.jpg': 'Arthur’s Seat at sunrise',
  '01-selfie.jpg': 'Very serious selfie',
  '02-crowd-in-santa-hats.jpg': 'A sea of Santa hats',
  '03-gta-vi-billboard.jpg': 'Still waiting for GTA VI',
  '04-sunset-through-the-trees.jpg': 'Pink sky through the trees',
  '05-autumn-over-the-railway.jpg': 'Autumn over the railway',
  '06-on-the-hill-at-night.jpg': 'Up the hill at night',
  '07-city-lights-from-the-hill.jpg': 'Edinburgh lights from Calton Hill',
  '08-avenue-of-bare-trees.jpg': 'An avenue of bare winter trees',
  '09-railway-below-the-castle.jpg': 'The railway below Edinburgh Castle',
  '10-blue-flats-under-the-crags.jpg': 'Blue flats under Salisbury Crags',
  '11-dancing-on-the-moor.jpg': 'Dancing on Culloden Moor',
  '12-thatched-cottage.jpg': 'Leanach Cottage, Culloden',
  '13-nessie-at-loch-ness.jpg': 'Finally found Nessie, Loch Ness',
  '14-house-above-the-loch.jpg': 'A house above Loch Ness',
  '15-highland-cow.jpg': 'Highland cow at the foot of the Pentlands',
  '16-horse-on-the-hill.jpg': 'A horse on the Pentland Hills',
}

const files = import.meta.glob('../assets/photos/*.{jpg,jpeg,png,webp,JPG,JPEG,PNG,WEBP}', {
  eager: true,
  import: 'default',
})

export const photos = Object.entries(files)
  .map(([path, src]) => {
    const name = path.split('/').pop()
    return { name, src, caption: captions[name] || '' }
  })
  .sort((a, b) => b.name.localeCompare(a.name))
