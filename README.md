# AgroControl Lab Pro - Semana 9

## 1. Proposito del proyecto

Este proyecto es una mini aplicacion web para gestionar actividades de una finca o comunidad rural.

Permite:

- Registrar actividades productivas.
- Registrar gastos de la finca.
- Validar los datos antes de guardarlos.
- Guardar la informacion en el navegador usando `localStorage`.
- Mostrar metricas de total de actividades, produccion, gastos y ultimo registro.
- Consultar, filtrar, exportar y eliminar registros.
- Visualizar actividades por tipo en un grafico.

---

## 2. Mejora aplicada

La mejora principal agregada fue una seccion independiente para registrar gastos.

Antes, los gastos solo se podian registrar desde el formulario general seleccionando el tipo `Gasto`. Ahora la pagina tiene una parte especifica llamada **Registro de gastos de la finca**, con campos mas claros para este uso.

Campos del nuevo formulario:

| Campo | Para que sirve |
|---|---|
| Concepto del gasto | Nombre o descripcion corta del gasto. |
| Valor | Dinero gastado en pesos. |
| Categoria | Tipo de gasto: insumos, transporte, mano de obra, servicios o mantenimiento. |
| Fecha | Dia en que se hizo el gasto. |
| Responsable | Persona que registra o realizo el gasto. |
| Observacion | Detalle opcional. |

Cuando se guarda un gasto:

- Se registra como tipo `gasto`.
- La unidad queda como `pesos`.
- Aparece en la tabla de registros.
- Se suma automaticamente en la tarjeta **Gastos** del dashboard.
- Tambien queda guardado en `localStorage`.

---

## 3. Cambios visuales realizados

Se eliminaron estas partes de la interfaz:

- La tarjeta del encabezado que decia **Sistema listo**.
- El boton **Abrir diagnostico**.
- La seccion **Centro de diagnostico** con sus botones de DevTools.

Estos cambios se hicieron para que la pagina quedara mas limpia y enfocada en el registro de actividades y gastos.

---

## 4. Errores encontrados y corregidos

Durante la actualizacion aparecieron errores relacionados con elementos que fueron eliminados del HTML.

### Error 1: tarjeta "Sistema listo" eliminada

Se borro del `index.html` la tarjeta que tenia estos elementos:

```html
systemStatusDot
systemStatusTitle
systemStatusText
```

Pero el archivo `js/ui.js` todavia intentaba actualizar esos elementos con la funcion `setSystemStatus()`.

Correccion aplicada:

```js
function setSystemStatus(type, title, text) {
  if (!elements.statusDot || !elements.statusTitle || !elements.statusText) return;

  elements.statusDot.className = "status-dot";
  if (type !== "ok") elements.statusDot.classList.add(type);
  elements.statusTitle.textContent = title;
  elements.statusText.textContent = text;
}
```

Con esto, si esos elementos no existen, JavaScript no genera error.

### Error 2: botones del diagnostico eliminados

Se elimino la seccion **Centro de diagnostico**, pero `js/app.js` seguia buscando botones como:

```js
btnSystemCheck
btnConsoleTable
btnValidationTest
btnLocalStorage
btnControlledError
```

Eso podia causar errores porque los botones ya no estaban en el HTML.

Correccion aplicada:

- Se quitaron los `addEventListener` de esos botones en `js/app.js`.
- Se elimino el boton **Abrir diagnostico** del encabezado.

### Verificacion

Se reviso la sintaxis de los archivos modificados con:

```bash
node --check js/app.js
node --check js/ui.js
node --check js/validators.js
```

Resultado: los archivos quedaron sin errores de sintaxis.

---

## 5. Estructura del proyecto

```txt
semana-9-mejora/
├── index.html
├── README.md
├── css/
│   ├── styles.css
│   └── responsive.css
├── js/
│   ├── app.js
│   ├── config.js
│   ├── database.js
│   ├── validators.js
│   ├── ui.js
│   ├── charts.js
│   ├── debug-panel.js
│   └── seed-data.js
├── data/
│   └── sample-data.json
├── evidencias/
│   └── .gitkeep
├── .vscode/
│   └── settings.json
├── .gitignore
└── LICENSE
```

---

## 6. Funcion de cada archivo principal

