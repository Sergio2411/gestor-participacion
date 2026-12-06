# 🎓 Gestor de Participación

![Version](https://img.shields.io/badge/version-v1.3.0-6366f1?style=flat-square)
![React](https://img.shields.io/badge/React-19-61dafb?style=flat-square&logo=react)
![Electron](https://img.shields.io/badge/Electron-43-47848f?style=flat-square&logo=electron)
![Firebase](https://img.shields.io/badge/Firebase-Firestore%20%26%20Auth-ffca28?style=flat-square&logo=firebase)
![Vite](https://img.shields.io/badge/Vite-8-646cff?style=flat-square&logo=vite)

Aplicación web y de escritorio (**Electron + React + Express + Firebase**) diseñada para docentes, que permite controlar la asistencia y participación diaria de estudiantes en tiempo real sincronizada con **Google Sheets**, además de incluir una **ruleta interactiva de sorteo** para dinamizar las clases.

---

## ✨ Características Principales

- **📊 Sincronización con Google Sheets:** Conecta múltiples documentos y hojas (grados/secciones) mediante endpoints de Google Apps Script.
- **✅ Registro Rápido de Participación:** Haz clic en cualquier fila de estudiante o en su interruptor para registrar la participación del día en tiempo real, con resaltado visual de quienes ya participaron.
- **🎲 Ruleta / Sorteo de Participación (`v1.3.0`):**
  - Animación tipo ruleta con efectos sonoros (Web Audio API) y confeti.
  - Verificación directa post-sorteo (*¿Participó o no participó?*): si participó, activa y guarda automáticamente su registro en Google Sheets.
  - Exclusión inteligente por ronda para que ningún estudiante se repita hasta completar el ciclo.
  - Estadísticas en vivo y diseño adaptable para escritorio y móviles.
- **⭐ Favoritos y Perfiles:**
  - **Usuarios registrados (Firebase Auth & Firestore):** guarda tus hojas favoritas en la nube y accede desde cualquier dispositivo.
  - **Modo Invitado:** acceso inmediato con favoritos guardados localmente en el navegador.
- **🖥️ Multiplataforma (Web y Escritorio):** Funciona en navegador o empaquetada como aplicación de escritorio con Electron (`AppImage`, `.deb`, `.exe`).
- **🔗 Acceso Compartido:** Soporte para compartir el servidor local en la red o mediante túnel con código QR integrado.

---

## 📸 Capturas de Pantalla

### Pantalla de Acceso (Inicio de Sesión y Modo Invitado)
![Pantalla de acceso](docs/screenshots/login.png)

### Panel Principal (Lista de Estudiantes y Participación)
![Dashboard principal](docs/screenshots/dashboard.png)

### Sorteo Interactivo de Participación
![Modal de sorteo interactivo](docs/screenshots/sorteo.png)

### Historial de Mejoras (Changelog)
![Historial de mejoras](docs/screenshots/changelog.png)

---

## 🛠️ Stack Tecnológico

| Capa | Tecnologías |
| :--- | :--- |
| **Frontend** | React 19, Vite 8, Lucide Icons, QRCode.react, CSS moderno (Glassmorphism) |
| **Backend Local / Proxy** | Node.js, Express 5, CORS, Tunnelmole / Localtunnel |
| **Nube y Autenticación** | Firebase Authentication, Cloud Firestore |
| **Integración Externa** | Google Apps Script (conexión con Google Sheets) |
| **Empaquetado Desktop** | Electron 43, Electron Builder, esbuild |

---

## 🚀 Instalación y Uso

### Requisitos previos
- [Node.js](https://nodejs.org/) (v18 o superior recomendado)
- `npm` o `yarn`

### 1. Clonar e instalar dependencias

```bash
git clone https://github.com/Sergio2411/gestor-participacion.git
cd gestor-participacion
npm install
```

### 2. Ejecutar en modo desarrollo

Inicia simultáneamente el servidor frontend de Vite y el backend local de Express:

```bash
npm run dev
```

### 3. Compilar para producción

```bash
npm run build
```

### 4. Generar instaladores de escritorio (Electron)

```bash
npm run dist
```

Los ejecutables generados (`AppImage`, `deb` en Linux o `nsis` en Windows) se guardarán en la carpeta `dist-electron/`.

---

## 📁 Estructura del Proyecto

```text
├── docs/
│   └── screenshots/        # Capturas de pantalla para la documentación
├── public/                 # Recursos estáticos públicos
├── server/
│   ├── config.json         # Configuración local de endpoints
│   └── index.js            # Servidor Express (proxy a Google Apps Script y servidor estático)
├── src/
│   ├── components/
│   │   ├── AppLogin.jsx    # Pantalla de inicio de sesión y modo invitado
│   │   ├── Changelog.jsx   # Historial de versiones
│   │   ├── Dashboard.jsx   # Selección de documentos, hojas y favoritos
│   │   ├── LoginModal.jsx  # Modal de acceso a ajustes
│   │   ├── Settings.jsx    # Gestión de endpoints
│   │   ├── ShareAccess.jsx # Compartir acceso en red local / QR
│   │   ├── SorteoModal.jsx # Ruleta interactiva de participación
│   │   └── StudentList.jsx # Tabla interactiva de estudiantes
│   ├── App.jsx             # Componente raíz y navegación
│   └── firebase.js         # Configuración de Firebase
├── electron-main.js        # Proceso principal de Electron
├── firebase.json           # Configuración de Firebase Hosting / Firestore
└── package.json            # Scripts y dependencias
```

---

## 📄 Licencia

Este proyecto es de uso educativo y abierto. Puedes adaptarlo libremente para tus clases o institución.
