'use strict'

const db = require('../models/index')
const op = db.Sequelize.Op

const ca_ventas = require('../models/').ca_ventas
const ca_historial_ventas = require('../models/').ca_historial_ventas
const ca_productos = require('../models/').ca_productos
const ca_usuarios = require('../models/').ca_usuarios

const rules = require('../rules/ventas')

const moment = require('moment')

const auth = require('../services/auth')
const config = require('../config/config')

async function findAll(req, res) {

    try {

        let usr = auth.decodeAuth(req)

        // Obtener parámetros de filtro opcionales
        const fechaDesde = req.query.fechaDesde ? moment(req.query.fechaDesde).tz("America/Mexico_City").format("YYYY-MM-DD") : null
        const fechaHasta = req.query.fechaHasta ? moment(req.query.fechaHasta).add(1, 'day').tz("America/Mexico_City").format("YYYY-MM-DD") : null
        const idUsuario = req.query.idUsuario ? parseInt(req.query.idUsuario) : null
        const montoMin = req.query.montoMin ? parseFloat(req.query.montoMin) : null
        const montoMax = req.query.montoMax ? parseFloat(req.query.montoMax) : null
        const modificado = req.query.modificado !== undefined ? req.query.modificado === 'true' : null

        // Construir where clause
        const whereClause = {
            id_equipo: usr.equipo
        }

        if (fechaDesde && fechaHasta) {
            whereClause.fecha_venta = {
                [op.between]: [fechaDesde, fechaHasta]
            }
        } else if (fechaDesde) {
            whereClause.fecha_venta = {
                [op.gte]: fechaDesde
            }
        } else if (fechaHasta) {
            whereClause.fecha_venta = {
                [op.lte]: fechaHasta
            }
        }

        if (idUsuario) {
            whereClause.id_usuario = idUsuario
        }

        if (modificado !== null) {
            whereClause.modificado = modificado
        }

        // Aplicar filtro de monto en la query si es posible
        if (montoMin !== null || montoMax !== null) {
            const montoFilter = {}
            if (montoMin !== null) montoFilter[op.gte] = montoMin
            if (montoMax !== null) montoFilter[op.lte] = montoMax
            if (Object.keys(montoFilter).length > 0) {
                whereClause.total_venta = montoFilter
            }
        }

        let rows = await ca_ventas.findAll(
            {
                attributes: ['id', 'id_usuario', 'total_venta', 'modificado', 'fecha_venta', 'productos', 'metodo_pago', 'cuenta_clabe'],
                where: whereClause,
                include: {
                    model: ca_usuarios,
                    as: 'usuario',
                    attributes: ['nombre'],
                },
                order: [['id', 'DESC']],
                raw: true,
            }
        )

        if (!rows) {
            return res.status(400).send({
                mensaje: 'Lo sentimos, no fue posible obtner las ventas.',
            });
        }

        for (let i in rows) {
            // Guardar fecha original para filtrado en frontend
            rows[i].fecha_venta_raw = rows[i].fecha_venta
            rows[i].fecha_venta = moment(new Date(rows[i].fecha_venta)).locale('es').format("DD MMM hh:mm a")
            rows[i].usuario_nombre = rows[i]["usuario.nombre"]
            delete rows[i].usuario

            if (typeof rows[i].productos === 'string') {
                try { rows[i].productos = JSON.parse(rows[i].productos); } catch (e) { rows[i].productos = []; }
            }

            // Calcular cantidad de productos y ganancia total desde productos
            if (rows[i].productos && Array.isArray(rows[i].productos)) {
                // Filtrar productos con cantidad > 0
                const productosActivos = rows[i].productos.filter(p => p.cantidad > 0)

                rows[i].cantidad_productos = productosActivos.length

                // Calcular ganancia total
                const gananciaTotal = productosActivos.reduce((sum, p) => {
                    const ganancia = p.ganancia !== undefined && p.ganancia !== null ? Number(p.ganancia) : 0
                    return sum + ganancia
                }, 0)

                rows[i].ganancia_total = parseFloat(gananciaTotal.toFixed(2))
            } else {
                rows[i].cantidad_productos = 0
                rows[i].ganancia_total = 0
            }

            // No enviar productos en la respuesta para reducir tamaño
            delete rows[i].productos
        }

        return res.status(200).json(rows)

    } catch (error) {
        console.error(error)
        return res.status(500).json({ msg: error })
    }

}

