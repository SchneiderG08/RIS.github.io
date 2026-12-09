"""
Servidor web ligero para la página de presentación de RIS
(Reciclabe Intelligence System).

Responsabilidades principales:
1. Servir la interfaz principal (`templates/index.html`) y sus recursos estáticos.
2. Resolver de forma flexible la ubicación del logotipo oficial
   (`RIS - Reciclabe Intelligence System.png`) ya sea en `static/img/` o en la
   raíz del proyecto.
3. Exponer endpoints JSON ligeros (`/api/estado` y `/api/categorias`) con la
   información base de clasificación inteligente del sistema RIS.

Compatibilidad:
- Utiliza Flask si está instalado en el entorno Python.
- Si Flask no está instalado, activa automáticamente un servidor HTTP nativo de
  la librería estándar de Python (`http.server`) sin requerir instalaciones extra.
"""

from http import HTTPStatus
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
import json
import mimetypes
from pathlib import Path
from typing import Dict, List, Optional
from urllib.parse import unquote, urlparse

try:
    from flask import Flask, Response, abort, jsonify, render_template, send_from_directory

    FLASK_DISPONIBLE = True
except ModuleNotFoundError:
    FLASK_DISPONIBLE = False

# Rutas base del proyecto calculadas respecto a este archivo
BASE_DIR: Path = Path(__file__).resolve().parent
TEMPLATES_DIR: Path = BASE_DIR / "templates"
STATIC_DIR: Path = BASE_DIR / "static"
STATIC_IMG_DIR: Path = STATIC_DIR / "img"
LOGO_FILENAME: str = "RIS - Reciclabe Intelligence System.png"

HOST_DEFAULT: str = "127.0.0.1"
PORT_DEFAULT: int = 5000


def obtener_categorias_reciclaje() -> List[Dict[str, str]]:
    """
    Retorna el catálogo base de categorías de reciclaje manejadas por RIS.

    Returns:
        Lista de diccionarios con identificador, nombre, color de referencia,
        ejemplos de residuos y recomendación de disposición.
    """
    return [
        {
            "id": "aprovechables",
            "nombre": "Residuos Aprovechables",
            "subtitulo": "Plástico PET, cartón limpio, papel y vidrio",
            "indicador": "verde-brillante",
            "ejemplos": "Botellas plásticas, envases limpios, hojas de papel, cajas plegadas.",
            "accion": "Entregar limpios y secos para maximizar su recuperación industrial.",
        },
        {
            "id": "organicos",
            "nombre": "Orgánicos Biodegradables",
            "subtitulo": "Restos vegetales y materia compostable",
            "indicador": "verde-bosque",
            "ejemplos": "Cáscaras de fruta, restos de café, podas de jardín y residuos agrícolas.",
            "accion": "Canalizar hacia compostaje o aprovechamiento biológico controlado.",
        },
        {
            "id": "tecnologicos",
            "nombre": "Componentes y Metales",
            "subtitulo": "Aluminio, latas y residuos electrónicos ligeros",
            "indicador": "dorado",
            "ejemplos": "Latas de aluminio, cables en desuso, placas electrónicas pequeñas.",
            "accion": "Separar en puntos especializados para evitar contaminación y recuperar metales.",
        },
        {
            "id": "no-aprovechables",
            "nombre": "No Aprovechables",
            "subtitulo": "Materiales con contaminación o mezcla compleja",
            "indicador": "gris-oscuro",
            "ejemplos": "Servilletas usadas, empaques impregnados de grasa, residuos sanitarios.",
            "accion": "Disponer de forma aislada para no contaminar el lote reciclable.",
        },
    ]


def buscar_ruta_logo() -> Optional[Path]:
    """
    Localiza el archivo del logotipo oficial del proyecto.

    Busca primero en `static/img/` y luego en la carpeta raíz del proyecto,
    facilitando su carga sin importar dónde el usuario ubique la imagen.

    Returns:
        Objeto Path si el archivo existe; None en caso contrario.
    """
    posibles_rutas = [
        STATIC_IMG_DIR / LOGO_FILENAME,
        BASE_DIR / LOGO_FILENAME,
    ]
    for ruta in posibles_rutas:
        if ruta.is_file():
            return ruta
    return None


def construir_estado_sistema(motor: str) -> Dict[str, object]:
    """Construye el diccionario de respuesta para el endpoint `/api/estado`."""
    return {
        "proyecto": "RIS - Reciclabe Intelligence System",
        "estado": "activo",
        "motor": motor,
        "logo_detectado": buscar_ruta_logo() is not None,
    }


def construir_respuesta_categorias() -> Dict[str, object]:
    """Construye el diccionario de respuesta para el endpoint `/api/categorias`."""
    categorias = obtener_categorias_reciclaje()
    return {
        "total": len(categorias),
        "categorias": categorias,
    }


