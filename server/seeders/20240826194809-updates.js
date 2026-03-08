'use strict';

const config = require('../config/config')

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {

    const schema = config.plataformas.dbpv.schema;

    // Update de slug
    // let array_ids = [0, 10, 11]
    // for (let i = 0; i < array_ids.length; i++) {
    //   await queryInterface.bulkUpdate({ tableName: 'ca_roles', schema: schema },
    //     { permisos: '{"equipo": {"icon": "groups", "slug": "/point/user/equipo"}, "ventas": {"icon": "payments", "slug": "/point/user/ventas"}, "notificaciones": {"icon": "notifications", "slug": "/point/user/notificaciones"}}' }, { id: array_ids[i] }
    //   )
    // }

    // // Agregar columna cuentas_clabe a ca_equipos 23/Nov/2025
    // await queryInterface.sequelize.query(`
    //   ALTER TABLE ${schema}.ca_equipos 
    //   ADD COLUMN cuentas_clabe JSONB DEFAULT '[]'::jsonb;
    // `);

    // // Agregar columna metodo_pago a ca_ventas 23/Nov/2025
    // await queryInterface.sequelize.query(`
    //   ALTER TABLE ${schema}.ca_ventas 
    //   ADD COLUMN metodo_pago VARCHAR(20) DEFAULT NULL;
    // `);

    // // Agregar columna cuenta_clabe a ca_ventas 23/Nov/2025
    // await queryInterface.sequelize.query(`
    //   ALTER TABLE ${schema}.ca_ventas 
    //   ADD COLUMN cuenta_clabe VARCHAR(4) DEFAULT NULL;
    // `);

  },

  async down(queryInterface, Sequelize) {
    /**
     * Add commands to revert seed here.
     *
     * Example:
     * await queryInterface.bulkDelete('People', null, {});
     */
  }
};
