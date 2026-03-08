const usuario = require('../controllers/usuarios.js')
const auth = require('../services/auth.js')
const config = require('../config/config')

module.exports = (app) => {
    app.post(config.api.base_path + '/auth', usuario.create)
    app.patch(config.api.base_path + '/auth', usuario.crearSesion)
    app.put(config.api.base_path + '/auth/forgot-pwd', usuario.forgotPwd)
    // Ruta obsoleta - reemplazada por /auth/restablecer-contrasenia
    // app.patch(config.api.base_path + '/auth/restore-pwd', auth.ensureAuthParam, usuario.restorePwd)
    app.put(config.api.base_path + '/auth/new-member/token', auth.ensureAuth, usuario.newMemberToken)
    app.post(config.api.base_path + '/auth/new-member', auth.ensureAuthParam, usuario.createMember)
    app.put(config.api.base_path + '/auth/cambiar-contrasenia', auth.ensureAuth, usuario.cambiarContrasenia)
    // Rutas para cuentas CLABE
    app.get(config.api.base_path + '/cuentas-clabe', auth.ensureAuth, usuario.getCuentasClabe)
    app.post(config.api.base_path + '/cuentas-clabe', auth.ensureAuth, usuario.createCuentaClabe)
    app.put(config.api.base_path + '/cuentas-clabe/:id', auth.ensureAuth, usuario.updateCuentaClabe)
    app.delete(config.api.base_path + '/cuentas-clabe/:id', auth.ensureAuth, usuario.deleteCuentaClabe)

    app.get(config.api.base_path + '/usuarios', auth.ensureAuth, usuario.findAll)
    app.get(config.api.base_path + '/usuarios/:id', auth.ensureAuth, usuario.findById)
    app.delete(config.api.base_path + '/usuarios/:id', auth.ensureAuth, usuario.remove)

    app.post(config.api.base_path + '/usuarios/invitar', auth.ensureAuth, usuario.invitar)
    app.put(config.api.base_path + '/usuarios/:id', auth.ensureAuth, usuario.update)

    app.get(config.api.base_path + '/roles', auth.ensureAuth, usuario.findAllRoles)

    app.get(config.api.base_path + '/healthcheck', async (req, res) => {
        try {
            res.status(200).send("Healthcheck")
        } catch (error) {
            res.status(500)
        }
    })

}