async function findTotal(req, res) {

    try {

        let usr = auth.decodeAuth(req)

        if (usr.rol != config.api.rol.administrador) {
            return res.status(400).json({ mensaje: config.api.error_general })
        }

        let total = await ca_ventas.sum(
            'total_venta',
            {
                where: {
                    id_equipo: usr.equipo,
                    fecha_venta: {
                        [op.between]:
                            [
                                moment().tz("America/Mexico_City").format("YYYY-MM-DD"),
                                moment().add(1, 'day').tz("America/Mexico_City").format("YYYY-MM-DD")
                            ]
                    }
                },
            }
        )

        return res.status(200).json({ total: total ?? 0 })

    } catch (error) {
        console.error(error)
        return res.status(500).json({ msg: error })
    }

}

async function findMayorVendedores(req, res) {

    try {

        let usr = auth.decodeAuth(req)

        if (usr.rol != config.api.rol.administrador) {
            return res.status(400).mensaje({ mensaje: config.api.error_general })
        }

        let mayorVendedores = await ca_ventas.findAll(
            {
                attributes: [
                    'id_usuario',
                    [db.sequelize.fn('SUM', db.sequelize.col('total_venta')), 'total'],
                ],
                where: {
                    id_equipo: usr.equipo,
                    fecha_venta: {
                        [op.between]:
                            [
                                moment().tz("America/Mexico_City").format("YYYY-MM-DD"),
                                moment().add(1, 'day').tz("America/Mexico_City").format("YYYY-MM-DD")
                            ]
                    }
                },
                include: {
                    model: ca_usuarios,
                    as: 'usuario',
                    attributes: ['nombre'],
                },
                group: ['id_usuario', 'usuario.id'],
                order: [['total', 'DESC']],
                limit: req.query.limit,
            }
        )

        let rows = mayorVendedores

        return res.status(200).json(rows)

    } catch (error) {
        console.error(error)
        return res.status(500).json({ msg: error })
    }

}

async function findById(req, res) {

    try {

        let usr = auth.decodeAuth(req)

        let row = await ca_ventas.findOne({
            attributes: ['id', 'id_usuario', 'total_venta', 'modificado', 'fecha_venta', 'productos', 'metodo_pago', 'cuenta_clabe'],
            where: {
                id: req.params.id,
                id_equipo: usr.equipo
            },
            include: {
                model: ca_usuarios,
                as: 'usuario',
                attributes: ['nombre'],
            },
            raw: true,
        })

        if (!row) {
            return res.status(400).send({
                mensaje: 'Lo sentimos, no fue posible obtener el registro de la venta.',
            });
        }

        // Formatear la fecha igual que en findAll
        if (row.fecha_venta) {
            row.fecha_venta = moment(new Date(row.fecha_venta)).locale('es').format("DD MMM hh:mm a");
        }

        row.usuario_nombre = row["usuario.nombre"]
        delete row.usuario

        if (typeof row.productos === 'string') {
            try { row.productos = JSON.parse(row.productos); } catch (e) { row.productos = []; }
        }

        row.productos = row.productos || [];

        for (let i = 0; i < row.productos.length; i++) {
            let stock = await ca_productos.findOne({
                attributes: ['stock'],
                where: {
                    id: row.productos[i].id,
                    id_equipo: usr.equipo
                },
                raw: true,
            })

            row.productos[i].stock = stock ? stock.stock : 0

        }

        return res.status(200).json(row)

    } catch (error) {
        console.error(error)
        return res.status(500).json({ msg: error })
    }

}