# ----------------------------------------------------------------------------
# MODO 1: APLICACIÓN FLASK (cuando Flask está instalado)
# ----------------------------------------------------------------------------
if FLASK_DISPONIBLE:
    app = Flask(
        __name__,
        template_folder="templates",
        static_folder="static",
    )

    @app.route("/")
    def inicio() -> str:
        """Renderiza la página principal de presentación del proyecto RIS."""
        return render_template("index.html")

    @app.route("/media/logo")
    def servir_logo() -> "Response":
        """Sirve el logotipo oficial desde `static/img/` o desde la raíz."""
        ruta_logo = buscar_ruta_logo()
        if ruta_logo is None:
            abort(404, description="Logotipo no encontrado en el directorio del proyecto.")
        return send_from_directory(ruta_logo.parent, ruta_logo.name)

    @app.route("/api/estado")
    def estado_sistema() -> "Response":
        """Endpoint de diagnóstico para comprobar que el servidor RIS está activo."""
        return jsonify(construir_estado_sistema("Flask"))

    @app.route("/api/categorias")
    def listar_categorias() -> "Response":
        """Expone las categorías de clasificación inteligente para la interfaz web."""
        return jsonify(construir_respuesta_categorias())


# ----------------------------------------------------------------------------
# MODO 2: SERVIDOR NATIVO PYTHON (respaldo automático si falta Flask)
# ----------------------------------------------------------------------------
class RISHttpHandler(BaseHTTPRequestHandler):
    """
    Manejador HTTP de respaldo basado en la librería estándar de Python.
    Replica exactamente las rutas y respuestas de la aplicación Flask.
    """

    def _enviar_bytes(self, codigo: int, contenido: bytes, content_type: str) -> None:
        """Envía una respuesta HTTP binaria con encabezados estándar."""
        self.send_response(codigo)
        self.send_header("Content-Type", content_type)
        self.send_header("Content-Length", str(len(contenido)))
        self.end_headers()
        self.wfile.write(contenido)

    def _enviar_json(self, datos: Dict[str, object], codigo: int = HTTPStatus.OK) -> None:
        """Serializa un diccionario a JSON UTF-8 y lo envía al cliente."""
        cuerpo = json.dumps(datos, ensure_ascii=False).encode("utf-8")
        self._enviar_bytes(codigo, cuerpo, "application/json; charset=utf-8")

    def _servir_archivo(self, ruta: Path) -> None:
        """Lee y sirve un archivo local protegiendo contra rutas fuera del directorio."""
        if not ruta.is_file():
            self._enviar_bytes(
                HTTPStatus.NOT_FOUND,
                b"Archivo no encontrado",
                "text/plain; charset=utf-8",
            )
            return

        tipo_mime, _ = mimetypes.guess_type(str(ruta))
        if ruta.suffix == ".css":
            tipo_mime = "text/css; charset=utf-8"
        elif ruta.suffix == ".js":
            tipo_mime = "application/javascript; charset=utf-8"
        elif ruta.suffix == ".html":
            tipo_mime = "text/html; charset=utf-8"
        elif not tipo_mime:
            tipo_mime = "application/octet-stream"

        self._enviar_bytes(HTTPStatus.OK, ruta.read_bytes(), tipo_mime)

    def do_GET(self) -> None:
        """Enruta peticiones GET hacia la vista principal, estáticos, logo y API."""
        ruta_url = unquote(urlparse(self.path).path)

        if ruta_url == "/":
            self._servir_archivo(TEMPLATES_DIR / "index.html")
            return

        if ruta_url == "/media/logo":
            ruta_logo = buscar_ruta_logo()
            if ruta_logo is None:
                self._enviar_bytes(
                    HTTPStatus.NOT_FOUND,
                    b"Logotipo no encontrado",
                    "text/plain; charset=utf-8",
                )
                return
            self._servir_archivo(ruta_logo)
            return

        if ruta_url == "/api/estado":
            self._enviar_json(construir_estado_sistema("Python http.server"))
            return

        if ruta_url == "/api/categorias":
            self._enviar_json(construir_respuesta_categorias())
            return

        if ruta_url.startswith("/static/"):
            relativa = ruta_url.removeprefix("/static/").lstrip("/")
            destino = (STATIC_DIR / relativa).resolve()
            # Evita traversal fuera de static/
            if STATIC_DIR.resolve() not in destino.parents and destino != STATIC_DIR.resolve():
                self._enviar_bytes(
                    HTTPStatus.FORBIDDEN,
                    b"Acceso denegado",
                    "text/plain; charset=utf-8",
                )
                return
            self._servir_archivo(destino)
            return

        self._enviar_bytes(
            HTTPStatus.NOT_FOUND,
            b"Ruta no encontrada",
            "text/plain; charset=utf-8",
        )


def ejecutar_servidor() -> None:
    """Inicia el servidor usando Flask si está disponible, o http.server como respaldo."""
    if FLASK_DISPONIBLE:
        print(f"Iniciando servidor RIS con Flask en http://{HOST_DEFAULT}:{PORT_DEFAULT}")
        app.run(host=HOST_DEFAULT, port=PORT_DEFAULT, debug=True)
        return

    print(
        "Aviso: Flask no esta instalado en este entorno; "
        "iniciando servidor nativo de Python."
    )
    print(f"Servidor RIS activo en http://{HOST_DEFAULT}:{PORT_DEFAULT}")
    print("Presiona Ctrl+C para detenerlo.")

    servidor = ThreadingHTTPServer((HOST_DEFAULT, PORT_DEFAULT), RISHttpHandler)
    try:
        servidor.serve_forever()
    except KeyboardInterrupt:
        print("\nServidor RIS detenido.")
    finally:
        servidor.server_close()


if __name__ == "__main__":
    ejecutar_servidor()
