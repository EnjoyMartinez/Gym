# Gym Macros

Web app responsive para registrar comidas y controlar macros con una experiencia visual premium, enfoque mobile-first y persistencia local. El proyecto está preparado para funcionar hoy en local con SQLite y, al mismo tiempo, dejar una base limpia para una futura migración a autenticación y sincronización en la nube.

## Descripción

Gym Macros es una app de seguimiento nutricional pensada para registrar alimentos, comidas y recetas propias, visualizar progreso diario y consultar historial. La aplicación ofrece interfaz en español y gallego, diseño oscuro elegante, navegación estilo app móvil y una arquitectura preparada para crecer hacia un modelo multiusuario con auth y sync.

## Stack Tecnológico

- `Next.js` con `App Router`
- `TypeScript`
- `Tailwind CSS`
- `Framer Motion`
- `Prisma`
- `SQLite`
- `PWA` con `next-pwa`
- `Zod`
- `Recharts`

## Funciones Actuales

- Dashboard de inicio modular y configurable
- Widgets de calorías, macros, resumen diario, favoritos, recientes y tendencia
- Historial por fecha con resumen diario
- Edición, borrado, duplicado y favorito de comidas
- Alta rápida de comida desde biblioteca local
- Creación manual de alimentos personalizados
- Cálculo de macros en tiempo real antes de guardar
- Recetas propias con múltiples ingredientes
- Reutilización de recetas en comidas del día
- Ajustes de idioma, objetivos diarios, métricas visibles y dashboard
- Persistencia local en SQLite
- Biblioteca inicial de alimentos comunes en España mediante seed
- Soporte de idiomas `es` y `gl`
- Experiencia PWA base

## Estructura del Proyecto

```txt
.
├─ docs/                         # Documentación de estrategia y crecimiento
├─ prisma/                       # Schema, seed y datos iniciales
├─ public/                       # Manifest, iconos y assets públicos
├─ src/
│  ├─ app/                       # Rutas App Router y API routes
│  ├─ components/                # UI reutilizable y bloques de pantalla
│  ├─ features/                  # Configuración y lógica por dominio
│  ├─ hooks/                     # Hooks de cliente
│  ├─ lib/                       # Acceso a datos, helpers, i18n y config
│  ├─ styles/                    # Tokens y animaciones globales
│  └─ types/                     # Tipos compartidos
├─ .eslintrc.json
├─ next.config.ts
├─ package.json
├─ README.md
└─ tailwind.config.ts
```

## Instalación de Dependencias

Desde la raíz del proyecto:

```bash
npm install
```

## Configuración de Prisma

El proyecto usa Prisma con `SQLite` en local. La conexión se define en `.env`:

```env
DATABASE_URL="file:./prisma/dev.db"
```

Para generar el cliente de Prisma:

```bash
npm run prisma:generate
```

Para crear o actualizar la base de datos local desde el schema:

```bash
npm run prisma:push
```

Si quieres explorar la base de datos visualmente:

```bash
npm run prisma:studio
```

## Ejecutar la Seed

La seed crea:

- perfil local por defecto
- ajustes y objetivos iniciales
- configuración base del dashboard
- preferencias de métricas
- biblioteca de alimentos comunes
- ejemplos de favoritos, recientes, recetas y una comida de muestra

Para ejecutarla:

```bash
npm run db:seed
```

Si quieres dejar base y seed listas de una vez:

```bash
npm run db:setup
```

Ese script ejecuta:

1. `npm run prisma:generate`
2. `npm run prisma:push`
3. `npm run db:seed`

## Arrancar la App

En desarrollo:

```bash
npm run dev
```

Después abre:

```txt
http://localhost:3000
```

Para validar el proyecto antes de enseñar o desplegar:

```bash
npm run lint
npm run typecheck
npm run build
```

## Cómo Funciona la Base de Datos Local

La app utiliza una base `SQLite` local mediante Prisma. El ownership de datos gira alrededor de `Profile`.

### Entidades principales

- `Profile`
- `UserSettings`
- `DailyGoal`
- `Food`
- `FoodServingOption`
- `Recipe`
- `RecipeItem`
- `MealEntry`
- `MealEntryItem`
- `Favorite`
- `RecentEntry`
- `DashboardWidgetConfig`
- `MetricPreference`

### Organización de datos

- Los datos de usuario cuelgan de `profileId`
- Los alimentos pueden ser:
  - globales seed (`sourceType: seeded`)
  - personalizados (`sourceType: custom`, vinculados a `createdByProfileId`)
- Las comidas guardan snapshots nutricionales en `MealEntryItem`
  - esto evita romper el histórico si un alimento o receta cambia después
- Favoritos y recientes usan `targetKey`
  - esto deja una base más estable para futura sincronización y nuevos tipos de entidad

### Modo local actual

Hoy la app funciona con un único perfil local. Ese perfil se resuelve a través de [`src/lib/app-config.ts`](./src/lib/app-config.ts), donde ya existe una abstracción de `getActiveProfileId()` y `getActiveProfileContext()` para no acoplar la aplicación al modo local fijo.

## Qué Queda Preparado Para el Futuro

El proyecto no implementa todavía backend online real, pero sí deja preparada la arquitectura para crecer hacia:

- autenticación real
- multiusuario
- sincronización entre dispositivos
- migración de `SQLite` a `Postgres`
- integración con `Supabase`
- futura estrategia offline-first con sync

### Puntos ya preparados

- `Profile.authUserId` para mapear usuarios autenticados más adelante
- acceso al perfil activo centralizado en `src/lib/app-config.ts`
- claves de favoritos y recientes centralizadas en `src/lib/data-access/target-key.ts`
- modelo de datos con ownership claro por `profileId`
- documentación de estrategia en [`docs/cloud-migration-strategy.md`](./docs/cloud-migration-strategy.md)

## Mejoras Posibles Para v2

- login real con Supabase Auth o proveedor equivalente
- sincronización online y resolución de conflictos
- métricas semanales y mensuales más avanzadas
- edición más potente de comidas con múltiples items dentro del historial
- reordenación drag and drop del dashboard
- búsqueda avanzada y filtros en alimentos y recetas
- importación por código de barras
- búsqueda externa de alimentos
- asistente IA para sugerencias y autocompletado
- tests de integración y cobertura más amplia
- migración del script `next lint` al CLI moderno de ESLint

## Scripts Útiles

- `npm run dev`: arranca la app en desarrollo
- `npm run build`: compila la app para producción
- `npm run start`: arranca la build de producción
- `npm run lint`: ejecuta lint
- `npm run typecheck`: verifica TypeScript
- `npm run prisma:generate`: genera el cliente de Prisma
- `npm run prisma:push`: aplica el schema a SQLite
- `npm run prisma:migrate`: crea migraciones en desarrollo
- `npm run prisma:studio`: abre Prisma Studio
- `npm run db:seed`: ejecuta la seed
- `npm run db:reset`: resetea la base local y vuelve a sembrarla
- `npm run db:setup`: genera Prisma, crea base y ejecuta seed

## Estado del Proyecto

La app está operativa en local, con persistencia real en SQLite, lint, typecheck y build pasando correctamente, y una base visual y arquitectónica lista para seguir evolucionando.