async function create(req, res) {

    let transaction

    try {
        let json = {}

        let usr = auth.decodeAuth(req)

        let rule = rules.create(req.body)
        if (rule.codigo != 0) {
            json.mensaje = rule.mensaje
            return res.json(json)
        }

        // Preparar array de productos con costo_compra y ganancia
        let productosConGanancia = []

        for (let a = 0; a < req.body.productos.length; a++) {
            let cantidadProductos = await ca_productos.findOne(
                {
                    where: {
                        id: req.body.productos[a].id,
                        id_equipo: usr.equipo
                    }
                }
            )

            if (!cantidadProductos) {
                return res.status(400).send({
                    mensaje: `Lo sentimos, el producto ${req.body.productos[a].nombre || req.body.productos[a].descripcion || 'desconocido'} no se encuentra en inventario.`,
                });
            }

            if (cantidadProductos.stock < req.body.productos[a].cantidad) {
                return res.status(400).send({
                    mensaje: `Lo sentimos, el inventario no es suficiente para ${req.body.productos[a].nombre || req.body.productos[a].descripcion || 'desconocido'}.`,
                });
            }

            // Obtener el costo_compra actual del producto (puede ser null/undefined)
            const costoCompra = cantidadProductos.costo_compra !== null && cantidadProductos.costo_compra !== undefined
                ? parseFloat(cantidadProductos.costo_compra)
                : null

            // Calcular ganancia según el tipo de venta
            let ganancia = 0
            let costoTotal = 0
            let precioTotal = 0

            const cantidad = parseFloat(req.body.productos[a].cantidad) || 0
            const precio = parseFloat(req.body.productos[a].precio) || 0

            if (req.body.productos[a].tipo_venta === "peso") {
                // Para productos por peso: precio y costo_compra están por kilo, cantidad en gramos
                const precioPorGramo = precio / 1000
                const costoPorGramo = costoCompra ? costoCompra / 1000 : 0

                precioTotal = precioPorGramo * cantidad
                costoTotal = costoPorGramo * cantidad
                ganancia = precioTotal - costoTotal
            } else {
                // Para productos por unidad
                precioTotal = precio * cantidad
                costoTotal = costoCompra ? costoCompra * cantidad : 0
                ganancia = precioTotal - costoTotal
            }

            // Agregar producto con costo_compra y ganancia al array
            productosConGanancia.push({
                id: req.body.productos[a].id,
                nombre: req.body.productos[a].nombre || req.body.productos[a].descripcion,
                descripcion: req.body.productos[a].descripcion,
                cantidad: req.body.productos[a].cantidad,
                precio: req.body.productos[a].precio,
                categoria: req.body.productos[a].categoria || '',
                tipo_venta: req.body.productos[a].tipo_venta,
                codigo: req.body.productos[a].codigo || null,
                costo_compra: costoCompra,
                ganancia: parseFloat(ganancia.toFixed(2))
            })
        }

        // Extraer últimos 4 dígitos de cuenta_clabe si existe
        let cuentaClabeFinal = null
        if (req.body.cuenta_clabe && req.body.metodo_pago === "transfer") {
            const clabe = req.body.cuenta_clabe.toString().replace(/\s/g, '') // Remover espacios
            if (clabe.length >= 4) {
                cuentaClabeFinal = clabe.slice(-4) // Últimos 4 dígitos
            }
        }

        transaction = await db.sequelize.transaction()

        let newVenta = await ca_ventas.create({
            id_usuario: usr.id,
            id_equipo: usr.equipo,
            productos: productosConGanancia,
            total_venta: req.body.total_venta,
            fecha_venta: moment(),
            metodo_pago: req.body.metodo_pago || null,
            cuenta_clabe: cuentaClabeFinal
        }, { transaction })

        if (!newVenta) {
            await transaction.rollback();
            return res.status(400).send({
                mensaje: 'Lo sentimos, no fue posible registrar la venta.',
            });
        }

        for (let i = 0; i < productosConGanancia.length; i++) {
            let cantidad = await ca_productos.increment(
                {
                    stock: (-productosConGanancia[i].cantidad)
                },
                {
                    where: {
                        id: productosConGanancia[i].id,
                        stock: { [op.gte]: productosConGanancia[i].cantidad }
                    },
                    transaction
                },
            )
            if (cantidad[0][1] !== 1) {
                await transaction.rollback();
                return res.status(400).send({
                    mensaje: `Lo sentimos, el inventario no es suficiente para ${productosConGanancia[i].nombre || productosConGanancia[i].descripcion || 'desconocido'}.`,
                });
            }
            // TODO: Implementar notificación de stock bajo cuando sea necesario
            // if (cantidad[0][0][0].stock < 10) {
            //     // Enviar notificación de stock bajo
            // }
        }

        await transaction.commit();

        return res.status(200).json({ mensaje: "Venta registrada." })

    } catch (error) {
        console.error(error)
        await transaction.rollback()
        return res.status(500).json({ msg: error })
    }

}

