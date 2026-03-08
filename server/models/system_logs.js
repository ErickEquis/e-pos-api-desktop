'use strict';

const config = require('../config/config');

module.exports = (sequelize, DataTypes, Deferrable) => {
  const schema = config.plataformas ? config.plataformas.dbpv.schema : undefined;

  const SystemLogs = sequelize.define(
    'system_logs',
    {
      id: {
        type: DataTypes.STRING,
        primaryKey: true,
        allowNull: false,
        defaultValue: DataTypes.UUIDV4
      },
      level: {
        type: DataTypes.STRING(10),
        allowNull: false,
      },
      account_id: {
        type: DataTypes.STRING,
        allowNull: true,
      },
      message: {
        type: DataTypes.TEXT,
        allowNull: false,
      },
      user_id: {
        type: DataTypes.STRING,
        allowNull: true,
      },
      endpoint: {
        type: DataTypes.STRING(255),
        allowNull: true,
      },
      method: {
        type: DataTypes.STRING(10),
        allowNull: true,
      },
      request_payload: {
        type: DataTypes.JSON,
        allowNull: true,
      },
      request_params: {
        type: DataTypes.JSON,
        allowNull: true,
      },
      meta: {
        type: DataTypes.JSON,
        allowNull: true,
      },
      timestamp: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: DataTypes.NOW
      }
    },
    {
      timestamps: false,
      charset: 'UTF8',
      ...(schema ? { schema } : {}),
      indexes: [
        {
          name: 'idx_system_logs_account_timestamp',
          fields: ['account_id', 'timestamp']
        },
        {
          name: 'idx_system_logs_level',
          fields: ['level']
        }
      ]
    }
  );

  SystemLogs.associate = (models) => {
    // Definimos la asociación para permitir JOINS de búsqueda
    SystemLogs.belongsTo(models.ca_usuarios, {
      foreignKey: 'user_id', // El campo en system_logs
      targetKey: 'id',       // El campo en ca_usuarios
      as: 'ca_usuario'
    });
  };

  return SystemLogs;
};