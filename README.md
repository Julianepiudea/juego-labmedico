# Turno en el laboratorio · Juego de la Escuela de Formación Labmédico 2026

Juego web para que las ~40 personas del equipo demuestren lo aprendido en las 35 sesiones
del cronograma 2026. Cada colaborador crea su avatar, recorre 9 mesones del laboratorio
(uno por línea temática), llena tubos (estrellas) y, al completar 5 mesones, enfrenta el
reto final del Dr. C. La coordinación ve las métricas de todos en el **Panel de la escuela**.

## Estructura

```
index.html            Página del juego
css/styles.css        Estilos
js/config.js          ← Configuración: URL de la hoja, clave del panel, reglas
js/data.js            ← Banco de sesiones y preguntas (editar aquí)
js/avatar.js          Creador de avatares (SVG)
js/store.js           Guardado: hoja de Google o modo local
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
6. Las pestañas **Jugadores** y **Partidas** se crean solas con la primera partida.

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
(SHA-256) y nunca se guarda en texto plano. Si alguien olvida su clave, borra su fila en
la pestaña **Jugadores** y la persona se registra de nuevo (sus partidas anteriores quedan
en **Partidas** con el id viejo).

Si se pierde la conexión al terminar una ronda, la partida queda guardada en ese equipo y
se envía sola la próxima vez que la persona abra el juego.
