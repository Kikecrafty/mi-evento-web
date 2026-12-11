/*
  DATOS EDITABLES DE LA INVITACIÓN
  Guarda este archivo después de cambiar cualquier dato. Los textos entre comillas
  deben conservar sus comillas. Las fotografías están en la carpeta assets.
  La hora ISO incluye -06:00 para contar hasta la hora local de Naucalpan.
*/
const INVITACION = {
  nombres: 'Ollin Yaretzi',
  apellidos: 'Monsiváis Chávez',
  mensaje: 'Hay momentos en la vida que merecen ser celebrados de manera especial. Con mucha ilusión, te invito a formar parte de esta etapa de mi vida y a celebrar mis XV años.',
  fechaCompleta: 'Sábado 16 de enero de 2027',
  fechaCorta: '16 · ENERO · 2027',
  fechaISO: '2027-01-16T16:00:00-06:00',
  hora: '4:00 p. m.',
  lugar: 'Salón Esmeralda',
  direccion: 'La Baja #3, San Antonio Zomeyucan, Naucalpan de Juárez.',
  mapa: 'https://maps.app.goo.gl/hxZ2ajzoNYHvtVRNA?g_st=iw',
  whatsapp: '525577132173',
  mensajeWhatsApp: '¡Hola! Me gustaría confirmar mi asistencia a los XV años de Ollin Yaretzi.',
  despedida: 'Gracias por acompañarme en un momento tan especial de mi vida.',
  fotos: [
    { src: 'assets/foto-01.jpg', alt: 'Ollin frente a un mural de personajes de anime.' },
    { src: 'assets/foto-02.jpg', alt: 'Ollin en un columpio rodeado de árboles.' },
    { src: 'assets/foto-03.jpg', alt: 'Ollin acompañada en una fotografía.' }
  ],
  /* Opcional: agrega la ruta de un archivo de audio, por ejemplo 'assets/cancion.mp3'. */
  musica: 'assets/arrullo-de-estrellas.mp3',
  /* Opcional: agrega detalles como { titulo: 'Vestimenta', texto: '...' }. */
  detallesAdicionales: []
};
