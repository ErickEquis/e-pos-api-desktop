'use strict'

const db = require('../models/index')
const op = db.Sequelize.Op
const config = require('../config/config')

const ca_productos = require('../models/').ca_productos
const ca_notificaciones = require('../models/').ca_notificaciones

const rules = require('../rules/productos')

const auth = require('../services/auth')

const moment = require('moment')

async function findAll(req, res) {

    try {

        let usr = auth.decodeAuth(req)

        let clausula = {}

        if (req.query.descripcion) {
            clausula = {
                [op.or]: [
                    {
                        nombre: { [op.like]: '%' + req.query.descripcion + '%' }
                    },
                    {
                        descripcion: { [op.like]: '%' + req.query.descripcion + '%' }
                    },
                    {
                        codigo: { [op.like]: '%' + req.query.descripcion + '%' }
                    }
                ],
            }
        }

        if (req.query.venta) {
            clausula.stock = { [op.gt]: 0 }
        }

        clausula.id_equipo = usr.equipo
        clausula.estatus = true

        let rows = await ca_productos.findAll({
            where: clausula,
            order: [['nombre', 'ASC']],
            raw: true,
        });

        return res.status(200).json(rows)

    } catch (error) {
        console.error(error)
        return res.status(500).json({ msg: error })
    }
}

async function findCodigo(req, res) {

    try {

        let usr = auth.decodeAuth(req)

        let row = await ca_productos.findOne({
            where: {
                id_equipo: usr.equipo,
                codigo: req.params.codigo,
                estatus: true
            },
            raw: true
        })

        if (!row) {
            return res.status(400).json({ mensaje: "Producto no encontrado." })
        }

        return res.status(200).json(row)

    } catch (error) {
        console.error(error)
        return res.status(500).json({ msg: error })
    }
}

async function findById(req, res) {

    let json = {}

    try {

        let usr = auth.decodeAuth(req)

        let rule = rules.findById(req)
        if (rule.codigo != 0) {
            json.mensaje = rule.mensaje
            return res.status(400).json(json)
        }

        let row = await ca_productos.findOne({
            where: {
                id_equipo: usr.equipo,
                id: req.params.id,
                stock: { [op.gt]: 0 },
                estatus: true,
            },
        })

        return res.status(200).json(row)

    } catch (error) {
        console.error(error)
        return res.status(500).json({ msg: error })
    }
}

