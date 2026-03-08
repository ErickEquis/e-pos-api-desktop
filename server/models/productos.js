'use strict'

const config = require('../config/config');

const ca_equipos = require('./equipos')

const schema = config.plataformas.dbpv;

module.exports = (sequelize, DataTypes, Deferrable) => {
    let ca_productos = sequelize.define('ca_productos', {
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
                model: 'ca_equipos',
                key: 'id',
                deferrable: Deferrable.INITIALLY_IMMEDIATE
            }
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
        },
    }, {
        timestamps: false,
        charset: 'UTF8',
        ...(schema.schema ? { schema: schema.schema } : {})
    });

    ca_productos.associate = (models) => {
        ca_productos.belongsTo(models.ca_equipos, {
            through: models.ca_equipos,
            foreignKey: 'id_equipo',
        });
    };

    return ca_productos;
};