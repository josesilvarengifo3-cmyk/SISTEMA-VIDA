# VIDA 4.0

Aplicación personal para registrar entrenamiento en casa y fútbol, alimentación, enfoque y progreso.

## Archivos
- `index.html`: estructura de la aplicación.
- `styles.css`: diseño adaptable a celulares.
- `app.js`: funciones y almacenamiento local automático.
- `manifest.json`: configuración básica de instalación como aplicación web.
- `sw.js`: caché básica para uso offline después de la primera carga.

## Cómo probar
Abre `index.html` en un navegador. Para probar las funciones PWA/offline y el service worker, publica el proyecto en GitHub Pages o usa un servidor local.

## Datos y privacidad
Los registros se guardan en `localStorage` del navegador del dispositivo. No se envían a un servidor. Si borras los datos del navegador, puedes perder los registros; usa el botón de copia de seguridad para exportar e importar un archivo JSON.

## Publicar en GitHub Pages
1. Crea un repositorio en GitHub.
2. Sube todos los archivos de esta carpeta manteniendo sus nombres.
3. En Settings → Pages, selecciona la rama principal y la carpeta raíz.
4. Guarda y abre la URL que GitHub Pages te proporcione.

## Nota
VIDA 4.0 es un organizador de hábitos y registros, no una herramienta médica ni un plan nutricional personalizado.


## Plan diario automático
La aplicación muestra un menú económico de desayuno, almuerzo y cena, además de una programación semanal de movimiento moderado. Puedes marcar cada parte como completada; las marcas se guardan localmente por día. El menú es orientativo y flexible, no una dieta médica ni restrictiva.
