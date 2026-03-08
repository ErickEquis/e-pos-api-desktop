const dashboard = require('../controllers/dashboard.js')
const auth = require('../services/auth.js')
const config = require('../config/config')

module.exports = (app) => {
    app.get(config.api.base_path + '/dashboard', auth.ensureAuth, dashboard.getDashboard)
}

