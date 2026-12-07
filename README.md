# Ruta del Conocimiento · Juego de la Escuela de Formación Labmédico 2026

Juego web para que las ~40 personas del equipo demuestren lo aprendido en las 35 sesiones
del cronograma 2026. El modo principal es la **Ruta del Conocimiento**: un juego de tablero por
turnos, para jugar solo contra compañeros automáticos o en grupo en un mismo computador,
con dado, casillas de preguntas por mesón, eventos del Dr. C, duelos y un minijuego al
final de cada ronda. Además está el **Entrenamiento** por mesones y el reto final del Dr. C.
Cada colaborador crea su avatar (y puede ponerle su foto). La coordinación ve las métricas
de todos en el **Panel de la escuela**.

## Estructura

```
index.html            Página del juego
css/styles.css        Estilos
js/config.js          ← Configuración: URL de la hoja, clave del panel, reglas
js/data.js            ← Banco de sesiones y preguntas (editar aquí)
js/avatar.js          Creador de avatares (SVG)
js/store.js           Guardado: hoja de Google o modo local
js/minijuegos.js      Los 6 minijuegos y sus datos (editar aquí)
js/fiesta.js          Ruta del Conocimiento: tablero, turnos, eventos y final
js/app.js             Lógica del juego
apps-script/Code.gs   Backend para Google Sheets
assets/               Logo y fotos del Dr. C
```

## 1. Publicar en GitHub Pages

1. Crea un repositorio en GitHub (por ejemplo `juego-labmedico`). Puede ser público o
   privado; GitHub Pages en repositorios privados requiere plan de pago.
2. Sube el **contenido** de esta carpeta (que `index.html` quede en la raíz del repositorio).
3. En el repositorio: **Settings → Pages → Build and deployment → Deploy from a branch**,
   rama `main`, carpeta `/ (root)`. Guarda.
4. En uno o dos minutos el juego queda en `https://<usuario>.github.io/juego-labmedico/`.
   Ese es el enlace que se comparte con el equipo.

Sin el paso 2, el juego funciona en **modo local**: cada navegador guarda su propio progreso
y no hay ranking compartido. Sirve para probar.

## 2. Conectar la hoja de Google (ranking y métricas compartidas)

1. Crea una hoja de cálculo nueva en Google Drive con la cuenta institucional, por ejemplo
   “Juego Labmédico – datos”.
2. **Extensiones → Apps Script**. Borra el contenido y pega todo `apps-script/Code.gs`. Guarda.
3. **Implementar → Nueva implementación → Tipo: Aplicación web**.
   - Ejecutar como: **Yo**
   - Quién tiene acceso: **Cualquier persona**
4. Autoriza los permisos y copia la **URL de la aplicación web** (termina en `/exec`).
5. Pégala en `js/config.js`, en `API_URL: 'https://script.google.com/macros/s/.../exec'`,
   y sube el cambio a GitHub.
6. Las pestañas **Jugadores**, **Partidas** y **Config** se crean solas.
7. **Código del equipo**: en la pestaña **Config**, celda **B1**, aparece un código como
   `LAB-7KQ2M`. Cada persona lo escribe una vez al abrir el juego. Sin él, la hoja no
   entrega nombres, fotos ni partidas (el repositorio y la URL son públicos). Para
   cambiarlo, escriban otro en B1; todos tendrán que digitar el nuevo.

Si después cambias `Code.gs`, usa **Implementar → Gestionar implementaciones → Editar →
Nueva versión** para que la URL siga siendo la misma.

## 3. Antes del lanzamiento

- **Cambia la clave del panel** en `js/config.js` (`ADMIN_PIN`). Ojo: esta clave solo oculta
  el panel; el código es visible para quien lo busque. Los datos que guarda el juego son
  nombres, sede, área y puntajes, sin datos de pacientes.
- **Revisen el banco de preguntas** (`js/data.js`) con cada conferencista. Las preguntas son
  una propuesta basada en literatura de referencia y no en las diapositivas de cada sesión.
  Pueden agregar, cambiar o quitar preguntas sin tocar nada más.
  La sesión 29 no aparece porque el cronograma no la trae (la 30 repite el tema del 9 de septiembre).
- Ajusten sedes y áreas en `js/config.js`.

## Cómo se juega y qué se mide

- **Ruta del Conocimiento** (5 u 8 rondas): cada turno se lanza el dado y se avanza por un
  tablero de 26 casillas. Casillas azules dan 3 reactivos, rojas quitan 3; las de color
  de un mesón hacen una pregunta de esa línea (+5); las amarillas traen un evento del
  Dr. C; las moradas, un duelo de pregunta contra otro jugador. Al pasar por el sello de
  calidad se compra por 20 reactivos y cambia de lugar. En la última ronda todo vale
  doble. Cada ronda termina con un minijuego: paso a paso, residuos, microscopio, banco
  de sangre, memoria de la escuela o arma el prompt. Gana quien tenga más sellos; al
  final se reparten sellos de bonificación.
- Los compañeros automáticos son colaboradores reales: aciertan según su desempeño en
  el juego. En modo grupo, cada persona entra con su clave y su partida se guarda a su nombre.
- **Puntaje de la Ruta**: 50 por acierto + 100 por sello + 200 si ganas. Cuenta tu mejor
  partida en el ranking. Cada respuesta (preguntas y minijuegos) alimenta las métricas por
  sesión y por mesón.
- **Mesón**: 5 preguntas de su línea temática, 30 s cada una. Acierto = 100 pts + hasta
  50 pts por rapidez + 25 pts por racha de 3 o más. La pista del Dr. C quita dos opciones
  (una vez por ronda) y anula el bono de rapidez de esa pregunta.
- **Tubos**: 3 tubos con 90 % de acierto, 2 con 75 %, 1 con 55 %.
- **Reto del Dr. C**: 12 preguntas mezcladas, 20 s, sin pistas. Se supera con 9 de 12.
- El juego prioriza preguntas no vistas y las que la persona falló antes.
- **Ranking**: suma del mejor puntaje en cada mesón más el mejor reto (repetir no infla
  el puntaje, solo cuenta si mejoras).
- **Sesión dominada**: al menos 2 preguntas distintas de esa sesión acertadas.
- **Panel de la escuela** (`#admin`): colaboradores activos, partidas, acierto global,
  mapa de calor por persona y mesón, preguntas que más cuestan, acierto por sesión del
  cronograma y descarga de CSV (separado por punto y coma, abre directo en Excel).

## Datos y privacidad

Cada persona entra con su nombre y una clave de 4 a 6 números. La clave se convierte en una huella
(SHA-256) y nunca se guarda en texto plano. La foto del avatar es opcional; se recorta y
se guarda pequeña (160×160) en la hoja, y solo la ven quienes tienen el código del equipo. Si alguien olvida su clave, borra su fila en
la pestaña **Jugadores** y la persona se registra de nuevo (sus partidas anteriores quedan
en **Partidas** con el id viejo).

Si se pierde la conexión al terminar una ronda, la partida queda guardada en ese equipo y
se envía sola la próxima vez que la persona abra el juego.