async function create(req, res) {

    let json = {}
    let transaction

    try {

        let usr = auth.decodeAuth(req)

        // Convertir tipos si es necesario
        if (typeof req.body.precio === 'string') {
            req.body.precio = parseFloat(req.body.precio);
        }
        if (req.body.costo_compra !== undefined && req.body.costo_compra !== null && typeof req.body.costo_compra === 'string') {
            req.body.costo_compra = parseFloat(req.body.costo_compra);
        }
        if (typeof req.body.stock === 'string') {
            req.body.stock = parseInt(req.body.stock);
        }

        let rule = rules.create(req.body)
        if (rule.codigo != 0) {
            json.mensaje = rule.mensaje
            return res.status(400).json(json)
        }

        let clausula = {}

        if (req.body.codigo) {
            clausula = {
                [op.or]: {
                    nombre: req.body.nombre,
                    codigo: req.body.codigo,
                },
                id_equipo: usr.equipo,
                estatus: true
            }
        } else {
            clausula = {
                nombre: req.body.nombre,
                id_equipo: usr.equipo,
                estatus: true
            }
        }

        let existeProducto = await ca_productos.findOne({
            where: clausula,
        })

        if (existeProducto) {
            return res.status(400).json({ mensaje: "Lo sentimos, existe un producto con el mismo nombre y/o codigo." })
        }

        // Si el producto tiene estatus = false, se reactiva.
        let is_disabled = await ca_productos.findOne({
            where: {
                id_equipo: usr.equipo,
                nombre: req.body.nombre,
                ...(req.body.codigo && { codigo: req.body.codigo }),
                estatus: false,
            },
            raw: true,
        })

        transaction = await db.sequelize.transaction();

        if (is_disabled) {

            let reactivar_producto = await ca_productos.update(
                {
                    nombre: req.body.nombre,
                    descripcion: req.body.descripcion || null,
                    categoria: req.body.categoria ? req.body.categoria.trim().toLowerCase() : null,
                    stock: req.body.stock,
                    precio: req.body.precio,
                    costo_compra: req.body.costo_compra !== undefined && req.body.costo_compra !== null ? req.body.costo_compra : null,
                    tipo_venta: req.body.tipo_venta,
                    codigo: req.body.codigo || null,
                    estatus: true,
                    logical_delete: null
                },
                {
                    where: {
                        id: is_disabled.id,
                        id_equipo: usr.equipo,
                        nombre: is_disabled.nombre,
                        ...(is_disabled.codigo && { codigo: is_disabled.codigo }),
                    },
                    transaction
                }
            )

            if (!reactivar_producto || reactivar_producto[0] != 1) {
                if (transaction) await transaction.rollback();
                return res.status(400).send({
                    mensaje: 'Lo sentimos, no fue posible agregar el producto.',
                });
            }

        } else {
            let newProducto = await ca_productos.create({
                id_equipo: usr.equipo,
                nombre: req.body.nombre,
                descripcion: req.body.descripcion || null,
                categoria: req.body.categoria ? req.body.categoria.trim().toLowerCase() : null,
                precio: req.body.precio,
                costo_compra: req.body.costo_compra !== undefined && req.body.costo_compra !== null ? req.body.costo_compra : null,
                stock: req.body.stock,
                tipo_venta: req.body.tipo_venta,
                codigo: req.body.codigo || null,
                estatus: true
            }, { transaction })

            if (!newProducto) {
                if (transaction) await transaction.rollback();
                return res.status(400).send({
                    mensaje: 'Lo sentimos, no fue posible agregar el producto.',
                });
            }

        }

        if (transaction) await transaction.commit();

        json.mensaje = "Producto creado con éxito."

        return res.status(200).json(json)

    } catch (error) {
        console.error(error)
        if (transaction) await transaction.rollback()
        return res.status(500).json({ msg: error })
    }
}

async function update(req, res) {

    let json = {}
    let transaction

    try {

        let usr = auth.decodeAuth(req)

        // Convertir tipos si es necesario
        if (typeof req.body.precio === 'string') {
            req.body.precio = parseFloat(req.body.precio);
        }
        if (req.body.costo_compra !== undefined && req.body.costo_compra !== null && typeof req.body.costo_compra === 'string') {
            req.body.costo_compra = parseFloat(req.body.costo_compra);
        }
        if (typeof req.body.stock === 'string') {
            req.body.stock = parseInt(req.body.stock);
        }

        let rule = rules.update(req.body)
        if (rule.codigo != 0) {
            json.mensaje = rule.mensaje
            return res.status(400).json(json)
        }

        transaction = await db.sequelize.transaction()

        let updateProducto = await ca_productos.update({
            nombre: req.body.nombre,
            descripcion: req.body.descripcion || null,
            categoria: req.body.categoria ? req.body.categoria.trim().toLowerCase() : null,
            precio: req.body.precio,
            costo_compra: req.body.costo_compra !== undefined && req.body.costo_compra !== null ? req.body.costo_compra : null,
            stock: req.body.stock,
            tipo_venta: req.body.tipo_venta,
            codigo: req.body.codigo || null,
        },
            {
                where: {
                    id_equipo: usr.equipo,
                    id: req.params.id,
                    estatus: true,
                }, transaction
            })

        if (!updateProducto || updateProducto[0] != 1) {
            if (transaction) await transaction.rollback();
            return res.status(400).send({
                mensaje: 'Lo sentimos, no fue posible actualizar el producto.',
            });
        }

        if (transaction) await transaction.commit();

        json.mensaje = "Producto actualizado con exito."

        return res.status(200).json(json)
    } catch (error) {
        console.error(error)
        if (transaction) await transaction.rollback()
        return res.status(500).json({ msg: error })
    }
}

