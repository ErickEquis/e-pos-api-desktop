'use strict'

const { system_logs, ca_usuarios } = require('../models');
const { Op } = require('sequelize');
const moment = require('moment');

async function getLogs(req, res) {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 50;
        const offset = (page - 1) * limit;

        const { level, endpoint_search, user_id, startDate, endDate } = req.query;

        let whereClause = {};

        if (level && level !== 'all') {
            whereClause.level = level;
        }

        if (user_id && user_id !== 'all') {
            whereClause.user_id = user_id;
        }

        if (endpoint_search) {
            whereClause.endpoint = {
                [Op.like]: `%${endpoint_search}%`
            };
        }

        // Filtro por rango de fechas
        if (startDate || endDate) {
            whereClause.timestamp = {};
            if (startDate) {
                // De las 00:00:00 del día de inicio
                whereClause.timestamp[Op.gte] = moment(startDate).startOf('day').toDate();
            }
            if (endDate) {
                // Hasta las 23:59:59 del día de fin
                whereClause.timestamp[Op.lte] = moment(endDate).endOf('day').toDate();
            }
        }

        const { count, rows } = await system_logs.findAndCountAll({
            where: whereClause,
            order: [['timestamp', 'DESC']],
            limit: limit,
            offset: offset,
            include: [
                {
                    model: ca_usuarios,
                    as: 'ca_usuario',
                    attributes: ['nombre', 'correo'],
                    required: false // LEFT JOIN para permitir logs sin usuario
                }
            ],
            // raw: true corrompe los includes anidados, lo cambiamos a false y procesamos los DataValues
            raw: false
        });

        const formattedRows = rows.map(record => {
            const log = record.get({ plain: true });
            return {
                ...log,
                fecha_formateada: moment(new Date(log.timestamp)).locale('es').format("DD MMM YYYY, HH:mm:ss"),
                // Inyectamos el nombre y correo amigable en lugar de solo los IDs
                usuario_nombre: log.ca_usuario ? log.ca_usuario.nombre : (log.user_id ? `ID: ${log.user_id}` : 'Sistema'),
                usuario_correo: log.ca_usuario ? log.ca_usuario.correo : (log.user_id ? 'N/A' : 'N/A')
            }
        });

        const totalPages = Math.ceil(count / limit);

        // Devolvemos el JSON respetando el contrato
        return res.status(200).json({
            success: true,
            data: formattedRows,
            pagination: {
                totalRecords: count,
                page: page,
                totalPages: totalPages === 0 ? 1 : totalPages,
                limit: limit
            }
        });

    } catch (error) {
        console.error("Error obteniendo logs del sistema:", error);
        return res.status(500).json({
            success: false,
            error: "Ocurrió un error al obtener los logs del sistema"
        });
    }
}

/**
 * Middleware Global: Captura peticiones y las registra silenciosamente en system_logs.
 */
const logGlobalActivity = (req, res, next) => {
    // Al finalizar la petición HTTP
    res.on('finish', () => {
        // Ignorar los logs de lectura del propio módulo para evitar spam infinito
        if (req.originalUrl.includes('/api/logs') && req.method === 'GET') {
            return;
        }

        // Si es un "OPTIONS" de CORS, lo ignoramos
        if (req.method === 'OPTIONS') return;

        // Por seguridad y evitar spam de GETs exitosos, solo logueamos si es error (status >= 400) o métodos transaccionales (POST, PUT, PATCH, DELETE)
        if (req.method === 'GET' && res.statusCode < 400) {
            return;
        }

        let uid = null;
        let aid = null;

        // Extraer usuario si está autenticado
        const auth = require('../services/auth.js');
        try {
            if (req.headers.authorization || req.query.token) {
                const usrInfo = auth.decodeAuth(req);
                uid = usrInfo.id || null;
                aid = usrInfo.equipo || null;
            }
        } catch (e) { /* Ignorado si el token expiró o es inválido */ }

        if (req.user) {
            uid = req.user.id || uid;
            aid = req.user.equipo || aid;
        }

        const idLog = require('crypto').randomUUID();
        const levelCode = res.statusCode >= 500 ? 'error' : (res.statusCode >= 400 ? 'warn' : 'info');
        const desc = `HTTP ${req.method} ${res.statusCode} | URL: ${req.originalUrl}`;

        // Disparamos asíncronamente el guardado
        system_logs.create({
            id: idLog,
            level: levelCode,
            message: desc,
            account_id: aid?.toString(),
            user_id: uid?.toString(),
            endpoint: req.originalUrl,
            method: req.method,
            request_payload: req.body && Object.keys(req.body).length > 0 ? req.body : null,
            request_params: req.query && Object.keys(req.query).length > 0 ? req.query : null,
            meta: { statusCode: res.statusCode },
            timestamp: new Date()
        }).catch((err) => { console.error("Error silencioso guardando log", err.message) });
    });

    next();
};

module.exports = {
    getLogs,
    logGlobalActivity
}
