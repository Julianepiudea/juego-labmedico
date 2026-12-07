/* =====================================================================
   Banco de contenido del juego "Turno en el laboratorio" – Labmédico
   Fuente de temas: Cronograma Escuela de Formación en Laboratorio 2026.
   Las preguntas son una propuesta basada en literatura de referencia:
   revísenlas con cada conferencista antes del lanzamiento y ajústenlas
   aquí mismo. Formato de cada pregunta:
     { s: n.º de sesión, q: enunciado, o: [opciones], a: índice correcto, e: explicación }
   La primera opción NO tiene que ser la correcta: el juego las baraja.
   ===================================================================== */

// Mesones del laboratorio: cada uno agrupa una o más líneas temáticas.
// "tapa" usa los colores de tapa de tubo como código visual de cada área.
const ESTACIONES = [
  { id: 'hema',  nombre: 'Hematología',               tapa: '#7b4fb0', tapaNombre: 'lila', icono: 'microscopio', lineas: ['Hematología'] },
  { id: 'micro', nombre: 'Microbiología',             tapa: '#2f9e5b', tapaNombre: 'verde', icono: 'petri', lineas: ['Microbiología'] },
  { id: 'quim',  nombre: 'Química clínica y genética', tapa: '#e0a91c', tapaNombre: 'dorada', icono: 'cubeta', lineas: ['Química clínica', 'Genética'] },
  { id: 'trans', nombre: 'Banco de sangre',           tapa: '#e0558a', tapaNombre: 'rosada', icono: 'bolsa', lineas: ['Medicina transfusional'] },
  { id: 'toma',  nombre: 'Toma de muestra y paciente', tapa: '#c8323c', tapaNombre: 'roja', icono: 'jeringa', lineas: ['Toma de muestra y atención al paciente'] },
  { id: 'ia',    nombre: 'IA y analítica',            tapa: '#1aa7d9', tapaNombre: 'cian', icono: 'chip', lineas: ['IA y analítica'] },
  { id: 'inv',   nombre: 'Investigación',             tapa: '#3554c9', tapaNombre: 'azul', icono: 'lupa', lineas: ['Investigación'] },
  { id: 'cal',   nombre: 'Gestión y calidad',         tapa: '#7d8a96', tapaNombre: 'gris', icono: 'escudo', lineas: ['Gestión y calidad'] },
  { id: 'pers',  nombre: 'Personas y comunidad',      tapa: '#ec7a2b', tapaNombre: 'naranja', icono: 'personas', lineas: ['Talento humano', 'Proyección social'] }
];

// Sesiones de la Escuela de Formación 2026 (n.º, fecha ISO, tema, línea, mesón)
const SESIONES = [
  { n: 1,  f: '2026-02-04', t: '¿Cómo hablarle a la IA? Prompts que reducen errores en el laboratorio y Python para automatizar análisis y procesos clínicos', l: 'IA y analítica', st: 'ia' },
  { n: 2,  f: '2026-02-11', t: '¿Cómo hablarle a la IA? 2.0 – Prompts y Python para automatizar procesos clínicos', l: 'IA y analítica', st: 'ia' },
  { n: 3,  f: '2026-02-18', t: 'La pregunta de investigación', l: 'Investigación', st: 'inv' },
  { n: 4,  f: '2026-03-04', t: 'Hacia un laboratorio sostenible', l: 'Gestión y calidad', st: 'cal' },
  { n: 5,  f: '2026-03-11', t: 'Tinción de Gram: análisis de casos CAP', l: 'Microbiología', st: 'micro' },
  { n: 6,  f: '2026-03-18', t: 'Entendiendo el síncope vasovagal', l: 'Toma de muestra y atención al paciente', st: 'toma' },
  { n: 7,  f: '2026-03-25', t: 'Gestión integral del riesgo', l: 'Gestión y calidad', st: 'cal' },
  { n: 8,  f: '2026-04-08', t: 'Galardón Hospital Seguro', l: 'Gestión y calidad', st: 'cal' },
  { n: 9,  f: '2026-04-15', t: 'Índices subrogados de la resistencia a la insulina', l: 'Química clínica', st: 'quim' },
  { n: 10, f: '2026-04-22', t: 'Papel de la hemostasia primaria en los nuevos tratamientos para hemofilia', l: 'Hematología', st: 'hema' },
  { n: 11, f: '2026-04-29', t: 'Más allá del prompt: los agentes de inteligencia artificial en el ecosistema laboral', l: 'IA y analítica', st: 'ia' },
  { n: 12, f: '2026-05-06', t: 'Transmisión transfusional de patógenos emergentes', l: 'Medicina transfusional', st: 'trans' },
  { n: 13, f: '2026-05-13', t: 'Metaanálisis del efecto de la plaquetoféresis en los niveles de ferritina (2012-2025)', l: 'Medicina transfusional', st: 'trans' },
  { n: 14, f: '2026-05-20', t: 'Análisis de un caso de histoplasmosis: correlación e integración clínica', l: 'Microbiología', st: 'micro' },
  { n: 15, f: '2026-05-26', t: 'Diagnóstico citogenético de las aneuploidías: síndrome de Down', l: 'Genética', st: 'quim' },
  { n: 16, f: '2026-06-03', t: 'Modelos predictivos tipo landmark: el constructo de código sepsis', l: 'Investigación', st: 'inv' },
  { n: 17, f: '2026-06-17', t: 'Comunicación y sincronía para un trabajo seguro y productivo', l: 'Talento humano', st: 'pers' },
  { n: 18, f: '2026-06-24', t: 'Jornada de apoyo diagnóstico y educativo en Riosucio: cercanía y confianza', l: 'Proyección social', st: 'pers' },
  { n: 19, f: '2026-07-01', t: 'El universo escrito en datos. Introducción a la ciencia de datos', l: 'IA y analítica', st: 'ia' },
  { n: 20, f: '2026-07-08', t: 'Modelo de predicción del riesgo de infección por VPH en el Cauca', l: 'Investigación', st: 'inv' },
  { n: 21, f: '2026-07-15', t: 'La evolución de la EMR en mieloma múltiple: de la médula ósea a la sangre periférica', l: 'Hematología', st: 'hema' },
  { n: 22, f: '2026-07-22', t: 'Little Language Lessons: herramienta experimental de Google', l: 'IA y analítica', st: 'ia' },
  { n: 23, f: '2026-07-29', t: 'Toma de muestra: difícil acceso venoso', l: 'Toma de muestra y atención al paciente', st: 'toma' },
  { n: 24, f: '2026-08-05', t: 'Gerencia del ambiente físico, gestión ambiental y política del no fumador', l: 'Gestión y calidad', st: 'cal' },
  { n: 25, f: '2026-08-12', t: 'Biomarcadores sanguíneos emergentes para el diagnóstico de la enfermedad de Alzheimer', l: 'Química clínica', st: 'quim' },
  { n: 26, f: '2026-08-19', t: 'Umbrales transfusionales restrictivos y transfusión personalizada', l: 'Medicina transfusional', st: 'trans' },
  { n: 27, f: '2026-08-26', t: 'Investigación en Labmédico: Encuentro de Investigaciones ACIN 2026, Barranquilla', l: 'Investigación', st: 'inv' },
  { n: 28, f: '2026-09-02', t: '¿Es necesario realizar pruebas BLEE?', l: 'Microbiología', st: 'micro' },
  { n: 30, f: '2026-09-16', t: '¿Por qué la epidemiología es jerárquica? El análisis multinivel', l: 'Investigación', st: 'inv' },
  { n: 31, f: '2026-09-23', t: 'Pruebas de laboratorio en el síndrome antifosfolípido: anticoagulante lúpico', l: 'Hematología', st: 'hema' },
  { n: 32, f: '2026-09-30', t: 'Sistemas de grupos sanguíneos: del donante al receptor', l: 'Medicina transfusional', st: 'trans' },
  { n: 33, f: '2026-10-07', t: 'IA aplicada al trabajo real: productiva y segura', l: 'IA y analítica', st: 'ia' },
  { n: 34, f: '2026-10-21', t: 'Predicción de promielocitos con aprendizaje automático y fotos de celular', l: 'IA y analítica, Hematología', st: 'hema' },
  { n: 35, f: '2026-11-04', t: 'Biofilms e infecciones asociadas a dispositivos', l: 'Microbiología', st: 'micro' },
  { n: 36, f: '2026-11-25', t: 'Composición de la microbiota vaginal según región geográfica y grupo étnico', l: 'Microbiología', st: 'micro' }
];