async function update(req, res) {

    let transaction

    try {

        let json = {}

        let usr = auth.decodeAuth(req)

        let rule = rules.update(req)
        if (rule.codigo != 0) {
            json.mensaje = rule.mensaje
            return res.status(400).json(json)
        }

        let venta = await ca_ventas.findOne({
            where: {
                id: req.params.id,
                id_equipo: usr.equipo
            },
            raw: true
        })

        if (!venta) {
            return res.status(400).json({ mensaje: "No se encontró la venta." })
        }

        // Preparar array de productos con costo_compra y ganancia para la actualización
        let productosConGananciaUpdate = []

        for (let i = 0; i < req.body.productos.length; i++) {
            // Obtener el producto actual de la BD para obtener costo_compra
            let productoBD = await ca_productos.findOne({
                where: {
                    id: req.body.productos[i].id,
                    id_equipo: usr.equipo
                }
            })

            // Obtener el costo_compra actual del producto
            const costoCompra = productoBD && productoBD.costo_compra !== null && productoBD.costo_compra !== undefined
                ? parseFloat(productoBD.costo_compra)
                : null

            // Calcular ganancia según el tipo de venta
            let ganancia = 0
            let costoTotal = 0
            let precioTotal = 0

            const cantidad = parseFloat(req.body.productos[i].cantidad) || 0
            const precio = parseFloat(req.body.productos[i].precio) || 0

            if (req.body.productos[i].tipo_venta === "peso") {
                // Para productos por peso: precio y costo_compra están por kilo, cantidad en gramos
                const precioPorGramo = precio / 1000
                const costoPorGramo = costoCompra ? costoCompra / 1000 : 0

                precioTotal = precioPorGramo * cantidad
                costoTotal = costoPorGramo * cantidad
                ganancia = precioTotal - costoTotal
            } else {
                // Para productos por unidad
                precioTotal = precio * cantidad
                costoTotal = costoCompra ? costoCompra * cantidad : 0
                ganancia = precioTotal - costoTotal
            }

            // Agregar producto con costo_compra y ganancia al array
            productosConGananciaUpdate.push({
                id: req.body.productos[i].id,
                nombre: req.body.productos[i].nombre || req.body.productos[i].descripcion,
                descripcion: req.body.productos[i].descripcion,
                cantidad: req.body.productos[i].cantidad,
                precio: req.body.productos[i].precio,
                categoria: req.body.productos[i].categoria || '',
                tipo_venta: req.body.productos[i].tipo_venta,
                codigo: req.body.productos[i].codigo || null,
                costo_compra: costoCompra,
                ganancia: parseFloat(ganancia.toFixed(2))
            })
        }

        if (JSON.stringify(venta.productos) == JSON.stringify(productosConGananciaUpdate)) {
            return res.status(400).json({ mensaje: "No hay ninguna modificacion en la venta." })
        }

        // Validar que al menos un producto tenga cantidad > 0
        const productosConCantidad = productosConGananciaUpdate.filter(p => p.cantidad > 0)
        if (productosConCantidad.length === 0) {
            return res.status(400).json({ mensaje: "La venta debe tener al menos un producto con cantidad mayor a 0." })
        }

        // Calcular modInventario ANTES de filtrar para procesar productos con cantidad 0
        // Esto permite devolver el stock cuando un producto pasa a cantidad 0
        let modInventario = []

        for (let i = 0; i < productosConGananciaUpdate.length; i++) {
            // Buscar producto por id primero (más preciso), luego por nombre/descripcion
            let v = venta.productos.find((producto) =>
                (productosConGananciaUpdate[i].id && producto.id && productosConGananciaUpdate[i].id == producto.id) ||
                (productosConGananciaUpdate[i].nombre && producto.nombre && productosConGananciaUpdate[i].nombre == producto.nombre) ||
                (productosConGananciaUpdate[i].descripcion && producto.descripcion && productosConGananciaUpdate[i].descripcion == producto.descripcion)
            )

            if (v) {
                // Calcular diferencia: cantidad original - cantidad nueva
                // Si cantidad nueva es 0, se devuelve toda la cantidad original
                const diferencia = v.cantidad - productosConGananciaUpdate[i].cantidad

                // Solo agregar a modInventario si hay diferencia (positiva o negativa)
                if (diferencia !== 0) {
                    modInventario.push(
                        {
                            id: productosConGananciaUpdate[i].id,
                            nombre: productosConGananciaUpdate[i].nombre || productosConGananciaUpdate[i].descripcion,
                            descripcion: productosConGananciaUpdate[i].descripcion,
                            cantidad: diferencia
                        }
                    )
                }
            }

            // Productos nuevos (no existían en la venta original)
            if (!v && productosConGananciaUpdate[i].cantidad > 0) {
                modInventario.push(
                    {
                        id: productosConGananciaUpdate[i].id,
                        nombre: productosConGananciaUpdate[i].nombre || productosConGananciaUpdate[i].descripcion,
                        descripcion: productosConGananciaUpdate[i].descripcion,
                        cantidad: -productosConGananciaUpdate[i].cantidad // Negativo porque se resta del inventario
                    }
                )
            }
        }

        transaction = await db.sequelize.transaction();

        let newVentaMod = await ca_historial_ventas.create({
            id_modificado: venta.id,
            id_usuario_modifica: usr.id,
            productos: productosConGananciaUpdate,
            productos_modificados: venta.productos,
            total_venta: req.body.total_venta,
            total_venta_modificado: venta.total_venta,
            fecha_modificacion: moment(),
            fecha_venta_modificada: venta.fecha_venta
        }, { transaction })

        if (!newVentaMod) {
            await transaction.rollback();
            return res.status(400).send({
                mensaje: 'Lo sentimos, no fue posible registrar la venta.',
            });
        }

        // Extraer últimos 4 dígitos de cuenta_clabe si existe
        let cuentaClabeFinal = null
        if (req.body.cuenta_clabe && req.body.metodo_pago === "transfer") {
            const clabe = req.body.cuenta_clabe.toString().replace(/\s/g, '') // Remover espacios
            if (clabe.length >= 4) {
                cuentaClabeFinal = clabe.slice(-4) // Últimos 4 dígitos
            }
        }

        let updateVenta = await ca_ventas.update({
            productos: productosConGananciaUpdate,
            total_venta: req.body.total_venta,
            modificado: true,
            id_modificado: parseInt(newVentaMod["dataValues"].id),
            metodo_pago: req.body.metodo_pago !== undefined ? req.body.metodo_pago : venta.metodo_pago,
            cuenta_clabe: req.body.cuenta_clabe !== undefined ? cuentaClabeFinal : venta.cuenta_clabe,
        }, {
            where: {
                id_equipo: usr.equipo,
                id: req.params.id
            },
            transaction
        })

        if (!updateVenta || updateVenta[0] !== 1) {
            await transaction.rollback();
            return res.status(400).send({
                mensaje: 'Lo sentimos, no fue posible actualizar la venta.',
            });
        }

        for (let j = 0; j < modInventario.length; j++) {
            // Usar id para buscar el producto (más preciso que nombre)
            const whereClause = modInventario[j].id
                ? { id: modInventario[j].id, id_equipo: usr.equipo }
                : { nombre: modInventario[j].nombre || modInventario[j].descripcion, id_equipo: usr.equipo };

            let updateInventario = await ca_productos.increment(
                {
                    stock: (modInventario[j].cantidad)
                },
                {
                    where: whereClause,
                    transaction
                },
            )

            if (!updateInventario || updateInventario[0][1] !== 1) {
                await transaction.rollback();
                return res.status(400).send({
                    mensaje: 'Lo sentimos, no fue posible actualizar la venta.',
                });
            }
        }

        await transaction.commit()

        return res.status(200).json({ mensaje: "Venta actualizada con éxito." })

    } catch (error) {
        console.error(error)
        await transaction.rollback();
        return res.status(500).json({ msg: error })
    }

}

