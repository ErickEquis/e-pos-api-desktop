'use strict'

const ca_ventas = require('../models').ca_ventas
const ca_productos = require('../models').ca_productos
const ca_usuarios = require('../models').ca_usuarios

const auth = require('../services/auth')
const db = require('../models/index')
const op = db.Sequelize.Op
const config = require('../config/config')

const moment = require('moment')

async function getDashboard(req, res) {

    try {

        let usr = auth.decodeAuth(req)

        const total_venta = await ca_ventas.sum('total_venta', {
            where: {
                id_equipo: usr.equipo,
                fecha_venta: {
                    [op.between]:
                        [
                            moment().tz("America/Mexico_City").format("YYYY-MM-DD"),
                            moment().add(1, 'day').tz("America/Mexico_City").format("YYYY-MM-DD")
                        ]
                }
            }
        })

        const ventas = await ca_ventas.findAll({
            where: {
                id_equipo: usr.equipo,
                fecha_venta: {
                    [op.between]:
                        [
                            moment().tz("America/Mexico_City").format("YYYY-MM-DD"),
                            moment().add(1, 'day').tz("America/Mexico_City").format("YYYY-MM-DD")
                        ]
                },
            },
            raw: true
        })

        const productos = await ca_productos.findAll({
            where: {
                id_equipo: usr.equipo
            },
            raw: true
        })

        const productos_stock_bajo = await ca_productos.findAll({
            where: {
                id_equipo: usr.equipo,
                stock: {
                    [op.lt]: 10
                }
            },
            raw: true
        })

        const usuarios_activos = await ca_usuarios.count({
            where: {
                id_equipo: usr.equipo,
                estatus: true
            }
        })

        const usuarios_inactivos = await ca_usuarios.count({
            where: {
                id_equipo: usr.equipo,
                estatus: false
            }
        })

        const rows = {
            total_venta: total_venta ?? 0,
            ventas: ventas,
            productos: productos,
            productos_stock_bajo: productos_stock_bajo,
            usuarios_activos: usuarios_activos,
            usuarios_inactivos: usuarios_inactivos
        }
        return res.status(200).json(rows)

    } catch (error) {
        console.error(error)
        return res.status(500).json({ mensaje: config.api.error_general })
    }
}


module.exports = {
    getDashboard
}