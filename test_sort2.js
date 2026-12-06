const students = [
  {apellidos: 'SANCHEZ GOMEZ', nombres: 'STIVEN GILMER'},
  {apellidos: 'Tentaya Llamoca', nombres: 'Ximena Alexandra'},
  {apellidos: 'Terrel Tineo', nombres: 'Stefano'},
  {apellidos: 'Vilca Suca', nombres: 'Brisaida'},
  {apellidos: 'Tello Huarhuachi', nombres: 'Yker Mckey'},
  {apellidos: 'Condori Huaraccone', nombres: 'Axel Ziani'},
  {apellidos: 'Villacorta Guzman', nombres: 'Danny Mathias'}
];
const nameA = `Condori Huaraccone Axel Ziani`.trim().toLowerCase();
const nameB = `Vilca Suca Brisaida`.trim().toLowerCase();
console.log(nameA.localeCompare(nameB));
