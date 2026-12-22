<h1 align="center">Mundo de los Robots</h1>

<p align="center">
  <b>Una ciudad animada donde cada agente de IA de tu computadora se convierte en un robot vecino, en tiempo real.</b>
</p>

<p align="center"><a href="README.md">English</a> · <a href="README.pt-BR.md">Português</a> · <b>Español</b> · <a href="README.fr.md">Français</a></p>

<p align="center">
  <img alt="Node.js 22.12+" src="https://img.shields.io/badge/node-%E2%89%A522.12-5fa04e?logo=node.js&logoColor=white" />
  <img alt="Versión 1.0.0" src="https://img.shields.io/badge/versi%C3%B3n-1.0.0-f2a65a" />
  <img alt="Licencia MIT" src="https://img.shields.io/badge/licencia-MIT-4fa3ff" />
  <img alt="Interfaz en portugués, inglés, español y francés" src="https://img.shields.io/badge/interfaz-PT%20%C2%B7%20EN%20%C2%B7%20ES%20%C2%B7%20FR-a98bff" />
</p>

<p align="center">
  <img src="docs/screenshots/cidade-cartoon.png" width="820" alt="Ciudad Cartoon HD del Mundo de los Robots, con robots de colores trabajando en los edificios y paseando por las calles" />
</p>

---

Dejas Claude Code en un proyecto, Codex en otro, Antigravity en un tercero… y pierdes la noción de quién hace qué. El
**Mundo de los Robots** (Mundo dos Robôs) lo muestra todo en una sola ciudad: cada agente es un robot con color y
cabeza propios, que va a la sala del proyecto cuando trabaja, levanta la mano cuando te necesita y sale a pasear
cuando se detiene.

Todo corre en tu computadora. El Mundo de los Robots solo lee las sesiones que los propios agentes guardan en el
disco; nunca abre archivos de contraseñas, tokens ni credenciales.

## Contenido