| Archivo | Funcion |
|---|---|
| `index.html` | Contiene la estructura visual de la pagina. |
| `css/styles.css` | Define colores, botones, tarjetas, formularios, tabla y estilos generales. |
| `css/responsive.css` | Ajusta la pagina para celular, tableta y computador. |
| `js/app.js` | Conecta eventos de formularios, botones, filtros y acciones principales. |
| `js/ui.js` | Actualiza la tabla, metricas, formularios y pantalla. |
| `js/validators.js` | Valida actividades y gastos antes de guardar. |
| `js/database.js` | Guarda, lee, elimina y exporta registros usando `localStorage`. |
| `js/charts.js` | Dibuja el grafico de actividades por tipo. |
| `js/config.js` | Guarda configuraciones generales. |
| `js/seed-data.js` | Carga datos de prueba. |
| `js/debug-panel.js` | Queda en el proyecto, pero la seccion visual de diagnostico fue retirada. |

---

## 7. Como ejecutar el proyecto

1. Abrir la carpeta del proyecto en Visual Studio Code.
2. Abrir el archivo `index.html`.
3. Ejecutarlo con la extension **Live Server**.
4. Verificar que la pagina cargue correctamente en el navegador.

Direccion esperada:

```txt
http://127.0.0.1:5501/index.html
```

---

## 8. Pruebas recomendadas

### Prueba de actividad

Registrar una actividad productiva con datos validos:

| Campo | Ejemplo |
|---|---|
| Tipo | Produccion de leche |
| Nombre | Ordeno tarde |
| Cantidad | 28 |
| Unidad | Litros |
| Fecha | Fecha actual |
| Responsable | Ana |
| Observacion | Produccion registrada correctamente |

Resultado esperado:

- El registro aparece en la tabla.
- El dashboard se actualiza.
- El grafico se actualiza.
- El dato permanece despues de recargar la pagina.

### Prueba de gastos

Registrar un gasto con datos validos:

| Campo | Ejemplo |
|---|---|
| Concepto | Compra de concentrado |
| Valor | 85000 |
| Categoria | Insumos |
| Fecha | Fecha actual |
| Responsable | Carlos |
| Observacion | Compra para alimentacion |

Resultado esperado:

- El gasto aparece en la tabla.
- La tarjeta **Gastos** aumenta.
- El gasto queda guardado en `localStorage`.

### Pruebas de validacion

| Caso | Resultado esperado |
|---|---|
| Campos vacios | Muestra mensajes de error. |
| Cantidad o valor en cero | El sistema rechaza el registro. |
| Fecha futura | El sistema muestra error. |
| Responsable con menos de 3 caracteres | El sistema muestra error. |
| Leche en kilos | El sistema pide litros. |
| Gasto en litros desde el formulario general | El sistema pide pesos. |

---

## 9. Evidencias sugeridas

Guardar capturas en la carpeta `evidencias/`.

Capturas recomendadas:

```txt
01-vscode-abierto.png
02-live-server.png
03-pagina-inicial.png
04-formulario-actividad.png
05-formulario-gastos.png
06-gasto-guardado.png
07-dashboard-actualizado.png
08-tabla-registros.png
09-validacion-error.png
10-localstorage.png
11-mejora-final.png
```

---

## 10. Checklist de entrega

### Ejecucion

- [ ] Abri el proyecto en VS Code.
- [ ] Ejecute el proyecto con Live Server.
- [ ] La pagina carga correctamente.
- [ ] La consola no muestra errores criticos al iniciar.

### Funcionalidad

- [ ] Registre una actividad valida.
- [ ] Registre un gasto valido.
- [ ] Los datos aparecen en la tabla.
- [ ] El dashboard se actualiza.
- [ ] El grafico se actualiza.
- [ ] Los datos permanecen despues de recargar.

### Validaciones

- [ ] Probe campos vacios.
- [ ] Probe cantidad o valor en cero.
- [ ] Probe fecha futura.
- [ ] Probe responsable con menos de 3 caracteres.
- [ ] Probe combinaciones incorrectas de tipo y unidad.

### Entrega

- [ ] Guarde capturas en la carpeta `evidencias`.
- [ ] Documente la mejora aplicada.
- [ ] Documente los errores corregidos.
- [ ] Subi el proyecto a GitHub o lo entregue comprimido.

---

## 11. Resumen final

La version actual del proyecto queda enfocada en dos funciones principales:

1. Registrar actividades productivas.
2. Registrar gastos de la finca.

Tambien se limpiaron partes que ya no se necesitaban y se corrigieron errores de JavaScript causados por elementos eliminados del HTML.
