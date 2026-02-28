# 📱 Nuestras Aventuras --- Especificación Técnica Completa

Desarrollo asistido con Gemini en Antigraviti\
Stack: Expo (React Native) + Firebase (Spark gratuito)

------------------------------------------------------------------------

## 🎯 Objetivo

Desarrollar una app privada para pareja que permita:

-   Registrar aventuras futuras (sin campos obligatorios estrictos)
-   Editarlas libremente mientras estén pendientes
-   Cambiar estado a **Vivida**
-   Al cambiar a Vivida:
    -   Mostrar modal obligatorio
    -   Subir fotos
    -   Agregar nota/descripción final
-   Después de guardarse como Vivida:
    -   Bloquear edición
    -   Mostrar galería en formato carrusel al seleccionarla

------------------------------------------------------------------------

# 🏗 Arquitectura General

## Frontend

-   Expo (React Native)
-   React Navigation
-   Context API o Zustand para estado global
-   Expo Image Picker
-   Expo Image Manipulator (compresión)

## Backend (Cloud)

-   Firebase Firestore
-   Firebase Storage
-   Firebase Auth

------------------------------------------------------------------------

# 📂 Estructura de Carpetas Recomendada

    /src
      /components
      /screens
      /navigation
      /services
      /hooks
      /context
      /utils

------------------------------------------------------------------------

# 🗄 Modelo de Datos (Firestore)

Colección: `adventures`

    {
      id: string,
      title: string,
      description: string,
      budget: number | null,
      startDate: timestamp | null,
      endDate: timestamp | null,
      status: "planned" | "lived",
      photos: string[],
      finalNote: string,
      createdAt: timestamp,
      createdBy: string
    }

------------------------------------------------------------------------

# 🔁 Flujo de Estados

## Planeada

-   Editable
-   Permite agregar presupuesto y fechas luego

## Vivida

-   Al cambiar estado:
    -   Mostrar modal obligatorio
    -   Subir al menos 1 foto
    -   Agregar nota opcional
-   Guardar
-   Bloquear edición
-   Activar modo visual

------------------------------------------------------------------------

# 🖼 Carrusel de Fotos

Al seleccionar una aventura Vivida:

-   Pantalla detalle
-   Carrusel horizontal (FlatList horizontal o
    react-native-reanimated-carousel)
-   Swipe entre imágenes
-   Indicadores de posición
-   Mostrar nota debajo

------------------------------------------------------------------------

# 🎨 Diseño Inspirado en la Imagen

## Hero Superior

-   Imagen ilustrada romántica
-   Título centrado: "Nuestras Aventuras"
-   Subtítulo motivador

## Dashboard

-   Tarjetas de resumen:
    -   Pendientes
    -   Completadas
-   Botón principal: + Nueva Aventura

## Lista

-   Tarjetas con:
    -   Título
    -   Ícono de estado
    -   Mini preview si está vivida

------------------------------------------------------------------------

# 🔐 Reglas de Seguridad Firebase

-   Solo usuarios autenticados
-   Solo creador puede editar
-   Si status == lived → bloquear update

------------------------------------------------------------------------

# 📷 Subida de Fotos

-   Usar Expo Image Picker
-   Comprimir antes de subir
-   Guardar URLs en array photos
-   Ruta en Storage:

```{=html}
<!-- -->
```
    /adventures/{adventureId}/photos/

------------------------------------------------------------------------

# ✨ Mejoras Emocionales

-   Contador total de aventuras
-   Total presupuesto invertido
-   Filtro por año
-   Animación al marcar como Vivida
-   Mensaje tipo: "Recuerdo guardado ❤️"

------------------------------------------------------------------------

# 🚀 Roadmap de Desarrollo

## Fase 1

-   Setup Expo
-   Configurar Firebase
-   CRUD básico

## Fase 2

-   Estados y bloqueo
-   Modal obligatorio

## Fase 3

-   Carrusel
-   Animaciones

## Fase 4

-   Optimización UI
-   Pulido visual

------------------------------------------------------------------------

# 🧠 Prompt Base para Gemini en Antigraviti

Usar este prompt:

"Actúa como arquitecto senior React Native. Genera código limpio,
modular y escalable para una app Expo con Firebase. Implementa CRUD
completo, manejo de estados planeada/vivida, bloqueo condicional, subida
de imágenes comprimidas, y vista detalle con carrusel optimizado."

------------------------------------------------------------------------

# 💾 Build

Usar EAS:

    npx eas build -p android --profile preview

------------------------------------------------------------------------

# 🎯 Resultado Final Esperado

Una app privada, romántica, funcional, con recuerdos organizados en
formato visual tipo álbum, bloqueados una vez vividos, y galería tipo
carrusel fluida.