// async function remove(req, res) {

//     let json = {}

//     try {

//         let usr = auth.decodeAuth(req)

//         let rule = rules.remove(req)
//         if (rule.codigo != 0) {
//             json.mensaje = rule.mensaje
//             return res.status(400).json(json)
//         }

//         let transaction = await db.sequelize.transaction()

//         let deleteProducto = await ca_productos.destroy({
//             where: {
//                 id_equipo: usr.equipo,
//                 id: req.params.id
//             }, transaction
//         })

//         if (!deleteProducto) {
//             await transaction.rollback();
//             return res.status(400).send({
//                 mensaje: 'Lo sentimos, no fue posible eliminar el producto.',
//             });
//         }

//         await transaction.commit();

//         json.mensaje = "Producto eliminado con exito."

//         res.status(200).json(json)

//     } catch (error) {
//         console.error(error)
//         return res.status(500).json({ msg: error })
//     }
// }

async function notificacionesInventario() {

    let transaction

    try {

        let id_equipos = await ca_productos.findAll({
            attributes: ['id_equipo'],
            group: ['id_equipo'],
            raw: true
        })

        let productos
        var arrNotificacion = []

        for (let i = 0; i < id_equipos.length; i++) {
            productos = await ca_productos.findAll({
                attributes: ['descripcion', 'stock'],
                where: {
                    id_equipo: id_equipos[i].id_equipo,
                    stock: {
                        [op.lt]: [10]
                    }
                },
                raw: true,
            })
            if (productos.length != 0) {
                arrNotificacion.push(
                    {
                        id_equipo: id_equipos[i].id_equipo,
                        id_categoria: config.api.notifiaciones.categoria.inventario,
                        data: productos,
                        descripcion: "Stock bajo",
                    }
                )
            }
        }

        let updateNotificacion

        transaction = await db.sequelize.transaction()

        for (let j = 0; j < arrNotificacion.length; j++) {
            updateNotificacion = await ca_notificaciones.create({
                id_equipo: arrNotificacion[j].id_equipo,
                id_categoria: arrNotificacion[j].id_categoria,
                data: arrNotificacion[j].data,
                descripcion: arrNotificacion[j].descripcion,
                fecha: moment().tz("America/Mexico_City")
            }, { transaction })

            if (!updateNotificacion) {
                await transaction.rollback();
                console.error('Error al enviar notificacion.')
                return
            }
        }

        await transaction.commit()

        console.log('Notificaciones enviadas.')

        return res.status(200)

    } catch (error) {
        await transaction.rollback()
        console.error(error)
    }

}

async function logicalDelete(req, res) {

    let transaction

    try {

        let usr = auth.decodeAuth(req)

        let producto = await ca_productos.findOne({
            attributes: ['estatus'],
            where: {
                id: req.params.id,
                id_equipo: usr.equipo
            },
            raw: true,
        })

        if (!producto) {
            return res.status(400).json({ mensaje: 'No fue posible encontrar el producto.' })
        }

        transaction = await db.sequelize.transaction();

        let logicalProducto = await ca_productos.update(
            {
                estatus: !producto.estatus,
                logical_delete: moment().tz("America/Mexico_City")
            },
            {
                where: {
                    id: req.params.id,
                    id_equipo: usr.equipo
                },
                transaction
            }
        )

        if (!logicalProducto || logicalProducto[0] != 1) {
            await transaction.rollback()
            return res.status(400).json({ mensaje: 'No fue posible eliminar el producto.' })
        }

        await transaction.commit()

        return res.status(200).json({ mensaje: 'Producto eliminado.' })

    } catch (error) {
        console.error(error)
        await transaction.rollback()
        return res.status(500).json({ msg: error })
    }

}

