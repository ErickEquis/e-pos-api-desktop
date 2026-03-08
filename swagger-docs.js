/**
 * @swagger
 * components:
 *   schemas:
 *     Producto:
 *       type: object
 *       properties:
 *         id:
 *           type: integer
 *           description: ID único del producto
 *         id_equipo:
 *           type: integer
 *           description: ID del equipo al que pertenece el producto
 *         descripcion:
 *           type: string
 *           description: Nombre/descripción del producto
 *         categoria:
 *           type: string
 *           description: Categoría del producto
 *         precio:
 *           type: number
 *           format: float
 *           description: Precio del producto
 *         stock:
 *           type: integer
 *           description: Cantidad disponible en inventario
 *         tipo_venta:
 *           type: string
 *           enum: [unidad, peso]
 *           description: Tipo de venta (por unidad o por peso)
 *         codigo:
 *           type: string
 *           nullable: true
 *           description: Código de barras del producto
 *         logical_delete:
 *           type: string
 *           format: date-time
 *           nullable: true
 *           description: Fecha de eliminación lógica
 *         estatus:
 *           type: boolean
 *           description: Estado activo del producto
 *       required:
 *         - id
 *         - id_equipo
 *         - descripcion
 *         - precio
 *         - stock
 *         - tipo_venta
 *         - estatus
 *     
 *     ProductoCreate:
 *       type: object
 *       properties:
 *         descripcion:
 *           type: string
 *           description: Nombre/descripción del producto
 *         categoria:
 *           type: string
 *           description: Categoría del producto
 *         precio:
 *           type: number
 *           format: float
 *           description: Precio del producto
 *         stock:
 *           type: integer
 *           description: Cantidad disponible en inventario
 *         tipo_venta:
 *           type: string
 *           enum: [unidad, peso]
 *           description: Tipo de venta (por unidad o por peso)
 *         codigo:
 *           type: string
 *           nullable: true
 *           description: Código de barras del producto
 *       required:
 *         - descripcion
 *         - precio
 *         - stock
 *         - tipo_venta
 *     
 *     ProductoUpdate:
 *       type: object
 *       properties:
 *         descripcion:
 *           type: string
 *           description: Nombre/descripción del producto
 *         categoria:
 *           type: string
 *           description: Categoría del producto
 *         precio:
 *           type: number
 *           format: float
 *           description: Precio del producto
 *         stock:
 *           type: integer
 *           description: Cantidad disponible en inventario
 *         tipo_venta:
 *           type: string
 *           enum: [unidad, peso]
 *           description: Tipo de venta (por unidad o por peso)
 *         codigo:
 *           type: string
 *           nullable: true
 *           description: Código de barras del producto
 *       required:
 *         - descripcion
 *         - precio
 *         - stock
 *         - tipo_venta
 *     
 *     ProductoVenta:
 *       type: object
 *       properties:
 *         id:
 *           type: integer
 *           description: ID del producto
 *         descripcion:
 *           type: string
 *           description: Nombre del producto
 *         cantidad:
 *           type: number
 *           description: Cantidad vendida (unidades o gramos según tipo_venta)
 *         precio:
 *           type: number
 *           format: float
 *           description: Precio unitario del producto
 *         categoria:
 *           type: string
 *           description: Categoría del producto
 *         tipo_venta:
 *           type: string
 *           enum: [unidad, peso]
 *           description: Tipo de venta
 *         codigo:
 *           type: string
 *           nullable: true
 *           description: Código de barras
 *       required:
 *         - id
 *         - descripcion
 *         - cantidad
 *         - precio
 *         - tipo_venta
 *     
 *     VentaRequest:
 *       type: object
 *       properties:
 *         productos:
 *           type: array
 *           items:
 *             $ref: '#/components/schemas/ProductoVenta'
 *           description: Lista de productos en la venta
 *         total_venta:
 *           type: number
 *           format: float
 *           description: Total de la venta
 *       required:
 *         - productos
 *         - total_venta
 *     
 *     VentaResponse:
 *       type: object
 *       properties:
 *         mensaje:
 *           type: string
 *           description: Mensaje de confirmación
 *         success:
 *           type: boolean
 *           description: Indica si la operación fue exitosa
 *     
 *     ErrorResponse:
 *       type: object
 *       properties:
 *         mensaje:
 *           type: string
 *           description: Mensaje de error
 *         codigo:
 *           type: integer
 *           description: Código de error
 *     
 *   securitySchemes:
 *     BearerAuth:
 *       type: http
 *       scheme: bearer
 *       description: Token JWT de autenticación
 */

/**
 * @swagger
 * tags:
 *   - name: Productos
 *     description: Endpoints para gestión de productos
 *   - name: Ventas
 *     description: Endpoints para procesamiento de ventas
 */

