'use strict';

const config = require('../config/config')
const schema = config.plataformas.dvpv

module.exports = {
  up: async function (queryInterface, DataTypes) {

    await queryInterface.bulkDelete({
      tableName: 'SequelizeMeta',
      where: {},
      options: { truncate: true },
    });

    await queryInterface.createTable('ca_equipos', {
      id: {
        type: DataTypes.BIGINT,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false,
        unique: true
      },
      nombre: {
        type: DataTypes.STRING,
        allowNull: true,
      },
      integrantes: {
        type: DataTypes.JSONB,
        allowNull: true,
      },
      cuentas_clabe: {
        type: DataTypes.JSONB,
        allowNull: true,
        defaultValue: [],
      },
    },
      {
        charset: 'UTF8',
        schema: schema
      });

    await queryInterface.createTable('ca_roles', {
      id: {
        type: DataTypes.BIGINT,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false,
      },
      descripcion: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      is_admin: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: false,
      },
      permisos: {
        type: DataTypes.JSONB,
        allowNull: false,
      },
      estatus: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: true,
      },
    },
      {
        charset: 'UTF8',
        schema: schema
      });

    await queryInterface.createTable('ca_usuarios', {
      id: {
        type: DataTypes.BIGINT,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false,
      },
      id_rol: {
        type: DataTypes.BIGINT,
        allowNull: false,
        references: {
          model: {
            schema: schema,
            tableName: 'ca_roles',
          },
          key: 'id',
        },
      },
      id_equipo: {
        type: DataTypes.BIGINT,
        allowNull: false,
        references: {
          model: {
            schema: schema,
            tableName: 'ca_equipos',
          },
          key: 'id',
        },
      },
      nombre: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      contrasenia: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      correo: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      ultimo_acceso: {
        type: DataTypes.DATE,
        allowNull: true,
      },
      estatus: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: true,
      },
    },
      {
        charset: 'UTF8',
        schema: schema
      });

    await queryInterface.createTable('ca_productos', {
      id: {
        type: DataTypes.BIGINT,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false,
      },
      id_equipo: {
        type: DataTypes.BIGINT,
        allowNull: false,
        references: {
          model: {
            schema: schema,
            tableName: 'ca_equipos',
          },
          key: 'id',
        },
      },
      nombre: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      descripcion: {
        type: DataTypes.STRING,
        allowNull: true,
      },
      categoria: {
        type: DataTypes.STRING,
      },
      precio: {
        type: DataTypes.FLOAT,
        allowNull: false,
      },
      costo_compra: {
        type: DataTypes.FLOAT,
        allowNull: true,
      },
      stock: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      tipo_venta: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      codigo: {
        type: DataTypes.STRING,
        allowNull: true,
      },
      logical_delete: {
        type: DataTypes.DATE,
        allowNull: true
      },
      estatus: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: true,
      }
    },
      {
        charset: 'UTF8',
        schema: schema
      });

    await queryInterface.createTable('ca_historial_ventas', {
      id: {
        type: DataTypes.BIGINT,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false,
      },
      id_modificado: {
        type: DataTypes.BIGINT,
        allowNull: true,
      },
      id_usuario_modifica: {
        type: DataTypes.BIGINT,
        allowNull: false,
        references: {
          model: {
            schema: schema,
            tableName: 'ca_usuarios',
          },
          key: 'id',
        },
      },
      productos: {
        type: DataTypes.JSONB,
        allowNull: false,
      },
      productos_modificados: {
        type: DataTypes.JSONB,
        allowNull: false,
      },
      total_venta: {
        type: DataTypes.FLOAT,
        allowNull: false,
      },
      total_venta_modificado: {
        type: DataTypes.FLOAT,
        allowNull: false,
      },
      fecha_modificacion: {
        type: DataTypes.DATE,
        allowNull: true,
      },
      fecha_venta_modificada: {
        type: DataTypes.DATE,
        allowNull: true,
      },
    },
      {
        charset: 'UTF8',
        schema: schema
      });

    await queryInterface.createTable('ca_ventas', {
      id: {
        type: DataTypes.BIGINT,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false,
      },
      id_usuario: {
        type: DataTypes.BIGINT,
        allowNull: false,
        references: {
          model: {
            schema: schema,
            tableName: 'ca_usuarios',
          },
          key: 'id',
        },
      },
      id_equipo: {
        type: DataTypes.BIGINT,
        allowNull: false,
        references: {
          model: {
            schema: schema,
            tableName: 'ca_equipos',
          },
          key: 'id',
        },
      },
      productos: {
        type: DataTypes.JSONB,
        allowNull: false,
      },
      total_venta: {
        type: DataTypes.FLOAT,
        allowNull: false,
      },
      modificado: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: false,
      },
      id_modificado: {
        type: DataTypes.BIGINT,
        allowNull: true,
        references: {
          model: {
            schema: schema,
            tableName: "ca_historial_ventas",
          },
          key: 'id',
        }
      },
      fecha_venta: {
        type: DataTypes.DATE,
        allowNull: true,
      },
      metodo_pago: {
        type: DataTypes.STRING,
        allowNull: true,
      },
      cuenta_clabe: {
        type: DataTypes.STRING,
        allowNull: true,
      },
    },
      {
        charset: 'UTF8',
        schema: schema
      });

    await queryInterface.createTable('ca_categoria_notificaciones', {
      id: {
        type: DataTypes.BIGINT,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false,
      },
      descripcion: {
        type: DataTypes.STRING,
        allowNull: false,
      },
    },
      {
        charset: 'UTF8',
        schema: schema
      });

    await queryInterface.createTable('ca_notificaciones', {
      id: {
        type: DataTypes.BIGINT,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false,
      },
      id_equipo: {
        type: DataTypes.BIGINT,
        allowNull: false,
        references: {
          model: {
            schema: schema,
            tableName: 'ca_equipos',
          },
          key: 'id',
        },
      },
      id_categoria: {
        type: DataTypes.BIGINT,
        allowNull: false,
        references: {
          model: {
            schema: schema,
            tableName: 'ca_categoria_notificaciones',
          },
          key: 'id',
        }
      },
      descripcion: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      data: {
        type: DataTypes.JSONB,
        allowNull: false,
      },
      fecha: {
        type: DataTypes.DATE,
        allowNull: false
      },
      estatus: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: true,
      },
    },
      {
        charset: 'UTF8',
        schema: schema
      });

    await queryInterface.createTable('system_logs', {
      id: {
        allowNull: false,
        primaryKey: true,
        type: DataTypes.STRING
      },
      level: {
        type: DataTypes.STRING(10),
        allowNull: false
      },
      account_id: {
        type: DataTypes.STRING,
        allowNull: true
      },
      message: {
        type: DataTypes.TEXT,
        allowNull: false
      },
      user_id: {
        type: DataTypes.STRING,
        allowNull: true
      },
      endpoint: {
        type: DataTypes.STRING(255),
        allowNull: true
      },
      method: {
        type: DataTypes.STRING(10),
        allowNull: true
      },
      request_payload: {
        type: DataTypes.JSON,
        allowNull: true
      },
      request_params: {
        type: DataTypes.JSON,
        allowNull: true
      },
      meta: {
        type: DataTypes.JSON,
        allowNull: true
      },
      timestamp: {
        allowNull: false,
        type: DataTypes.DATE,
        defaultValue: require('sequelize').Sequelize.fn('now')
      }
    });

    await queryInterface.addIndex('system_logs', ['account_id', 'timestamp'], {
      name: 'idx_system_logs_account_timestamp'
    });

    await queryInterface.addIndex('system_logs', ['level'], {
      name: 'idx_system_logs_level'
    });

  },

  async down(queryInterface, Sequelize) { }
};