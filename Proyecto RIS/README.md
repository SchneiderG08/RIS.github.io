# RIS — Reciclabe Intelligence System

Página web de presentación minimalista y moderna para el proyecto **RIS (Reciclabe Intelligence System)**, diseñada con la paleta oficial de marca (verde bosque, verde brillante, amarillo dorado, blanco y negro/gris oscuro) y motivos inspirados en su logotipo (hoja verde, trazos de circuito dorado, nodos circulares y arco incompleto verde-amarillo-gris).

---

## Estructura de archivos

```text
Proyecto RIS/
├── app.py                   # Servidor web ligero en Python (Flask) y API JSON
├── requirements.txt         # Dependencias de Python
├── README.md                # Documentación técnica y guía de ejecución
├── templates/
│   └── index.html           # Interfaz HTML principal (Home, Escáner, Flujo y Categorías)
└── static/
    ├── css/
    │   └── styles.css       # Estilos minimalistas, animaciones suaves y diseño responsivo
    ├── js/
    │   └── main.js          # Lógica del sidebar, pop-ups, API y constante ESCANER_URL
    └── img/
        └── RIS - Reciclabe Intelligence System.png   # (Ubicar aquí el logotipo oficial)
```

---

## Requisitos y dependencias

- **Python 3.9 o superior**
- **Flask** (`>=3.0.0`), definido en `requirements.txt` *(opcional: si Flask no está instalado en el entorno, `app.py` inicia automáticamente un servidor HTTP nativo con la librería estándar de Python sin requerir instalaciones adicionales).*

> No se utilizan librerías externas en el frontend (HTML, CSS y JavaScript puro) para mantener el rendimiento alto y evitar dependencias innecesarias.

---

## Ubicación del logotipo

Copia el archivo `RIS - Reciclabe Intelligence System.png` dentro de `static/img/` (o en la carpeta raíz `Proyecto RIS/`). El servidor `app.py` busca el archivo automáticamente en ambas rutas a través del endpoint `/media/logo`.

Si el archivo aún no está presente, la página mostrará de forma automática un emblema vectorial de respaldo para no romper el diseño visual.

---

## Cómo activar el botón del escáner (GitHub)

1. Abre `static/js/main.js`.
2. Ubica la constante al inicio del archivo:

   ```javascript
   // Reemplazar por el enlace del repositorio o escáner de GitHub
   const ESCANER_URL = "";
   ```

3. Coloca dentro de las comillas el enlace real del escáner en GitHub, por ejemplo:

   ```javascript
   const ESCANER_URL = "https://github.com/equipo-ris/escaner-ris";
   ```

En `templates/index.html`, el botón principal (`#btn-escaner`) mantiene `href=""` y se sincroniza automáticamente con `ESCANER_URL` al cargar la página. Si `ESCANER_URL` permanece vacío, al hacer clic se mostrará una ventana emergente informando que falta configurar la URL.

---

## Cómo ejecutar el proyecto

1. **Crear y activar un entorno virtual (opcional pero recomendado):**

   En Windows (PowerShell):
   ```powershell
   python -m venv .venv
   .\.venv\Scripts\Activate.ps1
   ```

2. **Instalar dependencias:**

   ```powershell
   pip install -r requirements.txt
   ```

3. **Iniciar el servidor Flask:**

   ```powershell
   python app.py
   ```

4. **Abrir en el navegador:**

   Ingresa a `http://127.0.0.1:5000`
