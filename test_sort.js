const students = [
  {apellidos: 'SANCHEZ GOMEZ', nombres: 'STIVEN GILMER'},
  {apellidos: 'Tentaya Llamoca', nombres: 'Ximena Alexandra'},
  {apellidos: 'Terrel Tineo', nombres: 'Stefano'},
  {apellidos: 'Vilca Suca', nombres: 'Brisaida'},
  {apellidos: ' Tello Huarhuachi', nombres: 'Yker Mckey'},
  {apellidos: ' Condori Huaraccone', nombres: 'Axel Ziani'},
  {apellidos: ' Villacorta Guzman', nombres: 'Danny Mathias'}
];
const sortStudents = (studentList) => {
  return [...studentList].sort((a, b) => {
    const nameA = `${a.apellidos || ''} ${a.nombres || ''}`.trim().toLowerCase();
    const nameB = `${b.apellidos || ''} ${b.nombres || ''}`.trim().toLowerCase();
    return nameA.localeCompare(nameB);
  });
};
console.log(sortStudents(students).map(s => s.apellidos));