async function remove(req, res) {

    let transaction

    try {

        let usr = auth.decodeAuth(req)

        if (usr.rol != config.api.rol.administrador && usr.rol != config.api.rol.root) {
            return res.status(400).json({ mensaje: config.api.error_general })
        }

        let producto = await ca_ventas.findOne({
            attributes: ['id', 'productos'],
            where: {
                id: req.params.id,
                id_equipo: usr.equipo,
            },
            raw: true,
        })

        if (producto && typeof producto.productos === 'string') {
            try { producto.productos = JSON.parse(producto.productos); } catch (e) { producto.productos = []; }
        }

        producto.productos = producto.productos || [];

        transaction = await db.sequelize.transaction();

        for (let i = 0; i < producto.productos.length; i++) {
            let cantidad = await ca_productos.increment(
                {
                    stock: producto.productos[i].cantidad
                },
                {
                    where: {
                        id: producto.productos[i].id,
                    },
                    transaction
                },
            )

            if (!cantidad || cantidad[0][1] !== 1) {
                await transaction.rollback()
                return res.status(400).json({ mensaje: "No fue posible actualizar el inventario." })
            }

        }

        let row = await ca_ventas.destroy({
            where: {
                id: req.params.id,
                id_equipo: usr.equipo
            }
        }, { transaction })

        if (!row) {
            await transaction.rollback()
            return res.status(400).json({ mensaje: "No fue posible eliminar el registro de la venta" })
        }

        await transaction.commit()

        return res.status(200).json({ mensaje: "Registro de venta eliminado." })

    } catch (error) {
        console.error(error)
        await transaction.rollback()
        return res.status(500).json({ msg: error })
    }

}