const VF = ['Verdadero', 'Falso'];

const PREGUNTAS = [
  // ---- Sesión 1 y 2: prompts y Python ----
  { s: 1, q: '¿Cuál prompt reduce mejor el riesgo de una respuesta errada al pedirle a una IA que resuma un informe de control de calidad?', o: ['"Resúmeme esto."', '"Actúa como bacteriólogo de calidad. Resume este informe de CCI de glucosa en 5 viñetas, señala reglas de Westgard violadas y di qué datos no puedes verificar."', '"Hazlo rápido y corto."', '"¿Está bien este informe?"'], a: 1, e: 'Un buen prompt da rol, contexto, tarea, formato y pide declarar lo que no se puede verificar.' },
  { s: 1, q: 'En Python con pandas, ¿qué instrucción carga un archivo de resultados llamado resultados.csv?', o: ['pd.read_csv("resultados.csv")', 'pd.open("resultados.csv")', 'import resultados.csv', 'csv.load("resultados")'], a: 0, e: 'pd.read_csv() lee un archivo CSV y lo convierte en un DataFrame.' },
  { s: 1, q: 'Una IA te entrega un intervalo de referencia con total seguridad pero sin citar la fuente. ¿Qué haces?', o: ['Lo uso, la IA no se equivoca', 'Lo verifico contra el inserto del reactivo o una fuente validada antes de usarlo', 'Le pido que lo diga con más seguridad', 'Lo publico en el informe y luego reviso'], a: 1, e: 'Los modelos pueden "alucinar" datos plausibles: todo dato clínico se verifica en fuente validada.' },
  { s: 2, q: 'Con un DataFrame df, ¿qué hace df[df["glucosa"] > 126]?', o: ['Borra los pacientes con glucosa mayor a 126', 'Filtra las filas con glucosa mayor a 126', 'Cambia todas las glucosas a 126', 'Cuenta cuántos pacientes hay'], a: 1, e: 'Es un filtro booleano: devuelve solo las filas que cumplen la condición.' },
  { s: 2, q: 'Para usar una IA pública con un caso real, lo correcto con los datos del paciente es…', o: ['Pegarlos completos para mayor precisión', 'Anonimizarlos: no ingresar nombre, documento ni datos que identifiquen', 'Solo quitar el nombre y dejar el documento', 'Enviarlos por correo a la IA'], a: 1, e: 'La Ley 1581 de 2012 protege los datos sensibles; los de salud lo son. Nunca se ingresan datos identificables.' },
  { s: 2, q: 'Automatizar con Python el cálculo mensual del coeficiente de variación de los controles reduce errores de transcripción y hace el cálculo reproducible.', o: VF, a: 0, e: 'Un script hace siempre los mismos pasos sobre los datos originales, sin copiar y pegar a mano.' },

  // ---- Sesión 3: pregunta de investigación ----
  { s: 3, q: 'En la estrategia PICO, ¿qué representa la "O"?', o: ['Objetivo', 'Desenlace (outcome)', 'Observación', 'Orden de los datos'], a: 1, e: 'PICO: Población, Intervención, Comparación y Outcome (desenlace).' },
  { s: 3, q: 'En los criterios FINER para evaluar una pregunta de investigación, la "E" significa…', o: ['Económica', 'Ética', 'Estadística', 'Experimental'], a: 1, e: 'FINER: Factible, Interesante, Novedosa, Ética y Relevante.' },
  { s: 3, q: '¿Cuál es la pregunta de investigación mejor formulada?', o: ['¿Qué pasa con la vitamina D?', '¿La vitamina D es importante?', 'En adultos mayores atendidos en Labmédico en 2025, ¿cuál es la prevalencia de deficiencia de vitamina D (< 20 ng/mL)?', '¿Por qué hay tanta deficiencia de vitamina D en el mundo?'], a: 2, e: 'Una buena pregunta define población, lugar, tiempo y una variable medible.' },

  // ---- Sesión 4: laboratorio sostenible ----
  { s: 4, q: 'Una gasa con sangre después de una venopunción va en la bolsa de color…', o: ['Blanco', 'Negro', 'Rojo', 'Verde'], a: 2, e: 'Los residuos biosanitarios con riesgo biológico se disponen en bolsa roja.' },
  { s: 4, q: '¿Cuál acción reduce la huella ambiental del laboratorio sin afectar la calidad?', o: ['Repetir pruebas "por si acaso"', 'Consolidar corridas y apagar equipos no críticos fuera de uso', 'Imprimir todos los resultados en duplicado', 'Desechar reactivos vigentes para tener lotes nuevos'], a: 1, e: 'Optimizar corridas y energía reduce consumo y residuos sin tocar el desempeño analítico.' },
  { s: 4, q: 'Según el código de colores para residuos aprovechables en Colombia, el papel y el cartón limpios van en la caneca blanca.', o: VF, a: 0, e: 'Blanco: aprovechables (plástico, papel, cartón, vidrio, metal) limpios y secos.' },

  // ---- Sesión 5: Gram ----
  { s: 5, q: '¿Cuál es el orden correcto de reactivos en la tinción de Gram?', o: ['Safranina, lugol, alcohol-acetona, cristal violeta', 'Cristal violeta, lugol, alcohol-acetona, safranina', 'Lugol, cristal violeta, safranina, alcohol-acetona', 'Cristal violeta, safranina, lugol, alcohol-acetona'], a: 1, e: 'Colorante primario, mordiente, decolorante y contracolorante.' },
  { s: 5, q: 'Diplococos gramnegativos intracelulares en una secreción uretral sugieren…', o: ['Staphylococcus aureus', 'Neisseria gonorrhoeae', 'Streptococcus pneumoniae', 'Candida albicans'], a: 1, e: 'Es el hallazgo clásico de Neisseria gonorrhoeae dentro de neutrófilos.' },
  { s: 5, q: 'Si decoloras de más, ¿qué error aparece?', o: ['Los grampositivos se ven gramnegativos', 'Los gramnegativos se ven grampositivos', 'Las levaduras desaparecen', 'Ninguno, el tiempo de decoloración no importa'], a: 0, e: 'La sobredecoloración arrastra el complejo cristal violeta-yodo y los grampositivos se ven rosados.' },
  { s: 5, q: 'Cocos grampositivos agrupados en racimos orientan hacia el género…', o: ['Streptococcus', 'Enterococcus', 'Staphylococcus', 'Neisseria'], a: 2, e: 'Racimos: Staphylococcus. Cadenas: Streptococcus.' },

  // ---- Sesión 6: síncope vasovagal ----
  { s: 6, q: 'Un paciente se pone pálido, sudoroso y dice que se marea durante la venopunción. ¿Qué haces primero?', o: ['Termino rápido la toma para no repetir', 'Suelto el torniquete, retiro la aguja, hago presión y lo acuesto con las piernas elevadas', 'Le doy un vaso de agua y sigo', 'Lo dejo sentado y salgo a buscar ayuda'], a: 1, e: 'Se suspende la toma, se protege al paciente de caídas y se mejora el retorno venoso.' },
  { s: 6, q: 'El síncope vasovagal se produce por un reflejo que causa…', o: ['Taquicardia e hipertensión', 'Bradicardia y vasodilatación con hipotensión', 'Hiperglucemia súbita', 'Obstrucción de la vía aérea'], a: 1, e: 'El reflejo vagal baja la frecuencia cardiaca y el tono vascular; cae la perfusión cerebral.' },
  { s: 6, q: 'A un paciente que cuenta que se ha desmayado en tomas anteriores conviene tomarle la muestra acostado.', o: VF, a: 0, e: 'Preguntar antecedentes y tomar la muestra en decúbito previene caídas y lesiones.' },

  // ---- Sesión 7: gestión del riesgo ----
  { s: 7, q: 'En un AMEF, el número de prioridad de riesgo (NPR) se calcula como…', o: ['Severidad + ocurrencia', 'Severidad × ocurrencia × detección', 'Costo × tiempo', 'Ocurrencia ÷ detección'], a: 1, e: 'NPR = severidad × ocurrencia × detección; prioriza qué fallas atacar primero.' },
  { s: 7, q: 'Un tubo mal rotulado que se detecta antes de procesarse, sin daño al paciente, se clasifica como…', o: ['Evento adverso', 'Incidente', 'Complicación', 'Error sin importancia que no se reporta'], a: 1, e: 'Un incidente no alcanza a causar daño, pero se reporta para aprender y prevenir.' },
  { s: 7, q: 'La norma ISO 15189:2022 pide al laboratorio identificar riesgos y también oportunidades de mejora.', o: VF, a: 0, e: 'La versión 2022 refuerza la gestión del riesgo centrada en el paciente.' },

  // ---- Sesión 8: hospital seguro ----
  { s: 8, q: 'Según la OPS, un hospital seguro es aquel que…', o: ['Nunca tiene eventos adversos', 'Sigue funcionando durante y después de un desastre', 'Tiene cámaras de seguridad en todas las áreas', 'Cuenta con acreditación internacional'], a: 1, e: 'El enfoque busca que el servicio siga disponible cuando más se necesita.' },
  { s: 8, q: '¿Qué componentes evalúa el Índice de Seguridad Hospitalaria de la OPS/OMS?', o: ['Solo la estructura del edificio', 'Estructurales, no estructurales y gestión de emergencias y desastres', 'Únicamente la facturación', 'Satisfacción del usuario'], a: 1, e: 'Evalúa la estructura, los elementos no estructurales (equipos, redes) y la gestión de emergencias.' },
  { s: 8, q: 'Asegurar neveras, analizadores y estantes para que no se caigan en un sismo es una medida de seguridad no estructural.', o: VF, a: 0, e: 'Los elementos no estructurales incluyen equipos, mobiliario y líneas vitales.' },

  // ---- Sesión 9: resistencia a la insulina ----
  { s: 9, q: 'El índice TyG combina…', o: ['Triglicéridos y glucosa en ayunas', 'Tiroxina y glucosa', 'Insulina y HbA1c', 'Triglicéridos y colesterol HDL'], a: 0, e: 'TyG = ln[triglicéridos (mg/dL) × glucosa (mg/dL) / 2].' },
  { s: 9, q: 'La fórmula clásica de HOMA-IR con glucosa en mg/dL es…', o: ['Glucosa × insulina / 405', 'Glucosa / insulina × 100', 'Insulina − glucosa', 'Glucosa × HbA1c / 22,5'], a: 0, e: 'HOMA-IR = glucosa (mg/dL) × insulina (µU/mL) / 405.' },
  { s: 9, q: '¿Cuál es el método de referencia para medir sensibilidad a la insulina?', o: ['HOMA-IR', 'Clamp euglucémico hiperinsulinémico', 'Glucosa en ayunas', 'Índice TyG'], a: 1, e: 'El clamp es el estándar de oro; los índices subrogados son alternativas prácticas.' },
  { s: 9, q: 'Una ventaja del índice TyG es que no necesita medir insulina.', o: VF, a: 0, e: 'Usa pruebas rutinarias y económicas, útil en tamizaje poblacional.' },

  // ---- Sesión 10: hemostasia y hemofilia ----
  { s: 10, q: 'La hemostasia primaria consiste en…', o: ['Formación del coágulo de fibrina', 'Formación del tapón plaquetario con participación del factor de von Willebrand', 'Disolución del coágulo', 'Activación del factor VII'], a: 1, e: 'Adhesión, activación y agregación plaquetaria con el factor de von Willebrand.' },
  { s: 10, q: 'La hemofilia A se debe a la deficiencia del factor…', o: ['VII', 'VIII', 'IX', 'XI'], a: 1, e: 'Hemofilia A: factor VIII. Hemofilia B: factor IX.' },
  { s: 10, q: 'Emicizumab actúa…', o: ['Reemplazando las plaquetas', 'Uniendo el factor IXa y el factor X, imitando la función del factor VIIIa', 'Inhibiendo la trombina', 'Como factor IX recombinante'], a: 1, e: 'Es un anticuerpo biespecífico que hace el "puente" que normalmente hace el FVIIIa.' },
  { s: 10, q: 'En un paciente con emicizumab, un TTPa normal confirma que su hemostasia está completamente corregida.', o: VF, a: 1, e: 'Falso: emicizumab acorta el TTPa y altera las pruebas de factor en una etapa; se usan ensayos cromogénicos específicos.' },

  // ---- Sesión 11: agentes de IA ----
  { s: 11, q: '¿Qué distingue a un agente de IA de un chat convencional?', o: ['Responde más rápido', 'Planea y ejecuta acciones con herramientas para lograr un objetivo', 'Solo funciona en inglés', 'No necesita instrucciones'], a: 1, e: 'Un agente encadena pasos y usa herramientas (archivos, sistemas, búsquedas) hacia una meta.' },
  { s: 11, q: '¿Qué tarea NO debería delegarse a un agente sin validación humana?', o: ['Ordenar alfabéticamente una lista de reactivos', 'Liberar un resultado crítico al médico tratante', 'Hacer un borrador de un correo interno', 'Resumir un artículo'], a: 1, e: 'Las decisiones con impacto clínico requieren un humano en el ciclo.' },
  { s: 11, q: 'Dar a un agente acceso solo a los sistemas que necesita para su tarea es una buena práctica de seguridad.', o: VF, a: 0, e: 'Principio de mínimo privilegio: menos acceso, menos riesgo.' },

  // ---- Sesión 12: patógenos emergentes ----
  { s: 12, q: 'El periodo de ventana en el tamizaje de donantes es…', o: ['El tiempo que dura la donación', 'El tiempo entre la infección y la detección del marcador en el laboratorio', 'El plazo de vencimiento de la unidad', 'El tiempo entre dos donaciones'], a: 1, e: 'Durante la ventana el donante puede transmitir la infección con pruebas negativas.' },
  { s: 12, q: '¿Cuál estrategia reduce el riesgo de patógenos para los que no existe una prueba de tamizaje?', o: ['Transfundir más rápido', 'Tecnologías de reducción de patógenos y una buena selección del donante', 'Usar solo sangre de donantes nuevos', 'Calentar la unidad a 37 °C'], a: 1, e: 'La inactivación de patógenos y el diferimiento por riesgo cubren agentes emergentes.' },
  { s: 12, q: 'Arbovirus como dengue, zika y chikunguña pueden transmitirse por transfusión.', o: VF, a: 0, e: 'Se han documentado casos de transmisión transfusional; son preocupación en zonas endémicas.' },

  // ---- Sesión 13: plaquetoféresis y ferritina ----
  { s: 13, q: 'En una plaquetoféresis se extraen principalmente…', o: ['Glóbulos rojos', 'Plaquetas, y se devuelven al donante los glóbulos rojos y parte del plasma', 'Sangre total', 'Solo plasma'], a: 1, e: 'La aféresis separa el componente deseado y retorna el resto.' },
  { s: 13, q: 'La ferritina sérica refleja…', o: ['El hierro circulante unido a transferrina', 'Los depósitos de hierro del organismo (y aumenta en inflamación)', 'La función renal', 'La cantidad de plaquetas'], a: 1, e: 'Es el mejor indicador de depósitos, pero es reactante de fase aguda.' },
  { s: 13, q: 'En un metaanálisis, el estadístico I² describe…', o: ['El tamaño de la muestra', 'La proporción de la variabilidad entre estudios atribuible a heterogeneidad', 'El valor p global', 'El sesgo de publicación'], a: 1, e: 'I² alto indica que los estudios difieren más de lo esperado por azar.' },

  // ---- Sesión 14: histoplasmosis ----
  { s: 14, q: 'Histoplasma capsulatum se asocia con suelos contaminados con…', o: ['Excremento de murciélagos y aves', 'Agua de mar', 'Leche no pasteurizada', 'Picadura de mosquito'], a: 0, e: 'Cuevas, gallineros y construcciones antiguas son fuentes clásicas.' },
  { s: 14, q: 'En un frotis de médula o sangre, la histoplasmosis se ve como…', o: ['Hifas tabicadas', 'Pequeñas levaduras intracelulares dentro de macrófagos', 'Cocos en cadena', 'Esférulas grandes con endosporas'], a: 1, e: 'Levaduras de 2–4 µm dentro de macrófagos; las esférulas son de Coccidioides.' },
  { s: 14, q: '¿Qué pacientes tienen más riesgo de histoplasmosis diseminada?', o: ['Deportistas jóvenes', 'Personas con VIH avanzado u otra inmunosupresión', 'Embarazadas sanas', 'Donantes de sangre'], a: 1, e: 'Es una infección oportunista definitoria de sida.' },
  { s: 14, q: 'La fase micelial de Histoplasma en cultivo a temperatura ambiente es la más peligrosa para el personal del laboratorio.', o: VF, a: 0, e: 'Libera conidias infectantes: se manipula en cabina de bioseguridad.' },

  // ---- Sesión 15: síndrome de Down ----
  { s: 15, q: '¿Cuál es la causa citogenética más frecuente del síndrome de Down?', o: ['Translocación robertsoniana', 'Trisomía 21 libre', 'Mosaicismo', 'Deleción del 21'], a: 1, e: 'Cerca del 95 % de los casos son trisomía 21 libre por no disyunción.' },
  { s: 15, q: 'El cariotipo de una niña con trisomía 21 libre se escribe…', o: ['46,XX,+21', '47,XX,+21', '45,XX,-21', '47,XY,+21'], a: 1, e: '47 cromosomas, sexo XX y un cromosoma 21 adicional.' },
  { s: 15, q: 'Si el síndrome de Down se debe a una translocación, se recomienda estudiar el cariotipo de los padres.', o: VF, a: 0, e: 'Un padre portador balanceado eleva el riesgo de recurrencia.' },

  // ---- Sesión 16: modelos landmark, sepsis ----
  { s: 16, q: 'En un modelo landmark se predice el riesgo desde un momento fijo usando…', o: ['Todos los pacientes, incluidos los que ya fallecieron', 'Solo los pacientes que siguen en riesgo en ese momento y la información disponible hasta entonces', 'Únicamente datos del alta', 'Datos inventados para completar'], a: 1, e: 'Así se evita usar información futura y el sesgo de tiempo inmortal.' },
  { s: 16, q: '¿Qué analito se usa en el código sepsis como marcador de hipoperfusión?', o: ['Lactato', 'Colesterol', 'Amilasa', 'Ácido úrico'], a: 0, e: 'Un lactato > 2 mmol/L orienta a hipoperfusión tisular.' },
  { s: 16, q: 'La capacidad de un modelo para separar a quienes tendrán el evento de quienes no se mide con…', o: ['El AUC o índice C', 'La media', 'El coeficiente de variación', 'El tamaño del archivo'], a: 0, e: 'El área bajo la curva (o índice C) resume la discriminación.' },

  // ---- Sesión 17: comunicación ----
  { s: 17, q: 'Al reportar un valor crítico por teléfono, lo correcto es…', o: ['Dejar el mensaje con quien conteste', 'Pedir que el receptor repita el resultado y registrar nombre, hora y valor', 'Enviarlo solo por correo', 'Esperar a que el médico lo vea en el sistema'], a: 1, e: 'La relectura confirma que el mensaje llegó correcto y deja trazabilidad.' },
  { s: 17, q: 'La herramienta SAER (SBAR) organiza un mensaje en…', o: ['Saludo, Agenda, Evaluación, Retiro', 'Situación, Antecedentes, Evaluación y Recomendación', 'Síntomas, Análisis, Examen, Resultado', 'Seguridad, Atención, Eficiencia, Respeto'], a: 1, e: 'Estructura la comunicación clínica para que sea clara y completa.' },
  { s: 17, q: 'La comunicación en circuito cerrado consiste en que el emisor confirme que el receptor entendió lo mismo que se quiso decir.', o: VF, a: 0, e: 'Mensaje, repetición del receptor y confirmación del emisor.' },

  // ---- Sesión 18: jornada extramural ----
  { s: 18, q: 'Para transportar muestras biológicas desde una jornada extramural se usa…', o: ['Una bolsa plástica cualquiera', 'Triple embalaje: recipiente primario, secundario y embalaje exterior', 'Solo el tubo dentro del bolsillo', 'Una caja de cartón sin rotular'], a: 1, e: 'El triple embalaje protege la muestra, al transportador y al ambiente.' },
  { s: 18, q: 'En una jornada con comunidades, explicar en lenguaje sencillo qué examen se hará y para qué fortalece la confianza.', o: VF, a: 0, e: 'Cercanía y claridad son parte de la atención con calidad.' },
  { s: 18, q: 'Si la jornada está lejos del laboratorio, ¿qué es crítico controlar para conservar la calidad de las muestras?', o: ['El color del termo', 'La temperatura y el tiempo hasta el procesamiento', 'La marca del bolígrafo', 'El orden alfabético de los pacientes'], a: 1, e: 'La estabilidad preanalítica depende de temperatura y tiempo.' },

  // ---- Sesión 19: ciencia de datos ----
  { s: 19, q: 'El grupo sanguíneo ABO es una variable…', o: ['Cuantitativa continua', 'Cualitativa nominal', 'Cualitativa ordinal', 'Cuantitativa discreta'], a: 1, e: 'Categorías sin orden: A, B, AB y O.' },
  { s: 19, q: 'Si hay valores extremos en una serie de datos, ¿qué medida resume mejor el centro?', o: ['La media', 'La mediana', 'El máximo', 'La suma'], a: 1, e: 'La mediana es robusta frente a valores atípicos.' },
  { s: 19, q: 'Limpiar y revisar la calidad de los datos es un paso que puede omitirse si el modelo es bueno.', o: VF, a: 1, e: 'Falso: datos malos producen conclusiones malas ("basura entra, basura sale").' },

  // ---- Sesión 20: modelo VPH Cauca ----
  { s: 20, q: '¿Qué genotipos de VPH de alto riesgo explican la mayoría de casos de cáncer de cuello uterino?', o: ['6 y 11', '16 y 18', '1 y 2', '31 y 33 únicamente'], a: 1, e: 'VPH 16 y 18 causan cerca del 70 % de los casos.' },
  { s: 20, q: 'Un modelo que predice muy bien en los datos de entrenamiento pero mal con pacientes nuevos sufre de…', o: ['Sobreajuste', 'Subregistro', 'Calibración perfecta', 'Sesgo de memoria'], a: 0, e: 'El sobreajuste "memoriza" el entrenamiento en lugar de generalizar.' },
  { s: 20, q: 'Para saber si el modelo funciona en otra región del país se hace…', o: ['Validación externa', 'Una nueva ecuación por intuición', 'Más gráficos', 'Validación solo con los mismos datos'], a: 0, e: 'La validación externa prueba el modelo en una población distinta.' },

  // ---- Sesión 21: EMR mieloma ----
  { s: 21, q: 'En mieloma múltiple, EMR significa…', o: ['Enfermedad mínima o medible residual', 'Examen de médula rápido', 'Estudio molecular rutinario', 'Electroforesis de muestra renal'], a: 0, e: 'Es la enfermedad que persiste por debajo de la detección convencional.' },
  { s: 21, q: '¿Qué técnicas se usan para medir EMR en médula ósea con alta sensibilidad?', o: ['Hemograma automatizado', 'Citometría de flujo de nueva generación y secuenciación de nueva generación', 'VSG', 'Frotis con Wright solamente'], a: 1, e: 'Alcanzan sensibilidades de 10⁻⁵ a 10⁻⁶.' },
  { s: 21, q: 'Llevar el seguimiento a sangre periférica (por ejemplo, espectrometría de masas de la proteína M) busca una monitorización menos invasiva.', o: VF, a: 0, e: 'Evita aspirados repetidos y permite seguimiento más frecuente.' },

  // ---- Sesión 22: Little Language Lessons ----
  { s: 22, q: 'Little Language Lessons es…', o: ['Un curso presencial de inglés', 'Un experimento de Google Labs que usa IA para aprender idiomas con pequeñas lecciones según la situación', 'Un diccionario impreso', 'Un software de facturación'], a: 1, e: 'Es una herramienta experimental basada en modelos de IA de Google.' },
  { s: 22, q: 'Por ser una herramienta experimental, conviene contrastar lo que enseña con otras fuentes.', o: VF, a: 0, e: 'Las herramientas en fase experimental pueden cometer errores.' },

  // ---- Sesión 23: difícil acceso venoso ----
  { s: 23, q: '¿Cuánto tiempo máximo se recomienda dejar el torniquete?', o: ['1 minuto', '5 minutos', '10 minutos', 'Hasta terminar, sin importar el tiempo'], a: 0, e: 'Más de 1 minuto causa hemoconcentración y altera resultados.' },
  { s: 23, q: '¿Cuál es el orden de llenado correcto de tubos (CLSI)?', o: ['EDTA, citrato, suero, hemocultivo', 'Hemocultivo, citrato, suero, heparina, EDTA, fluoruro', 'Suero, EDTA, citrato, heparina', 'Fluoruro, EDTA, heparina, citrato'], a: 1, e: 'Así se evita la contaminación cruzada de aditivos.' },
  { s: 23, q: '¿De qué brazo NO se debe tomar la muestra?', o: ['Del brazo no dominante', 'Del brazo con fístula arteriovenosa o del lado de una mastectomía con vaciamiento ganglionar', 'Del brazo izquierdo', 'Del brazo con tatuaje pequeño cicatrizado'], a: 1, e: 'Se protege la fístula y se evita el riesgo de linfedema.' },
  { s: 23, q: 'Aplicar calor local unos minutos y dejar el brazo en declive puede ayudar a visualizar venas difíciles.', o: VF, a: 0, e: 'El calor causa vasodilatación y el declive favorece el llenado venoso.' },

  // ---- Sesión 24: ambiente físico y no fumador ----
  { s: 24, q: '¿Qué documento organiza en Colombia la gestión de residuos de la atención en salud?', o: ['El PGIRASA', 'El RIPS', 'El POS', 'La historia clínica'], a: 0, e: 'Plan de gestión integral de residuos generados en la atención en salud y otras actividades.' },
  { s: 24, q: 'La Ley 1335 de 2009 prohíbe fumar en áreas cerradas de lugares de trabajo y en instituciones de salud.', o: VF, a: 0, e: 'Establece espacios libres de humo para proteger a no fumadores.' },
  { s: 24, q: 'La gerencia del ambiente físico incluye…', o: ['Solo la decoración de la sede', 'Instalaciones, equipos, servicios públicos y seguridad de las áreas', 'Únicamente el aseo', 'La lista de precios'], a: 1, e: 'Abarca todo lo que permite prestar el servicio de forma segura.' },

  // ---- Sesión 25: Alzheimer ----
  { s: 25, q: '¿Qué biomarcador plasmático ha mostrado alta exactitud para detectar patología amiloide en Alzheimer?', o: ['p-tau217', 'PCR ultrasensible', 'Troponina', 'Ferritina'], a: 0, e: 'La p-tau217 plasmática se correlaciona fuertemente con la PET de amiloide.' },
  { s: 25, q: 'En la enfermedad de Alzheimer, la razón plasmática Aβ42/Aβ40…', o: ['Aumenta', 'Disminuye', 'No cambia', 'No se puede medir en sangre'], a: 1, e: 'El Aβ42 queda atrapado en placas cerebrales y baja en fluidos.' },
  { s: 25, q: 'Los neurofilamentos de cadena ligera (NfL) son específicos de Alzheimer.', o: VF, a: 1, e: 'Falso: indican daño neuroaxonal en muchas enfermedades neurológicas.' },

  // ---- Sesión 26: umbrales transfusionales ----
  { s: 26, q: 'En adultos hospitalizados estables, el umbral restrictivo de hemoglobina para transfundir es…', o: ['7 g/dL', '10 g/dL', '12 g/dL', '5 g/dL'], a: 0, e: 'Las guías recomiendan 7 g/dL; 8 g/dL en cirugía cardiaca u ortopédica o enfermedad cardiovascular.' },
  { s: 26, q: 'Una unidad de glóbulos rojos en un adulto sin sangrado activo eleva la hemoglobina aproximadamente…', o: ['0,1 g/dL', '1 g/dL', '3 g/dL', '5 g/dL'], a: 1, e: 'Cerca de 1 g/dL (o 3 % de hematocrito) por unidad.' },
  { s: 26, q: 'La transfusión personalizada decide teniendo en cuenta síntomas y condición clínica, no solo la cifra de hemoglobina.', o: VF, a: 0, e: 'Es la base de la gestión de sangre del paciente (PBM).' },

  // ---- Sesión 27: ACIN ----
  { s: 27, q: 'ACIN es la sigla de…', o: ['Asociación Colombiana de Infectología', 'Agencia Colombiana de Investigación Nacional', 'Academia Clínica de Inmunología', 'Asociación de Citología Internacional'], a: 0, e: 'Su encuentro reúne investigación en enfermedades infecciosas.' },
  { s: 27, q: 'La estructura clásica de un trabajo científico para presentar en un congreso es…', o: ['IMRyD: introducción, métodos, resultados y discusión', 'Solo conclusiones', 'Índice y anexos', 'Agradecimientos y bibliografía'], a: 0, e: 'Es la estructura estándar de resúmenes, pósteres y artículos.' },
  { s: 27, q: 'Al presentar una investigación se deben declarar los conflictos de interés.', o: VF, a: 0, e: 'La transparencia es un requisito ético de toda comunicación científica.' },

  // ---- Sesión 28: BLEE ----
  { s: 28, q: 'Las BLEE hidrolizan cefalosporinas de tercera generación, pero en general NO a…', o: ['Penicilinas', 'Carbapenémicos', 'Aztreonam', 'Ceftriaxona'], a: 1, e: 'Los carbapenémicos siguen siendo activos frente a productores de BLEE.' },
  { s: 28, q: 'La confirmación fenotípica de BLEE se basa en la sinergia con…', o: ['Ácido clavulánico', 'Vancomicina', 'EDTA', 'Fluconazol'], a: 0, e: 'El inhibidor restaura la actividad de la cefalosporina.' },
  { s: 28, q: 'Con los puntos de corte actuales del CLSI, ¿para qué sigue siendo útil detectar BLEE?', o: ['Es obligatorio para decidir todo tratamiento', 'Principalmente para vigilancia epidemiológica y control de infecciones', 'No tiene ninguna utilidad', 'Para calcular la dosis del antibiótico'], a: 1, e: 'El tratamiento se orienta por la CMI; la BLEE informa vigilancia y aislamiento.' },

  // ---- Sesión 30: multinivel ----
  { s: 30, q: 'Sacar conclusiones sobre individuos a partir de datos agregados de grupos es…', o: ['La falacia ecológica', 'El sesgo de memoria', 'El efecto placebo', 'La regresión a la media'], a: 0, e: 'Lo que ocurre en el grupo no necesariamente ocurre en cada persona.' },
  { s: 30, q: 'El coeficiente de correlación intraclase (CCI) en un modelo multinivel indica…', o: ['La proporción de la varianza total que se debe al nivel de grupo', 'El número de grupos', 'El valor p', 'La media de cada grupo'], a: 0, e: 'Un CCI alto indica que el contexto explica buena parte de la variación.' },
  { s: 30, q: 'Ignorar que los pacientes están agrupados (por ejemplo, en hospitales) tiende a subestimar los errores estándar.', o: VF, a: 0, e: 'Se ganan falsos hallazgos "significativos".' },

  // ---- Sesión 31: anticoagulante lúpico ----
  { s: 31, q: 'Para detectar anticoagulante lúpico se recomiendan dos pruebas de principio distinto:', o: ['TP e INR', 'dRVVT y un TTPa sensible al anticoagulante lúpico', 'Fibrinógeno y dímero D', 'Recuento de plaquetas y VSG'], a: 1, e: 'Recomendación de la ISTH para mejorar la detección.' },
  { s: 31, q: '¿Cuál es la secuencia del estudio de anticoagulante lúpico?', o: ['Confirmación, tamizaje, mezcla', 'Tamizaje, mezcla y confirmación', 'Mezcla, confirmación, tamizaje', 'Solo tamizaje'], a: 1, e: 'Prolongación, falta de corrección con plasma normal y corrección con exceso de fosfolípidos.' },
  { s: 31, q: 'Para el diagnóstico de laboratorio de SAF, los anticuerpos deben persistir al menos…', o: ['1 semana', '12 semanas', '1 día', '1 año'], a: 1, e: 'Se repite la prueba con al menos 12 semanas de diferencia.' },
  { s: 31, q: 'Los anticoagulantes orales directos pueden dar falsos positivos en el dRVVT.', o: VF, a: 0, e: 'Por eso se registra la anticoagulación del paciente al interpretar.' },

  // ---- Sesión 32: grupos sanguíneos ----
  { s: 32, q: 'En la prueba cruzada mayor se enfrenta…', o: ['Suero del receptor con glóbulos rojos del donante', 'Suero del donante con glóbulos rojos del receptor', 'Plasma con plaquetas', 'Dos unidades de donante'], a: 0, e: 'Busca anticuerpos del receptor contra los glóbulos rojos que va a recibir.' },
  { s: 32, q: 'El plasma de un donante de grupo AB es universal porque…', o: ['Tiene anti-A y anti-B', 'No tiene anti-A ni anti-B', 'Tiene antígeno D', 'Es Rh negativo'], a: 1, e: 'Sin anticuerpos ABO, no destruye los glóbulos rojos del receptor.' },
  { s: 32, q: 'Una persona con fenotipo Bombay solo puede recibir glóbulos rojos de otro donante Bombay.', o: VF, a: 0, e: 'Tiene anti-H potente, que reacciona incluso contra glóbulos rojos O.' },

  // ---- Sesión 33: IA segura ----
  { s: 33, q: 'Una "alucinación" de la IA es…', o: ['Un error de conexión a internet', 'Una respuesta plausible pero falsa o inventada', 'Un virus informático', 'Una respuesta muy larga'], a: 1, e: 'Por eso todo resultado de IA se revisa antes de usarlo.' },
  { s: 33, q: 'Usar IA de forma segura en el trabajo implica…', o: ['Subir bases de datos de pacientes a cualquier herramienta gratuita', 'Usar herramientas autorizadas, no ingresar datos sensibles y revisar lo que produce', 'Aceptar todo lo que responde', 'Compartir contraseñas con la IA'], a: 1, e: 'Productividad con criterio: herramienta aprobada, datos protegidos y revisión humana.' },
  { s: 33, q: 'La IA puede ayudar a redactar un procedimiento, pero la responsabilidad del contenido sigue siendo de quien lo firma.', o: VF, a: 0, e: 'La IA es una herramienta; el criterio profesional no se delega.' },

  // ---- Sesión 34: promielocitos y ML ----
  { s: 34, q: 'Un aumento de promielocitos anormales con bastones de Auer múltiples sugiere…', o: ['Leucemia promielocítica aguda', 'Anemia ferropénica', 'Infección viral leve', 'Trombocitosis reactiva'], a: 0, e: 'La LPA, con t(15;17) PML::RARA, es una urgencia por el riesgo de coagulopatía.' },
  { s: 34, q: 'Para entrenar un modelo que reconozca promielocitos en fotos de celular se necesita…', o: ['Imágenes etiquetadas por expertos y un conjunto de prueba independiente', 'Solo una foto muy buena', 'Que el modelo adivine sin datos', 'Usar las mismas fotos para entrenar y evaluar'], a: 0, e: 'Las etiquetas expertas son la verdad de referencia; la prueba debe ser independiente.' },
  { s: 34, q: 'Las diferencias de luz, enfoque y modelo de celular pueden afectar el desempeño del algoritmo.', o: VF, a: 0, e: 'Por eso se entrena con imágenes variadas y se estandariza la captura.' },

  // ---- Sesión 35: biofilms ----
  { s: 35, q: 'Un biofilm es…', o: ['Una colonia aislada en agar', 'Una comunidad de microorganismos adherida a una superficie y envuelta en una matriz que fabrica', 'Un tipo de antibiótico', 'Una película de plástico del catéter'], a: 1, e: 'La matriz extracelular los protege de antibióticos y del sistema inmune.' },
  { s: 35, q: 'En el cultivo semicuantitativo de punta de catéter (técnica de Maki), se considera significativo…', o: ['≥ 15 UFC', '≥ 1 UFC', '≥ 1000 UFC', 'Cualquier crecimiento en caldo'], a: 0, e: '15 UFC o más por rodamiento de la punta en la placa.' },
  { s: 35, q: '¿Qué técnica mejora la recuperación de microorganismos de una prótesis retirada?', o: ['Sonicación', 'Congelación', 'Tinción de Ziehl-Neelsen', 'Centrifugar el suero'], a: 0, e: 'El ultrasonido desprende el biofilm de la superficie.' },
  { s: 35, q: 'Staphylococcus epidermidis es un formador de biofilm frecuente en catéteres.', o: VF, a: 0, e: 'Es un agente común de infecciones asociadas a dispositivos.' },

  // ---- Sesión 36: microbiota vaginal ----
  { s: 36, q: 'Los lactobacilos protegen el ambiente vaginal principalmente porque…', o: ['Producen ácido láctico y mantienen el pH bajo (< 4,5)', 'Elevan el pH a 7', 'Consumen todo el oxígeno de la sangre', 'Producen antibióticos para uso humano'], a: 0, e: 'El pH ácido inhibe microorganismos asociados a vaginosis.' },
  { s: 36, q: 'Con el puntaje de Nugent, un valor de 7 a 10 corresponde a…', o: ['Microbiota normal', 'Vaginosis bacteriana', 'Candidiasis', 'Tricomoniasis'], a: 1, e: 'Nugent: 0–3 normal, 4–6 intermedia, 7–10 vaginosis bacteriana.' },
  { s: 36, q: 'Los estudios de tipos de comunidad (CST) muestran que la composición de la microbiota vaginal varía entre grupos étnicos y regiones.', o: VF, a: 0, e: 'Por ejemplo, el tipo IV (diverso, pobre en lactobacilos) es más frecuente en algunos grupos.' }
];

// Mensajes del Dr. C
const DRC = {
  bienvenida: ['¡Bienvenido al turno! Cada mesón guarda lo que vimos este año en la escuela. Escoge uno y demuéstrame lo que aprendiste.',
               'Un buen turno empieza con buena preanalítica. Escoge tu mesón.',
               'Recuerda: cada pregunta viene de una sesión de la escuela. Si fallas, la explicación te dice cuál repasar.'],
  reto: 'Ya recorriste buena parte del laboratorio. Te espero en mi reto: preguntas de todos los mesones, menos tiempo y sin pistas.',
  pista: 'Te quito dos opciones que no son. El resto lo decides tú.',
  fin3: '¡Resultado validado y liberado! Así se trabaja en Labmédico.',
  fin2: 'Muy buen trabajo. Repasa las que fallaste y vuelve por la tercera estrella.',
  fin1: 'Vas bien. Revisa las explicaciones: cada una te dice qué sesión repasar.',
  fin0: 'Este resultado no lo podemos liberar todavía. Repasa la sesión y repite el mesón.'
};