async function deleteProductos() {

    let transaction

    try {

        let productos = await ca_productos.findAll({
            attributes: ['id'],
            where: {
                logical_delete: moment().add(-7, 'days').tz("America/Mexico_City").format("YYYY-MM-DD"),
                estatus: false
            },
            raw: true,
        })

        transaction = await db.sequelize.transaction()

        if (productos) {

            for (let i = 0; i < productos.length; i++) {
                let deleteProducto = await ca_productos.destroy({
                    where: {
                        id: productos[i].id
                    },
                    transaction
                })

                if (!deleteProducto) {
                    console.log(`El producto con id ${i} no pudo ser eliminado`)
                    await transaction.rollback()
                }
            }

        }

        console.log('Cron: Productos.')

        await transaction.commit();

        return res.status(200)

    } catch (error) {
        console.error(error)
        await transaction.rollback()
        return res.status(500).json({ msg: error })
    }

}

async function importar(req, res) {
    let json = {
        codigo: 0,
        mensaje: "Éxito",
        resultados: {
            creados: 0,
            actualizados: 0,
            errores: []
        }
    }

    let transaction

    try {
        let usr = auth.decodeAuth(req)

        if (!req.body.productos || !Array.isArray(req.body.productos)) {
            json.codigo = 1
            json.mensaje = "Se requiere un array de productos"
            return res.status(400).json(json)
        }

        const productos = req.body.productos

        if (productos.length === 0) {
            json.codigo = 1
            json.mensaje = "No se proporcionaron productos para importar"
            return res.status(400).json(json)
        }

        transaction = await db.sequelize.transaction()

        for (let i = 0; i < productos.length; i++) {
            const productoData = productos[i]
            const rowNumber = productoData.rowNumber || i + 1

            try {
                // Validar datos del producto
                let rule = rules.create(productoData)
                if (rule.codigo != 0) {
                    json.resultados.errores.push({
                        fila: rowNumber,
                        descripcion: productoData.nombre || "Sin nombre",
                        error: rule.mensaje
                    })
                    continue
                }

                // Convertir tipos si es necesario
                let precio = productoData.precio
                if (typeof precio === 'string') {
                    precio = parseFloat(precio)
                }

                let costo_compra = productoData.costo_compra
                if (costo_compra !== undefined && costo_compra !== null && typeof costo_compra === 'string') {
                    costo_compra = parseFloat(costo_compra)
                }

                let stock = productoData.stock
                if (typeof stock === 'string') {
                    stock = parseInt(stock)
                }

                // Normalizar categoría
                const categoria = productoData.categoria ? productoData.categoria.trim().toLowerCase() : null

                // Buscar si existe el producto
                let clausula = {}

                if (productoData.codigo) {
                    clausula = {
                        [op.or]: [
                            { nombre: productoData.nombre },
                            { codigo: productoData.codigo }
                        ],
                        id_equipo: usr.equipo,
                        estatus: true
                    }
                } else {
                    clausula = {
                        nombre: productoData.nombre,
                        id_equipo: usr.equipo,
                        estatus: true
                    }
                }

                let existeProducto = await ca_productos.findOne({
                    where: clausula,
                    transaction
                })

                if (existeProducto) {
                    // Actualizar producto existente
                    let updateProducto = await ca_productos.update({
                        nombre: productoData.nombre,
                        descripcion: productoData.descripcion || null,
                        categoria: categoria,
                        precio: precio,
                        costo_compra: costo_compra !== undefined && costo_compra !== null ? costo_compra : null,
                        stock: stock,
                        tipo_venta: productoData.tipo_venta,
                        codigo: productoData.codigo || null,
                    }, {
                        where: {
                            id: existeProducto.id,
                            id_equipo: usr.equipo,
                            estatus: true,
                        },
                        transaction
                    })

                    if (updateProducto && updateProducto[0] === 1) {
                        json.resultados.actualizados++
                    } else {
                        json.resultados.errores.push({
                            fila: rowNumber,
                            descripcion: productoData.nombre || "Sin nombre",
                            error: "No se pudo actualizar el producto"
                        })
                    }
                } else {
                    // Verificar si existe deshabilitado para reactivarlo
                    let is_disabled = await ca_productos.findOne({
                        where: {
                            id_equipo: usr.equipo,
                            nombre: productoData.nombre,
                            ...(productoData.codigo && { codigo: productoData.codigo }),
                            estatus: false,
                        },
                        transaction
                    })

                    if (is_disabled) {
                        // Reactivar producto
                        let reactivar_producto = await ca_productos.update({
                            nombre: productoData.nombre,
                            descripcion: productoData.descripcion || null,
                            categoria: categoria,
                            stock: stock,
                            precio: precio,
                            costo_compra: costo_compra !== undefined && costo_compra !== null ? costo_compra : null,
                            tipo_venta: productoData.tipo_venta,
                            codigo: productoData.codigo || null,
                            estatus: true,
                            logical_delete: null
                        }, {
                            where: {
                                id: is_disabled.id,
                                id_equipo: usr.equipo,
                            },
                            transaction
                        })

                        if (reactivar_producto && reactivar_producto[0] === 1) {
                            json.resultados.actualizados++
                        } else {
                            json.resultados.errores.push({
                                fila: rowNumber,
                                descripcion: productoData.nombre || "Sin nombre",
                                error: "No se pudo reactivar el producto"
                            })
                        }
                    } else {
                        // Crear nuevo producto
                        let newProducto = await ca_productos.create({
                            id_equipo: usr.equipo,
                            nombre: productoData.nombre,
                            descripcion: productoData.descripcion || null,
                            categoria: categoria,
                            precio: precio,
                            costo_compra: costo_compra !== undefined && costo_compra !== null ? costo_compra : null,
                            stock: stock,
                            tipo_venta: productoData.tipo_venta,
                            codigo: productoData.codigo || null,
                            estatus: true
                        }, { transaction })

                        if (newProducto) {
                            json.resultados.creados++
                        } else {
                            json.resultados.errores.push({
                                fila: rowNumber,
                                descripcion: productoData.nombre || "Sin nombre",
                                error: "No se pudo crear el producto"
                            })
                        }
                    }
                }
            } catch (error) {
                console.error(`Error procesando producto en fila ${rowNumber}:`, error)
                json.resultados.errores.push({
                    fila: rowNumber,
                    descripcion: productoData.nombre || "Sin nombre",
                    error: error.message || "Error al procesar el producto"
                })
            }
        }

        await transaction.commit()

        // Construir mensaje de resumen
        const totalProcesados = json.resultados.creados + json.resultados.actualizados
        if (totalProcesados > 0) {
            json.mensaje = `Se importaron ${json.resultados.creados} producto(s) nuevo(s) y se actualizaron ${json.resultados.actualizados} producto(s) existente(s).`
            if (json.resultados.errores.length > 0) {
                json.mensaje += ` ${json.resultados.errores.length} producto(s) tuvieron errores.`
            }
        } else {
            json.codigo = 1
            json.mensaje = "No se pudo importar ningún producto. Revise los errores."
        }

        return res.status(200).json(json)

    } catch (error) {
        console.error("Error en importación masiva:", error)
        if (transaction) await transaction.rollback()
        json.codigo = 1
        json.mensaje = "Error al procesar la importación: " + error.message
        return res.status(500).json(json)
    }
}

module.exports = {
    findAll,
    findById,
    findCodigo,
    create,
    update,
    importar,
    // remove,
    notificacionesInventario,
    logicalDelete,
    deleteProductos
}