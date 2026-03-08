# Documentación Swagger - Módulo de Caja

## Descripción

Este archivo contiene la documentación Swagger para los endpoints utilizados específicamente en el módulo de Caja (Checkout) del sistema E-POS.

## Endpoints Documentados

### 1. GET /api/productos
**Propósito**: Búsqueda de productos para el carrito de compras

**Características**:
- Búsqueda por descripción o código de barras
- Filtrado automático por equipo del usuario autenticado
- Opción de filtrar solo productos con stock disponible
- Resultados ordenados alfabéticamente

**Parámetros de consulta**:
- `descripcion`: Término de búsqueda
- `venta`: Boolean para filtrar productos con stock > 0

### 2. POST /api/ventas
**Propósito**: Procesar una venta y actualizar inventario

**Características**:
- Validación de stock disponible
- Actualización automática de inventario
- Transacciones para garantizar integridad
- Registro de venta con productos y total

**Datos requeridos**:
- Lista de productos con cantidades
- Total de la venta
- Usuario autenticado (automático)

## Esquemas de Datos

### Producto
- Información completa del producto
- Incluye stock, precio, tipo de venta
- Filtrado por equipo del usuario

### ProductoVenta
- Datos del producto en una venta
- Cantidad vendida (unidades o gramos)
- Precio unitario

### VentaRequest
- Payload completo de una venta
- Lista de productos + total

## Autenticación

Todos los endpoints requieren autenticación JWT:
- Header: `Authorization: Bearer <token>`
- Token obtenido del login
- Validación automática de permisos por equipo

## Códigos de Respuesta

### 200 - Éxito
- Operación completada correctamente
- Datos solicitados o confirmación de operación

### 400 - Error de Validación
- Datos faltantes o inválidos
- Stock insuficiente
- Productos no encontrados

### 401 - No Autenticado
- Token faltante o inválido
- Requiere iniciar sesión

### 403 - Sesión Expirada
- Token expirado
- Requiere renovar sesión

### 500 - Error del Servidor
- Error interno
- Problemas de base de datos

## Integración con Swagger UI

Para visualizar esta documentación:

1. **Instalar dependencias**:
```bash
npm install swagger-ui-express swagger-jsdoc
```

2. **Configurar en app.js**:
```javascript
const swaggerUi = require('swagger-ui-express');
const swaggerJsdoc = require('swagger-jsdoc');

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'API E-POS - Módulo de Caja',
      version: '1.0.0',
    },
  },
  apis: ['./swagger-docs.js'],
};

const specs = swaggerJsdoc(options);
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(specs));
```

3. **Acceder a la documentación**:
   - URL: `http://localhost:3000/api-docs`
   - Interfaz interactiva para probar endpoints
   - Ejemplos de requests y responses

## Notas Importantes

- **Seguridad**: Todos los endpoints requieren autenticación
- **Equipos**: Los datos se filtran automáticamente por equipo del usuario
- **Transacciones**: Las ventas usan transacciones para garantizar integridad
- **Stock**: Se valida stock disponible antes de procesar ventas
- **Tipos de venta**: Soporta productos por unidad y por peso

## Ejemplos de Uso

### Búsqueda de Productos
```bash
curl -H "Authorization: Bearer <token>" \
     "http://localhost:3000/api/productos?descripcion=croque&venta=true"
```

### Crear Venta
```bash
curl -X POST -H "Authorization: Bearer <token>" \
     -H "Content-Type: application/json" \
     -d '{
       "productos": [
         {
           "id": 1,
           "descripcion": "Croquetas Premium",
           "cantidad": 2,
           "precio": 150.50,
           "categoria": "Mascotas",
           "tipo_venta": "unidad",
           "codigo": "123456789"
         }
       ],
       "total_venta": 301.00
     }' \
     "http://localhost:3000/api/ventas"
``` 