/**
 * @swagger
 * /api/productos:
 *   get:
 *     summary: Obtener todos los productos del inventario
 *     description: Obtiene la lista completa de productos del equipo del usuario autenticado
 *     tags: [Productos]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: query
 *         name: descripcion
 *         schema:
 *           type: string
 *         description: Término de búsqueda (descripción o código)
 *         example: "croque"
 *       - in: query
 *         name: venta
 *         schema:
 *           type: boolean
 *         description: Filtrar solo productos con stock > 0
 *         example: true
 *     responses:
 *       200:
 *         description: Lista de productos encontrados
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Producto'
 *             example:
 *               - id: 1
 *                 id_equipo: 1
 *                 descripcion: "Croquetas Premium"
 *                 categoria: "Mascotas"
 *                 precio: 150.50
 *                 stock: 25
 *                 tipo_venta: "unidad"
 *                 codigo: "123456789"
 *                 estatus: true
 *               - id: 2
 *                 id_equipo: 1
 *                 descripcion: "Café Americano"
 *                 categoria: "Bebidas"
 *                 precio: 35.00
 *                 stock: 100
 *                 tipo_venta: "peso"
 *                 codigo: "987654321"
 *                 estatus: true
 *       401:
 *         description: No autenticado
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *             example:
 *               mensaje: "Autenticación requerida."
 *       403:
 *         description: Sesión expirada
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *             example:
 *               mensaje: "Sesión expirada, por favor inicie de nuevo la sesión."
 *       500:
 *         description: Error interno del servidor
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *             example:
 *               msg: "Error interno del servidor"
 *   
 *   post:
 *     summary: Crear nuevo producto
 *     description: Crea un nuevo producto en el inventario del equipo del usuario autenticado
 *     tags: [Productos]
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/ProductoCreate'
 *           example:
 *             descripcion: "Café Americano"
 *             categoria: "Bebidas"
 *             precio: 35.00
 *             stock: 1000
 *             tipo_venta: "peso"
 *             codigo: "CAFE001"
 *     responses:
 *       200:
 *         description: Producto creado exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/VentaResponse'
 *             example:
 *               mensaje: "Producto creado con éxito."
 *       400:
 *         description: Error en los datos del producto
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *             examples:
 *               descripcion_requerida:
 *                 value:
 *                   mensaje: "Lo sentimos es necesaria la descripcion del producto"
 *               precio_invalido:
 *                 value:
 *                   mensaje: "Lo sentimos es necesario el precio del producto"
 *               stock_invalido:
 *                 value:
 *                   mensaje: "Lo sentimos es necesario el stock del producto"
 *               tipo_venta_requerido:
 *                 value:
 *                   mensaje: "Lo sentimos es necesario el tipo de venta del producto"
 *               producto_duplicado:
 *                 value:
 *                   mensaje: "Lo sentimos, existe un producto con la misma descripcion y/o codigo."
 *       401:
 *         description: No autenticado
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *             example:
 *               mensaje: "Autenticación requerida."
 *       500:
 *         description: Error interno del servidor
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *             example:
 *               msg: "Error interno del servidor"
 */

/**
 * @swagger
 * /api/productos/{id}:
 *   get:
 *     summary: Obtener producto por ID
 *     description: Obtiene un producto específico por su ID (solo productos con stock > 0)
 *     tags: [Productos]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID del producto
 *         example: 1
 *     responses:
 *       200:
 *         description: Producto encontrado
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Producto'
 *             example:
 *               id: 1
 *               id_equipo: 1
 *               descripcion: "Croquetas Premium"
 *               categoria: "Mascotas"
 *               precio: 150.50
 *               stock: 25
 *               tipo_venta: "unidad"
 *               codigo: "123456789"
 *               estatus: true
 *       400:
 *         description: ID no proporcionado
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *             example:
 *               mensaje: "Lo sentimos es necesario el id del producto"
 *       401:
 *         description: No autenticado
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *             example:
 *               mensaje: "Autenticación requerida."
 *       500:
 *         description: Error interno del servidor
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *             example:
 *               msg: "Error interno del servidor"
 *   
 *   patch:
 *     summary: Actualizar producto
 *     description: Actualiza un producto existente en el inventario
 *     tags: [Productos]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID del producto a actualizar
 *         example: 1
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/ProductoUpdate'
 *           example:
 *             descripcion: "Café Americano Premium"
 *             categoria: "Bebidas"
 *             precio: 40.00
 *             stock: 1500
 *             tipo_venta: "peso"
 *             codigo: "CAFE001"
 *     responses:
 *       200:
 *         description: Producto actualizado exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/VentaResponse'
 *             example:
 *               mensaje: "Producto actualizado con exito."
 *       400:
 *         description: Error en los datos del producto
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *             examples:
 *               descripcion_requerida:
 *                 value:
 *                   mensaje: "Lo sentimos es necesaria la descripcion del producto"
 *               precio_invalido:
 *                 value:
 *                   mensaje: "Lo sentimos es necesario el precio del producto"
 *               stock_invalido:
 *                 value:
 *                   mensaje: "Lo sentimos es necesario el stock del producto"
 *               tipo_venta_requerido:
 *                 value:
 *                   mensaje: "Lo sentimos es necesario el tipo de venta del producto"
 *               producto_no_encontrado:
 *                 value:
 *                   mensaje: "Lo sentimos, no fue posible actualizar el producto."
 *       401:
 *         description: No autenticado
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *             example:
 *               mensaje: "Autenticación requerida."
 *       500:
 *         description: Error interno del servidor
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *             example:
 *               msg: "Error interno del servidor"
 *   
 *   delete:
 *     summary: Eliminar producto (eliminación lógica)
 *     description: Marca un producto como inactivo (eliminación lógica). El producto se eliminará físicamente después de 7 días.
 *     tags: [Productos]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID del producto a eliminar
 *         example: 1
 *     responses:
 *       200:
 *         description: Producto eliminado exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/VentaResponse'
 *             example:
 *               mensaje: "Producto eliminado."
 *       400:
 *         description: Error al eliminar el producto
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *             examples:
 *               id_requerido:
 *                 value:
 *                   mensaje: "Lo sentimos es necesario el id del producto"
 *               producto_no_encontrado:
 *                 value:
 *                   mensaje: "No fue posible encontrar el producto."
 *               error_eliminacion:
 *                 value:
 *                   mensaje: "No fue posible eliminar el producto."
 *       401:
 *         description: No autenticado
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *             example:
 *               mensaje: "Autenticación requerida."
 *       500:
 *         description: Error interno del servidor
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *             example:
 *               msg: "Error interno del servidor"
 */

