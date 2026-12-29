# Tempus Core

Soluciones digitales para negocios y pymes. El núcleo digital de tu negocio.

Tempus Core es la plataforma de Yair Vite para negocios que quieren crecer con
tecnología sencilla: páginas de reservas, menús digitales, catálogos y
automatización, todo conectado al WhatsApp del negocio.

## Producto principal: página de reservas

Para negocios que trabajan con horarios: barberías, salones de belleza,
estéticas, uñas, pestañas y más.

- El cliente entra a un enlace, ve servicios y precios, elige día y horario.
- La reserva llega al WhatsApp del negocio con nombre, servicio y hora.
- Sin instalar nada, sin libreta, sin cruces de horarios.
- Precio: $299 MXN al mes. La página se activa con el primer pago y se
  mantiene en línea mientras se pague la suscripción.

## Demostraciones en vivo

- Portafolio Tempus: https://portafolio-tempus.vercel.app
- Demo barbería El Corte Fino: https://el-corte-fino.vercel.app
- Demo salón de uñas Tinta Cute: https://tempus-deploy.vercel.app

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

## Tecnología

- HTML, CSS y JavaScript sin frameworks: páginas ligeras que cargan rápido
  en cualquier celular, incluso con datos limitados.
- Supabase como base de datos en la nube: negocios, servicios y reservas.
  La llave pública (anon key) viaja en el código del navegador por diseño;
  la seguridad la aplican las reglas de acceso (RLS) de la base de datos.
  Nunca se publican llaves privadas ni contraseñas en este repositorio.
- Vercel para publicar las páginas en internet.
- WhatsApp como canal de llegada de reservas y pedidos.

## Cómo funciona una reserva

1. El negocio comparte su enlace en WhatsApp, Facebook, Instagram o Google.
2. El cliente elige servicio, día y horario disponibles.
3. Confirma con su nombre y WhatsApp.
4. La reserva se guarda en la base de datos y el negocio la recibe por
   WhatsApp. Los horarios ocupados dejan de mostrarse.

## Líneas de servicio

- **Tempus Reservas**: página de reservas, $299 MXN al mes.
- **Menú digital** para negocios de comida, desde $2,000 MXN.
- **Catálogo para vendedores** de Marketplace y Facebook, desde $2,000 MXN.
- **Catálogo mayorista** para locales que venden a otros estados, desde
  $2,000 MXN.
- Automatización e inteligencia artificial para pymes, por proyecto.

## Contacto

Yair Vite — WhatsApp: https://wa.me/525649677503
