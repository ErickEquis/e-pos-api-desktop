if (process.env.NODE_ENV !== 'desktop') {
    require('dotenv').config();
}
const express = require("express")
const http = require('http')
const cors = require('cors')
const cron = require('node-cron');
const fs = require('fs');
const { notificacionesInventario, deleteProductos } = require('./server/controllers/productos')

const app = express()
// Permite JSON (middleware)
const bodyParser = require('body-parser');
// req & res htttp
const morgan = require('morgan');

process.on('uncaughtException', (err) => {
    console.error('CRITICAL UNCAUGHT EXCEPTION:', err);
    process.exit(1);
});
process.on('unhandledRejection', (reason, promise) => {
    console.error('CRITICAL UNHANDLED REJECTION:', reason);
    process.exit(1);
});

const server = http.createServer(app)

// Use environment variable PORT or default to 8880
const port = process.env.PORT || 8880

const db = require('./server/models');
const { Umzug, SequelizeStorage } = require('umzug');

db.sequelize.authenticate()
    .then(() => {
        console.log('Base de datos conectada.');
        if (process.env.NODE_ENV === 'desktop') {
            console.log('Entorno Desktop detectado. Apagando Foreign Keys y sincronizando esquema SQLite...');
            return db.sequelize.query('PRAGMA foreign_keys = OFF')
                .then(() => db.sequelize.sync({ alter: true }))
                .then(() => db.sequelize.query('PRAGMA foreign_keys = ON'));
        }
    })
    .then(async () => {
        if (process.env.NODE_ENV === 'desktop') {
            console.log('Esquema de base de datos sincronizado. Ejecutando Seeders iniciales...');
            // Ejecutamos los seeders automáticamente en SQLite
            const umzug = new Umzug({
                migrations: {
                    glob: 'server/seeders/*.js',
                    resolve: ({ name, path, context }) => {
                        const migration = require(path);
                        return {
                            name,
                            up: async () => migration.up(context, db.Sequelize),
                            down: async () => migration.down(context, db.Sequelize),
                        };
                    },
                },
                context: db.sequelize.getQueryInterface(),
                storage: new SequelizeStorage({ sequelize: db.sequelize, tableName: 'SequelizeData' }),
                logger: console,
            });
            await umzug.up();
            console.log('Seeders ejecutados con éxito.');
        }

        server.listen(port, () => {
            const actualPort = server.address().port;
            console.log(`__APP_PORT__=${actualPort}`);
            console.log(`Servidor en puerto ${actualPort}`)
            console.log(`Ambiente: ${process.env.NODE_ENV || 'development'}`)
            if (process.send) {
                process.send({ type: 'port', port: actualPort });
            }
        });
    })
    .catch((err) => {
        console.error('ERROR FATAL: Falló la conexión o sincronización de la Base de Datos.', err);
        process.exit(1);
    });

app.use(morgan('dev'))
app.use(bodyParser.json())
app.use(cors())

// Middleware de Logs Automáticos (captura las peticiones significativas hacia system_logs)
const { logGlobalActivity } = require('./server/controllers/system_logs');
app.use(logGlobalActivity);

const path = require('path');
const routesPath = path.join(__dirname, 'server', 'routes');
fs
    .readdirSync(routesPath)
    .forEach((file) => {
        if (file.endsWith('.js')) {
            require(path.join(routesPath, file))(app);
        }
    })

if (process.env.NODE_ENV !== 'desktop') {
    try {
        cron.schedule('0 1 * * *', async () => {
            try {
                await notificacionesInventario()
                await deleteProductos()
            } catch (error) {
                console.error(error)
            }
        });
    } catch (e) {
        console.error("Failed to start cron job: ", e);
    }
}