- [Qué incluye](#qué-incluye)
- [Agentes compatibles](#agentes-compatibles)
- [Instalación](#instalación)
- [Actualizar](#actualizar)
- [Conectar bots propios](#conectar-bots-propios)
- [Privacidad](#privacidad)
- [Configuración avanzada](#configuración-avanzada)
- [Desarrollo](#desarrollo)
- [Licencia](#licencia)

## Qué incluye

**Tres ciudades y la oficina.** El selector de arriba cambia el mapa:

| Tema | Cómo es |
| --- | --- |
| **Ciudad Cartoon HD** (predeterminada) | Ciudad en dibujo animado, con calles, edificios y vecinos. |
| **Ciudad 2D** | La misma ciudad en pixel art. |
| **Ciudad 3D** | La ciudad en 3D, con cámara libre. |
| **Oficina clásica** | Una sala por proyecto, vista desde arriba. |

<p align="center">
  <img src="docs/screenshots/cidade-2d.png" width="49%" alt="Ciudad 2D en pixel art" />
  <img src="docs/screenshots/cidade-3d.png" width="49%" alt="Ciudad 3D" />
</p>

En las ciudades, cada agente real ocupa el empleo de un vecino. Al hacer clic en un robot, la cámara lo sigue, y al
cambiar de tema sigue al mismo robot.

**Familias arriba.** Los botones `Mundo | Engenhocas | <tus bots>` filtran la pantalla:

- **Mundo:** todos los robots juntos, con una tarjeta de números por familia.
- **Engenhocas** ("artilugios"): los agentes de programación (Claude Code, Codex, Antigravity…).
- **Bots propios:** cada bot conectado recibe su botón y su edificio (por ejemplo, el "Imperio de Geralt", un bot de
  WhatsApp con un equipo de robots, uno por parte del bot).

**Tarjeta del agente.** Al hacer clic en un robot: qué está haciendo ahora, la carpeta, el modelo, los subagentes, la
última herramienta usada y cuánto tiempo lleva en la tarea.

<p align="center">
  <img src="docs/screenshots/cartao-agente.png" width="420" alt="Tarjeta de un agente con la actividad actual, la carpeta, el modelo y los subagentes" />
</p>

**Panel.** Lista lateral de robots con búsqueda, línea de actividad, uso de las cuentas de Claude Code (sesión de 5
horas y semana), notificaciones cuando un agente te necesita, Tour (la cámara pasa de robot en robot) y modo
visitante.

<p align="center">
  <img src="docs/screenshots/painel.png" width="820" alt="Panel con la lista de robots, la actividad y el uso de las cuentas" />
</p>

**Modo visitante.** En **Configuración**, cada familia puede quedar como "Los visitantes ven" o "Solo tú ves". Puedes
enviar enlaces personales (`?convite=`) que muestran una sola familia y se pueden cancelar en cualquier momento.

## Agentes compatibles

Cada agente se detecta solo, sin configurar nada, a partir de los archivos de sesión que él mismo guarda. Los
subagentes aparecen con la cabeza pequeña, en el color del agente principal.

| Agente | Color | De dónde lee el Mundo de los Robots | Desactivar |
| --- | --- | --- | --- |
| Claude Code | ![#F2A65A](https://img.shields.io/badge/-F2A65A-F2A65A) naranja | sesiones y transcripts de cada cuenta (`~/.claude*`) | — |
| Codex | ![#5FD3B0](https://img.shields.io/badge/-5FD3B0-5FD3B0) menta | sesiones de Codex (`~/.codex*`) | `HABBLAUD_CODEX=0` |
| Antigravity | ![#A98BFF](https://img.shields.io/badge/-A98BFF-A98BFF) lavanda | `~/.gemini/antigravity*/conversations` | `HABBLAUD_ANTIGRAVITY=0` |
| Grok Build | ![#A98BFF](https://img.shields.io/badge/-A98BFF-A98BFF) lavanda | sesiones de Grok (`~/.grok*`) | `HABBLAUD_GROK=0` |
| OpenCode | ![#4FA3FF](https://img.shields.io/badge/-4FA3FF-4FA3FF) azul | `~/.local/share/opencode/opencode.db` | `HABBLAUD_OPENCODE_LOCAL=0` |
| Kilo Code | ![#F5D547](https://img.shields.io/badge/-F5D547-F5D547) amarillo | `~/.local/share/kilo/kilo.db` | `HABBLAUD_KILO=0` |
| Cline | ![#EDEFF5](https://img.shields.io/badge/-EDEFF5-EDEFF5) blanco | `~/.cline/data/db/sessions.db` (Cline 4+) y el globalStorage del editor | `HABBLAUD_CLINE=0` |
| Roo Code | ![#FF6FB5](https://img.shields.io/badge/-FF6FB5-FF6FB5) rosa | tareas en el globalStorage de VS Code, Cursor, Windsurf y VSCodium | `HABBLAUD_ROO=0` |
| GitHub Copilot CLI | ![#A3E635](https://img.shields.io/badge/-A3E635-A3E635) verde lima | `~/.copilot/session-state/<id>/events.jsonl` | `HABBLAUD_COPILOT=0` |
| Hermes | ![#E5484D](https://img.shields.io/badge/-E5484D-E5484D) rojo | `state.db` (solo las tablas `sessions` y `messages`) | `HABBLAUD_HERMES=0` |
| Kiro | ![#C04CF0](https://img.shields.io/badge/-C04CF0-C04CF0) magenta | `data.sqlite3` (solo la tabla `conversations_v2`) | `HABBLAUD_KIRO=0` |
| DeepSeek Harness | ![#5B6CFF](https://img.shields.io/badge/-5B6CFF-5B6CFF) añil | `~/.dsh/sessions` | `HABBLAUD_DSH=0` |
| Ayudante / subagente | ![#9DB3C6](https://img.shields.io/badge/-9DB3C6-9DB3C6) gris | — | — |

Los colores y las cabezas están en una sola tabla, [`shared/visual-agentes.ts`](shared/visual-agentes.ts).

Otras herramientas pueden entrar enviando eventos a `POST /api/external/events` (hay un ejemplo de línea de comandos
en `scripts/agent-event.mjs`).

## Instalación

**Requisitos:** Windows 10/11, macOS o Linux; **Node.js 22.12 o más reciente** y npm; Git.

```bash
git clone https://github.com/Naoriky-VFX/worldofrobots.git
cd worldofrobots
npm ci
npm run build
npm start
```

Abre **http://localhost:4747** (el puerto predeterminado; para cambiarlo, usa `HABBLAUD_PORT`). Después, abre
cualquier agente compatible en un proyecto y mira llegar a su robot.

**Opcional:**

- `npm run mod:install`: instala el plugin de Claude Code que envía el uso de las cuentas (5 horas y semana) y muestra,
  debajo del prompt, quién te está esperando. `npm run mod:uninstall` lo quita.
- `npm run codex:install`: activa los eventos de Codex en tiempo real (quién te necesita, fin de turno). Después,
  aprueba los hooks nuevos dentro de Codex, en `/hooks`.
- `npm run docker:up`: lo ejecuta en Docker, reiniciándose junto con Docker. En el contenedor solo entran Claude Code y
  Codex; para los demás agentes, usa el modo Node de arriba.
- **Windows, siempre encendido:** `servico-mundo-dos-robos.bat` levanta el servidor en el puerto 4748, con los datos en
  `%USERPROFILE%\.mundo-dos-robos`, y lo vuelve a levantar si se cae. Pon un acceso directo en la carpeta Inicio.
- **Linux y WSL:** `npm run service:install` lo instala como servicio del usuario.

## Actualizar

**Desde el propio Mundo de los Robots:** en **Configuración › Acerca de**, el botón **Actualizar ahora** descarga la
versión más reciente de nuestro GitHub ([Naoriky-VFX/worldofrobots](https://github.com/Naoriky-VFX/worldofrobots)) y
reinicia.

**Desde la línea de comandos:**

```bash
git pull
npm ci
npm run build
```

Luego reinicia el servidor (`npm start` o el servicio). Lo que trajo cada versión está en
[`CHANGELOG.md`](CHANGELOG.md).

## Conectar bots propios

Cualquier bot (de WhatsApp, Discord, atención al cliente…) puede entrar al mundo con un edificio y un equipo de
robots, uno por parte del bot. Son solo dos llamadas HTTP, hechas **desde la misma computadora**:

1. **Hola** (`POST /api/bots/ola`): presenta el bot (nombre, color, quién lo ve) y el equipo (nombre, función y objeto
   de cada robot). Envíalo al arrancar y cada 60 segundos; también es la señal de vida.
2. **Evento** (`POST /api/bots/evento`): dice qué está haciendo una parte: `trabalhando` (trabajando), `parado`
   (parado) o `erro` (error), con una etiqueta genérica opcional ("buscó", "calculó la simulación").

```json
{ "bot": "financeiro", "robo": "pre-analise", "evento": "trabalhando", "rotulo": "calculou a simulação" }
```

Sin hola ni evento durante 3 minutos, el bot se da por apagado: sus robots se van y el botón queda gris. Los bots
marcados como `"visivel": "dono"` (lo predeterminado) solo los ves tú.

**Regla de privacidad:** el bot envía solo etiquetas genéricas, nunca texto de conversación, nombres, teléfonos,
documentos ni montos. La guía completa, con todos los campos y objetos, está en
[`docs/CONECTOR-DE-BOTS.md`](docs/CONECTOR-DE-BOTS.md) (en portugués). `HABBLAUD_BOTS=0` desactiva el conector.

## Privacidad

- **Todo local.** Por defecto, el servidor solo acepta conexiones de la misma computadora. Sin telemetría ni cuenta.
- **Solo lectura.** Los detectores leen las sesiones y las herramientas usadas; nunca abren archivos de credenciales
  (`auth.json`, `.env`, `secrets.json`, `.credentials.yaml`, tablas de cuenta) y nunca escriben en las carpetas de los
  agentes.
- **Secretos enmascarados.** Tokens y contraseñas con formato conocido se convierten en `***` antes de llegar a la
  pantalla.
- **Los visitantes ven menos.** El puerto de visitantes (`HABBLAUD_PUBLICO_PORTA`) es de solo lectura y siempre
  filtrado: sin correos, carpetas, uso de cuentas ni detalles. Terminal, mensajes, aprobaciones y Nuevo agente existen
  solo para el dueño, desde la misma computadora.
- **La única llamada hacia afuera** es la comprobación de nueva versión en GitHub (cada 6 horas, sin enviar nada sobre
  las sesiones). `HABBLAUD_UPDATE_CHECK=0` la desactiva.

## Configuración avanzada

Todo funciona sin configurar nada. Si lo necesitas, usa variables de entorno:

| Variable | Predeterminado | Para qué |
| --- | --- | --- |
| `HABBLAUD_PORT` | `4747` | Puerto del servidor. |
| `HABBLAUD_HOST` | `127.0.0.1` | Interfaz donde escucha el servidor. Fuera de la computadora local, terminal y mensajes quedan apagados. |
| `HABBLAUD_DATA_DIR` | `~/.habblaud` | Dónde guarda sus datos el Mundo de los Robots (nombres, salas, línea de tiempo). |
| `HABBLAUD_CLAUDE_DIRS` | detección automática | Carpetas de las cuentas de Claude Code, separadas por comas. |
| `HABBLAUD_CODEX_DIRS` | detección automática | Carpetas de Codex, separadas por comas. |
| `HABBLAUD_ACCOUNTS` | — | JSON para dar nombre, letra o color a cada cuenta. |
| `HABBLAUD_LANG` | idioma del sistema | Idioma de los textos del servidor: `pt-BR`, `en`, `es` o `fr`. |
| `HABBLAUD_BOTS` | activado | `0` desactiva el conector de bots. |
| `HABBLAUD_GERALT` / `HABBLAUD_GERALT_URL` | activado / `http://127.0.0.1:8765` | Adaptador del bot Geralt. |
| `HABBLAUD_EXTERNAL` / `HABBLAUD_EXTERNAL_TTL` | activado / `30` | Eventos de herramientas externas y minutos hasta que el robot se va solo. |
| `HABBLAUD_PUBLICO_PORTA` | desactivado | Activa el puerto de visitantes (p. ej. `4749`). |
| `HABBLAUD_PUBLICO_HOST` / `HABBLAUD_PUBLICO_URL` | `127.0.0.1` / — | Dónde escucha el puerto de visitantes y la dirección pública usada en los enlaces. |
| `HABBLAUD_TERMINAL` | activado (solo local) | `0` desactiva terminal, mensajes y editor de personaje. |
| `HABBLAUD_PTY` | desactivado | `1` activa la terminal interactiva y Nuevo agente. |
| `HABBLAUD_PUSH` | activado | `0` desactiva las notificaciones. |
| `HABBLAUD_TIMELINE` | activado | `0` deja de grabar la línea de tiempo del día. |
| `HABBLAUD_UPDATE_CHECK` | activado | `0` desactiva la comprobación de nueva versión. |
| `HABBLAUD_OPENCODE_URL` | desactivado | Dirección de un `opencode serve`, para leer OpenCode en vivo desde su servidor. |
| `HABBLAUD_DEMO` | desactivado | `1` abre con robots de demostración. |

## Desarrollo

```bash
npm run dev           # servidor con recarga automática
npm run dev:client    # interfaz (Vite)
npm test              # pruebas (Vitest)
npm run typecheck     # tipos
npm run i18n:check    # textos en los 4 idiomas
```

La ciudad está en `cidade/` y se arma con `npm run build:cidade`. Nuevas versiones: sube la versión en `package.json`,
escribe su sección en `CHANGELOG.md` y ejecuta `npm run release`.

## Licencia

[MIT](LICENSE). Este proyecto no está afiliado a Anthropic, OpenAI, Google, GitHub ni a ninguno de los demás
fabricantes de agentes citados; los nombres son marcas de sus dueños y aparecen aquí solo para decir con qué funciona
el Mundo de los Robots.

---

<sub>Basado inicialmente en [Habblaud](https://github.com/marmottajr/habblaud), de Márcio Junior (MIT).</sub>
