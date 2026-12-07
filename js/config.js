/* =====================================================================
   Configuración del juego. Es el único archivo que hay que editar para
   conectar la hoja de Google y ajustar reglas.
   ===================================================================== */
const CONFIG = {
  // URL de la aplicación web de Google Apps Script (ver README.md, paso 2).
  // Vacío = modo local: cada equipo guarda su propio progreso y no hay ranking compartido.
  API_URL: 'https://script.google.com/macros/s/AKfycbyYlBFluoWTc-rysthDyh-wP5B5v6fCwmTSU7Iz4OXrel7pSbA0uDvkMKaVeXfk-zbJow/exec',

  // Clave para abrir el panel de la escuela (métricas de todos los colaboradores).
  // Cámbienla antes de publicar. Solo oculta el panel: no protege datos sensibles.
  ADMIN_PIN: 'escuela-d678c0',

  PREGUNTAS_POR_RONDA: 5,
  SEGUNDOS_POR_PREGUNTA: 30,

  RETO_PREGUNTAS: 12,
  RETO_SEGUNDOS: 20,
  RETO_MESONES_REQUERIDOS: 5,   // mesones con al menos 1 tubo para abrir el reto del Dr. C

  SEDES: ['Sede Centro', 'Sede Tesoro'],
  AREAS: ['Toma de muestras', 'Hematología', 'Microbiología', 'Química clínica', 'Inmunología',
          'Banco de sangre', 'Biología molecular', 'Calidad', 'Investigación', 'Atención al usuario',
          'Administrativa', 'Sistemas', 'Dirección', 'Otra']
};
