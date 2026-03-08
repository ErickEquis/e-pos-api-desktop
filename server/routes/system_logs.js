const systemLogs = require('../controllers/system_logs.js')
const auth = require('../services/auth.js')
const config = require('../config/config')
const roleMiddleware = require('../middlewares/role_middleware.js') // Se creará a continuación

module.exports = (app) => {
    app.get(
        config.api.base_path + '/logs',
        auth.ensureAuth,
        roleMiddleware(['root']),
        systemLogs.getLogs
    )
}
