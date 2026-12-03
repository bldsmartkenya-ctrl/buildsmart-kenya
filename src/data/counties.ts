const COASTAL_COUNTIES = new Set(['Mombasa', 'Kilifi', 'Kwale', 'Lamu', 'Tana River', 'Taita-Taveta']);
const CENTRAL_COUNTIES = new Set([
  'Kiambu',
  "Murang'a",
  'Nyeri',
  'Kirinyaga',
  'Nyandarua',
  'Laikipia',
  'Embu',
  'Meru',
  'Tharaka-Nithi',
]);
const NORTHERN_COUNTIES = new Set([
  'Garissa',
  'Isiolo',
  'Mandera',
  'Marsabit',
  'Samburu',
  'Turkana',
  'Wajir',
  'West Pokot',
]);

export const ALL_47_COUNTIES = [
  'Baringo',
  'Bomet',
  'Bungoma',
  'Busia',
  'Elgeyo-Marakwet',
  'Embu',
  'Garissa',
  'Homa Bay',
  'Isiolo',
  'Kajiado',
  'Kakamega',
  'Kericho',
  'Kiambu',
  'Kilifi',
  'Kirinyaga',
  'Kisii',
  'Kisumu',
  'Kitui',
  'Kwale',
  'Laikipia',
  'Lamu',
  'Machakos',
  'Makueni',
  'Mandera',
  'Marsabit',
  'Meru',
  'Migori',
  'Mombasa',
  "Murang'a",
  'Nairobi',
  'Nakuru',
  'Nandi',
  'Narok',
  'Nyamira',
  'Nyandarua',
  'Nyeri',
  'Samburu',
  'Siaya',
  'Taita-Taveta',
  'Tana River',
  'Tharaka-Nithi',
  'Trans Nzoia',
  'Turkana',
  'Uasin Gishu',
  'Vihiga',
  'Wajir',
  'West Pokot',
] as const;

export type KenyaCounty = (typeof ALL_47_COUNTIES)[number];

export interface KenyaRegion {
  id: string;
  name: KenyaCounty;
  factor: number;
}

export const KENYA_REGIONS: KenyaRegion[] = ALL_47_COUNTIES.map((county) => {
  let factor = 1.0;
  if (county === 'Nairobi' || county === 'Kiambu' || county === 'Kajiado' || county === 'Machakos') {
    factor = 1.0;
  } else if (COASTAL_COUNTIES.has(county)) {
    factor = 1.04;
  } else if (NORTHERN_COUNTIES.has(county)) {
    factor = 1.06;
  } else if (CENTRAL_COUNTIES.has(county)) {
    factor = 0.98;
  } else {
    factor = 1.01;
  }
  return {
    id: county.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
    name: county,
    factor,
  };
});
