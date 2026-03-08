'use strict';

const config = require('../config/config')

module.exports = {
  up: async function (queryInterface, Sequelize) {
    const isSqlite = config.dialect === 'sqlite';
    const schema = config.plataformas?.dbpv?.schema;

    const getOptions = (tableName) => {
      // Para SQLite, el schema siempre es null/undefined para evitar 'main.undefined'
      return (isSqlite || !schema) ? { tableName } : { tableName, schema };
    };

    const insertSafely = async (tableName, data) => {
      try {
        await queryInterface.bulkInsert(getOptions(tableName), data);
      } catch (error) {
        if (error.name === 'SequelizeUniqueConstraintError') {
          console.log(`[Seeders] Ignorando datos iniciales pre-existentes en ${tableName}`);
        } else {
          throw error;
        }
      }
    };

    await insertSafely('ca_roles', [
      { id: 0, descripcion: "Root", permisos: '{}', estatus: true },
      { id: 10, descripcion: "Administrador", permisos: '{}', estatus: true },
      { id: 11, descripcion: "Empleado", permisos: '{}', estatus: true },
    ]);

    await insertSafely('ca_equipos', [
      { id: -9999, nombre: "Admin" },
      { id: -1, nombre: "Dittos", integrantes: '{"id": [2, 3]}' },
      { id: -2, nombre: "Chimuelos", integrantes: '{"id": [4, 5]}' },
    ]);

    await insertSafely('ca_usuarios', [
      { id: -1, id_rol: 0, id_equipo: -9999, nombre: "root", contrasenia: "$2b$10$hwwdiY7KODLyhxVYmcTwoe/CZe2OYVvzrSBwEMLsZSp.SsCpE2rue", correo: "root@correo.com", estatus: true },
      { id: -2, id_rol: 10, id_equipo: -1, nombre: "Terry", contrasenia: "$2b$10$hwwdiY7KODLyhxVYmcTwoe/CZe2OYVvzrSBwEMLsZSp.SsCpE2rue", correo: "terry@correo.com", estatus: true },
      { id: -3, id_rol: 11, id_equipo: -1, nombre: "Gorda", contrasenia: "$2b$10$hwwdiY7KODLyhxVYmcTwoe/CZe2OYVvzrSBwEMLsZSp.SsCpE2rue", correo: "gorda@correo.com", estatus: true },
      { id: -4, id_rol: 10, id_equipo: -2, nombre: "Erick", contrasenia: "$2b$10$hwwdiY7KODLyhxVYmcTwoe/CZe2OYVvzrSBwEMLsZSp.SsCpE2rue", correo: "erick@correo.com", estatus: true },
      { id: -5, id_rol: 11, id_equipo: -2, nombre: "Jonas", contrasenia: "$2b$10$hwwdiY7KODLyhxVYmcTwoe/CZe2OYVvzrSBwEMLsZSp.SsCpE2rue", correo: "jonas@correo.com", estatus: true },
      { id: -6, id_rol: 11, id_equipo: -2, nombre: "Omar", contrasenia: "$2b$10$hwwdiY7KODLyhxVYmcTwoe/CZe2OYVvzrSBwEMLsZSp.SsCpE2rue", correo: "omar@correo.com", estatus: true },
    ]);

    await insertSafely('ca_productos', [
      { id: -1, id_equipo: -1, nombre: "croqueta", descripcion: "Croqueta para perros", categoria: 'bebida', precio: 10, costo_compra: 6, stock: 25, tipo_venta: "unidad", codigo: null, estatus: true },
      { id: -2, id_equipo: -1, nombre: "crema", descripcion: "Crema facial", categoria: '', precio: 25, costo_compra: 15, stock: 25, tipo_venta: "peso", codigo: null, estatus: true },
      { id: -3, id_equipo: -1, nombre: "gel", descripcion: "Gel antibacterial", categoria: 'bebida', precio: 12, costo_compra: 7, stock: 25, tipo_venta: "unidad", codigo: null, estatus: true },
      { id: -4, id_equipo: -1, nombre: "agua", descripcion: "Agua purificada", categoria: '', precio: 5, costo_compra: 3, stock: 25, tipo_venta: "peso", codigo: null, estatus: true },
      { id: -5, id_equipo: -1, nombre: "dulce", descripcion: "Dulce de leche", categoria: 'bebida', precio: .50, costo_compra: 0.25, stock: 25, tipo_venta: "unidad", codigo: null, estatus: true },
      { id: -6, id_equipo: -2, nombre: "croqueta", descripcion: "Croqueta para gatos", categoria: '', precio: 11.20, costo_compra: 7, stock: 25, tipo_venta: "peso", codigo: null, estatus: true },
      { id: -7, id_equipo: -2, nombre: "crema", descripcion: "Crema corporal", categoria: 'bebida', precio: 20, costo_compra: 12, stock: 25, tipo_venta: "unidad", codigo: null, estatus: true },
      { id: -8, id_equipo: -2, nombre: "gel", descripcion: "Gel para el cabello", categoria: '', precio: 10, costo_compra: 6, stock: 25, tipo_venta: "peso", codigo: null, estatus: true },
      { id: -9, id_equipo: -2, nombre: "agua", descripcion: "Agua mineral", categoria: 'bebida', precio: 12, costo_compra: 7, stock: 25, tipo_venta: "unidad", codigo: null, estatus: true },
      { id: -10, id_equipo: -2, nombre: "dulce", descripcion: "Dulce de azúcar", categoria: '', precio: 1, costo_compra: 0.60, stock: 25, tipo_venta: "peso", codigo: null, estatus: true }
    ]);

    await insertSafely('ca_categoria_notificaciones', [
      { id: 1, descripcion: "Inventario" },
      { id: 2, descripcion: "Equipo" },
      { id: 3, descripcion: "Ventas" },
    ]);
  },

  async down(queryInterface, Sequelize) { }
};
