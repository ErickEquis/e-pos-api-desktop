const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../../.env') });

const config = {
    "development": {
        "username": (process.env.DB_USERNAME),
        "password": (process.env.DB_PASSWORD),
        "database": (process.env.DB_NAME),
        "host": (process.env.DB_HOST),
        "dialect": "postgres",
        "dialectOptions": {
            "useUTC": false
        },
        "timezone": "-06:00"
    },
    "test": {
        "username": (process.env.DB_USERNAME),
        "password": (process.env.DB_PASSWORD),
        "database": (process.env.DB_NAME),
        "host": (process.env.DB_HOST),
        "dialect": "postgres",
        "dialectOptions": {
            "useUTC": false
        },
        "timezone": "-06:00"
    },
    "production": {
        "username": (process.env.DB_USERNAME),
        "password": (process.env.DB_PASSWORD),
        "database": (process.env.DB_NAME),
        "host": (process.env.DB_HOST),
        "port": (process.env.DB_PORT || 5432),
        "dialect": "postgres",
        "dialectOptions": {
            "useUTC": false,
            "ssl": process.env.DB_SSL === "true" ? {
                "require": true,
                "rejectUnauthorized": false
            } : false
        },
        "timezone": "-06:00"
    },
    "desktop": {
        "dialect": "sqlite",
        "storage": process.env.SQLITE_DB_PATH || path.resolve(__dirname, '../../epos_local.sqlite'),
        "logging": false
    },
    "plataformas": {
        "dbpv": {
            "schema": process.env.NODE_ENV === 'desktop' ? undefined : "public"
        }
    },
    "token_secret": (process.env.JWT_SECRET),
    "api": {
        "base_path": "/api",
        "rol": {
            "root": 0,
            "administrador": 10,
            "empleado": 11
        },
        "notifiaciones": {
            "categoria": {
                "inventario": 1,
                "equipo": 2,
                "ventas": 3
            }
        },
        "error_general": "Sin autorización.",
        "mail": (process.env.EMAIL_ADDRESS),
        "token_mail": (process.env.EMAIL_TOKEN),
        "mailjet": {
            "api_key": (process.env.API_KEY_MAILJET),
            "secret_key": (process.env.SECRET_KEY_MAILJET),
            "from_email": (process.env.MAILJET_FROM_EMAIL || process.env.EMAIL_ADDRESS),
            "from_name": (process.env.MAILJET_FROM_NAME || "e-POS")
        }
    }
};

module.exports = config;