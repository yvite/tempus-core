# Tempus Core

**Creamos soluciones para problemas de negocios.**

Somos un equipo que crea, automatiza y ordena. Detectamos un problema en la
operación de un negocio y lo convertimos en una herramienta sencilla que
queda funcionando. Trabajamos con inteligencia artificial como parte del
proceso y dejamos todo registrado, ordenado y documentado.

## Qué podemos crear

- **Páginas de reservas** para negocios que trabajan con horarios: el
  cliente elige servicio, día y hora, sin que nadie tenga que contestar
  mensajes todo el día.
- **Menús digitales** para negocios de comida, que se comparten con un
  enlace o un código QR.
- **Catálogos digitales** para vendedores y para locales que venden a
  clientes de otras ciudades o estados.
- **CRMs** para ordenar clientes, seguimiento, ventas y cobranza en un solo
  lugar.
- **Automatizaciones** de tareas repetidas: respuestas, registros,
  recordatorios, reportes y flujos completos de trabajo.
- **Páginas y herramientas a la medida**: captura de datos, bases de datos
  de clientes y negocios, controles, paneles, formularios inteligentes y lo
  que el problema pida.
- **Aplicaciones para Android**: apps para celular con Kotlin, el lenguaje
  oficial de Android, o con Flutter y React Native cuando conviene compartir
  código.
- **Programas para Windows**: aplicaciones de escritorio con C# y .NET, la
  vía nativa de Microsoft, o con Electron y Tauri reutilizando tecnología
  web.
- **Contenido y diseño con inteligencia artificial**: textos, imágenes y
  videos cortos para redes sociales, con revisión humana de cada entrega.
- **Contacto con tus clientes por el canal que convenga**: WhatsApp es una
  opción más, junto con correo, formularios y notificaciones automáticas.

Esto es una muestra. Si un negocio tiene un problema que se repite, hay una
solución que podemos construir.

## Demostraciones en vivo

- Portafolio Tempus: https://portafolio-tempus.vercel.app
- Demo barbería El Corte Fino: https://el-corte-fino.vercel.app
- Demo salón de uñas Tinta Cute: https://tempus-deploy.vercel.app

## Cómo trabajamos

1. **Entender el problema**: qué quita tiempo, ventas u orden hoy.
2. **Diseñar la solución más simple que lo resuelva**: sin funciones de
   relleno, pensada para usarse desde el celular.
3. **Crear y registrar**: código versionado en este repositorio, cambios
   documentados y decisiones explicadas.
4. **Publicar y verificar en vivo**: cada entrega se prueba en su dirección
   real antes de darse por terminada.
5. **Mejorar con datos**: lo que se usa se fortalece; lo que no, se ajusta.

## Tecnología

- **Web**: HTML, CSS y JavaScript, con TypeScript cuando el proyecto crece.
  Páginas ligeras que cargan rápido en cualquier celular, incluso con datos
  limitados.
- **Android**: Kotlin con Jetpack Compose para apps nativas; Dart con
  Flutter o JavaScript/TypeScript con React Native para compartir código.
- **Windows**: C# con .NET y WinUI para programas nativos; Electron o Tauri
  para programas de escritorio con interfaz web.
- **Datos y automatización**: SQL en Supabase, Python y JavaScript para
  procesos, integraciones y flujos automáticos.
- Supabase como base de datos en la nube. La llave pública (anon key) viaja
  en el código del navegador por diseño; la seguridad la aplican las reglas
  de acceso (RLS) de la base de datos. Nunca se publican llaves privadas ni
  contraseñas en este repositorio.
- Vercel para publicar en internet.
- Inteligencia artificial en diseño, contenido, automatización y operación
  diaria, con revisión humana de cada entrega.

## Estructura de este repositorio

```
tempus-core/
├── portafolio/          Página principal de Tempus
│   ├── index.html
│   └── assets/          Imágenes del portafolio
└── demos/
    ├── el-corte-fino/   Demo de barbería, un solo archivo HTML
    └── tinta-cute/      Demo de salón de uñas con agenda en línea
        ├── index.html   Página de reservas del salón
        ├── app.js       Lógica de servicios, días y horarios
        ├── agenda.html  Vista de agenda del negocio
        ├── agenda.js    Lógica de la agenda
        └── img/         Fotos de servicios
```

## Colaborar

Este repositorio es público a manera de portafolio. Si eres programador y
quieres proponer una mejora, abre un Pull Request: revisamos cada cambio
antes de integrarlo, para mantener el código ordenado y entendible.
