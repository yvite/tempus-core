# Tempus Core

**Creamos soluciones para problemas de negocios.**

Tempus Core es una empresa en formación dedicada a crear soluciones digitales
para negocios en general. Detectamos un problema operativo, lo convertimos en
una herramienta sencilla y lo dejamos funcionando: reservas que se agendan
solas, menús que se comparten con un enlace, catálogos que venden sin
depender de una publicación, procesos repetidos que se automatizan.

Trabajamos con inteligencia artificial como parte del proceso de diseño,
desarrollo y operación. Todo lo que construimos queda registrado, ordenado y
documentado, para que cualquier persona del equipo, o un programador que se
sume, entienda qué se hizo, por qué y cómo continuar.

## Qué hacemos

- **Páginas de reservas**: para negocios que trabajan con horarios
  (barberías, salones de belleza, estéticas, uñas, pestañas y más). El
  cliente elige servicio, día y horario; la reserva llega al WhatsApp del
  negocio. $299 MXN al mes, sin instalar nada.
- **Menús digitales** para negocios de comida: platillos, fotos y precios en
  un enlace; el pedido llega armado por WhatsApp. Desde $2,000 MXN.
- **Catálogos para vendedores** de Marketplace y Facebook: todos los
  productos en un solo enlace, con fotos y precios. Desde $2,000 MXN.
- **Catálogos mayoristas** para locales que venden a clientes de otros
  estados: precios de mayoreo, mínimos de compra y dinámica de envío, claros
  desde el primer vistazo. Desde $2,000 MXN.
- **Automatización e inteligencia artificial** aplicadas a problemas reales
  de operación: respuestas, registros, seguimiento y tareas repetidas.

## Demostraciones en vivo

- Portafolio Tempus: https://portafolio-tempus.vercel.app
- Demo barbería El Corte Fino: https://el-corte-fino.vercel.app
- Demo salón de uñas Tinta Cute: https://tempus-deploy.vercel.app

## Cómo trabajamos

1. **Entender el problema**: qué le quita tiempo o ventas al negocio hoy.
2. **Diseñar la solución más simple que lo resuelva**: sin funciones de
   relleno, pensada para usarse desde el celular.
3. **Construir y registrar**: código versionado en este repositorio, cambios
   documentados y decisiones explicadas.
4. **Publicar y verificar en vivo**: cada entrega se prueba en su dirección
   real antes de darse por terminada.
5. **Mejorar con datos**: lo que los clientes usan se fortalece; lo que no,
   se ajusta.

## Tecnología

- HTML, CSS y JavaScript sin frameworks: páginas ligeras que cargan rápido
  en cualquier celular, incluso con datos limitados.
- Supabase como base de datos en la nube: negocios, servicios y reservas.
  La llave pública (anon key) viaja en el código del navegador por diseño;
  la seguridad la aplican las reglas de acceso (RLS) de la base de datos.
  Nunca se publican llaves privadas ni contraseñas en este repositorio.
- Vercel para publicar las páginas en internet.
- WhatsApp como canal de llegada de reservas y pedidos.
- Inteligencia artificial en diseño, contenido, automatización y operación
  diaria, con revisión humana de cada entrega.

## Estructura de este repositorio

```
tempus-core/
├── portafolio/          Página principal de Tempus (oferta, precios, demos)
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

## Cómo funciona una reserva

1. El negocio comparte su enlace en WhatsApp, Facebook, Instagram o Google.
2. El cliente elige servicio, día y horario disponibles.
3. Confirma con su nombre y WhatsApp.
4. La reserva se guarda en la base de datos y el negocio la recibe por
   WhatsApp. Los horarios ocupados dejan de mostrarse.

## Colaborar

Este repositorio es público a manera de portafolio. Si eres programador y
quieres proponer una mejora, abre un Pull Request: revisamos cada cambio
antes de integrarlo, para mantener el código ordenado y entendible.

## Contacto

Yair Vite — WhatsApp: https://wa.me/525649677503