async function historialVentas(req, res) {

    let transaction

    try {

        let usr = auth.decodeAuth(req)

        let rows = await ca_historial_ventas.findAll({
            where: {
                id_modificado: req.params.id,
            },
            include: {
                model: ca_usuarios,
                as: 'usuario',
                attributes: ['nombre']
            },
            order: [['fecha_modificacion', 'DESC']],
            raw: true,
        })

        for (let row of rows) {
            if (row.fecha_modificacion) {
                row.fecha_modificacion = moment(new Date(row.fecha_modificacion)).locale('es').format("DD MMM hh:mm a");
            }
            row.usuario_nombre = row["usuario.nombre"]
            delete row.usuario

            if (typeof row.productos === 'string') {
                try { row.productos = JSON.parse(row.productos); } catch (e) { row.productos = []; }
            }

            // Calcular ganancia total desde productos
            let gananciaTotal = 0
            if (row.productos && Array.isArray(row.productos)) {
                for (let p of row.productos) {
                    gananciaTotal += parseFloat(p.ganancia || 0)
                }
            }
            row.ganancia_total = gananciaTotal
        }

        return res.status(200).json(rows)

    } catch (error) {
        console.error(error)
        return res.status(500).json({ msg: error })
    }

}

async function getEstadisticas(req, res) {
    try {
        let usr = auth.decodeAuth(req)

        // Obtener parámetros de filtro
        const fechaDesde = req.query.fechaDesde ? moment(req.query.fechaDesde).tz("America/Mexico_City").format("YYYY-MM-DD") : null
        const fechaHasta = req.query.fechaHasta ? moment(req.query.fechaHasta).add(1, 'day').tz("America/Mexico_City").format("YYYY-MM-DD") : null
        const idUsuario = req.query.idUsuario

        // Construir where clause
        const whereClause = {
            id_equipo: usr.equipo
        }

        // Solo agregar filtro de fecha si se proporciona
        if (fechaDesde && fechaHasta) {
            whereClause.fecha_venta = {
                [op.between]: [fechaDesde, fechaHasta]
            }
        } else if (fechaDesde) {
            whereClause.fecha_venta = {
                [op.gte]: fechaDesde
            }
        } else if (fechaHasta) {
            whereClause.fecha_venta = {
                [op.lte]: fechaHasta
            }
        }
        // Si no hay filtros de fecha, se muestran TODAS las ventas

        if (idUsuario) {
            whereClause.id_usuario = idUsuario
        }

        // Obtener todas las ventas del período
        const ventas = await ca_ventas.findAll({
            where: whereClause,
            raw: true
        })

        // Calcular métricas
        let totalVentas = 0
        let totalGanancia = 0
        let cantidadVentas = ventas.length
        let ventasModificadas = 0
        let cantidadProductosVendidos = 0
        const productosVendidos = {}
        const productosVendidosUnidad = {}
        const productosVendidosPeso = {}
        const vendedoresStats = {}
        const ventasPorDia = {}

        for (let venta of ventas) {
            totalVentas += parseFloat(venta.total_venta || 0)

            if (venta.modificado) {
                ventasModificadas++
            }

            let productosVenta = venta.productos;
            if (typeof productosVenta === 'string') {
                try { productosVenta = JSON.parse(productosVenta); } catch (e) { productosVenta = []; }
            }

            if (productosVenta && Array.isArray(productosVenta)) {
                const productosActivos = productosVenta.filter(p => p.cantidad > 0)

                productosActivos.forEach(p => {
                    cantidadProductosVendidos += p.cantidad

                    // Top productos general
                    if (!productosVendidos[p.id]) {
                        productosVendidos[p.id] = { ...p, cantidad: 0, ganancia: 0 }
                    }
                    productosVendidos[p.id].cantidad += p.cantidad
                    productosVendidos[p.id].ganancia += (p.ganancia || 0)

                    // Top por tipo
                    if (p.tipo_venta === 'peso') {
                        if (!productosVendidosPeso[p.id]) productosVendidosPeso[p.id] = { ...p, cantidad: 0, ganancia: 0 }
                        productosVendidosPeso[p.id].cantidad += p.cantidad
                        productosVendidosPeso[p.id].ganancia += (p.ganancia || 0)
                    } else {
                        if (!productosVendidosUnidad[p.id]) productosVendidosUnidad[p.id] = { ...p, cantidad: 0, ganancia: 0 }
                        productosVendidosUnidad[p.id].cantidad += p.cantidad
                        productosVendidosUnidad[p.id].ganancia += (p.ganancia || 0)
                    }

                    totalGanancia += (p.ganancia || 0)
                })
            }

            // Top vendedores
            const idVendedor = venta.id_usuario || 'unknown'
            if (!vendedoresStats[idVendedor]) {
                vendedoresStats[idVendedor] = { id: idVendedor, nombre: 'Unknown', cantidad_ventas: 0, total_ventas: 0 }
            }
            vendedoresStats[idVendedor].cantidad_ventas++
            vendedoresStats[idVendedor].total_ventas += parseFloat(venta.total_venta || 0)

            // Populate usernames later, for now just create the structure
        }

        // Populate names for top sellers (requires separate user lookup or assumption that frontend has user list)
        // For simplicity, we can fetch users here or just send IDs. 
        // Let's fetch users to be nice.
        const userList = await ca_usuarios.findAll({
            where: { id: Object.keys(vendedoresStats) },
            attributes: ['id', 'nombre'],
            raw: true
        })
        userList.forEach(u => {
            if (vendedoresStats[u.id]) vendedoresStats[u.id].nombre = u.nombre
        })

        return res.status(200).json({
            total_ventas: parseFloat(totalVentas.toFixed(2)),
            cantidad_ventas: cantidadVentas,
            ventas_modificadas: ventasModificadas,
            cantidad_productos: cantidadProductosVendidos,
            ganancia_total: parseFloat(totalGanancia.toFixed(2)),
            top_productos: Object.values(productosVendidos).sort((a, b) => b.cantidad - a.cantidad).slice(0, 10),
            top_productos_unidad: Object.values(productosVendidosUnidad).sort((a, b) => b.cantidad - a.cantidad).slice(0, 10),
            top_productos_peso: Object.values(productosVendidosPeso).sort((a, b) => b.cantidad - a.cantidad).slice(0, 10),
            top_vendedores: Object.values(vendedoresStats).sort((a, b) => b.total_ventas - a.total_ventas).slice(0, 5)
        })

    } catch (error) {
        console.error("Error en estadisticas", error)
        return res.status(500).json({ msg: error.message || error })
    }
}


module.exports = {
    findAll,
    findById,
    create,
    update,
    remove,
    findTotal,
    findMayorVendedores,
    historialVentas,
    getEstadisticas
}