/**
 * @swagger
 * /api/productos/codigo/{codigo}:
 *   get:
 *     summary: Buscar producto por código de barras
 *     description: Busca un producto específico por su código de barras
 *     tags: [Productos]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: codigo
 *         required: true
 *         schema:
 *           type: string
 *         description: Código de barras del producto
 *         example: "123456789"
 *     responses:
 *       200:
 *         description: Producto encontrado
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Producto'
 *             example:
 *               id: 1
 *               id_equipo: 1
 *               descripcion: "Croquetas Premium"
 *               categoria: "Mascotas"
 *               precio: 150.50
 *               stock: 25
 *               tipo_venta: "unidad"
 *               codigo: "123456789"
 *               estatus: true
 *       400:
 *         description: Producto no encontrado
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *             example:
 *               mensaje: "Producto no encontrado."
 *       401:
 *         description: No autenticado
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *             example:
 *               mensaje: "Autenticación requerida."
 *       500:
 *         description: Error interno del servidor
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *             example:
 *               msg: "Error interno del servidor"
 */

/**
 * @swagger
 * /api/ventas:
 *   post:
 *     summary: Crear nueva venta
 *     description: Procesa una venta y actualiza el inventario
 *     tags: [Ventas]
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/VentaRequest'
 *           example:
 *             productos:
 *               - id: 1
 *                 descripcion: "Croquetas Premium"
 *                 cantidad: 2
 *                 precio: 150.50
 *                 categoria: "Mascotas"
 *                 tipo_venta: "unidad"
 *                 codigo: "123456789"
 *               - id: 2
 *                 descripcion: "Café Americano"
 *                 cantidad: 500
 *                 precio: 35.00
 *                 categoria: "Bebidas"
 *                 tipo_venta: "peso"
 *                 codigo: "987654321"
 *             total_venta: 420.50
 *     responses:
 *       200:
 *         description: Venta procesada exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/VentaResponse'
 *             example:
 *               mensaje: "Venta registrada."
 *       400:
 *         description: Error en los datos de la venta
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *             examples:
 *               productos_vacios:
 *                 value:
 *                   mensaje: "Lo sentimos es requerido al menos un producto"
 *               stock_insuficiente:
 *                 value:
 *                   mensaje: "Lo sentimos, el inventario no es suficiente para Croquetas Premium."
 *               total_invalido:
 *                 value:
 *                   mensaje: "Error en el total de venta"
 *       401:
 *         description: No autenticado
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *             example:
 *               mensaje: "Autenticación requerida."
 *       403:
 *         description: Sesión expirada
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *             example:
 *               mensaje: "Sesión expirada, por favor inicie de nuevo la sesión."
 *       500:
 *         description: Error interno del servidor
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *             example:
 *               msg: "Error interno del servidor"
 */

/**
 * @swagger
 * info:
 *   title: API E-POS - Módulo de Caja
 *   description: API para el módulo de punto de venta (caja) del sistema E-POS
 *   version: 1.0.0
 *   contact:
 *     name: Soporte E-POS
 *     email: soporte@epos.com
 * 
 * servers:
 *   - url: http://localhost:3000
 *     description: Servidor de desarrollo
 *   - url: https://api.epos.com
 *     description: Servidor de producción
 * 
 * security:
 *   - BearerAuth: []
 */ 