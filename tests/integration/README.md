# Pruebas de integración

`gateway.test.mjs` inicia la aplicación compilada en el puerto 3101 y una API simulada en memoria. Comprueba acceso, registro, cookies, renovación y cierre de sesión, control de origen, rutas permitidas y caídas del backend. No usa la API ni la base de datos reales.

```powershell
npm run build             # con npm run dev cerrado
npm run test:integration
```

Las pruebas comprueban la última compilación: compila de nuevo después de cada cambio. Las pruebas de `tests/unit` no requieren compilar.
