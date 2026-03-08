const { ca_roles } = require('../models');
const auth = require('../services/auth.js');

/**
 * Middleware para validar si el rol del usuario autenticado pertenece a los permitidos.
 * 
 * @param {Array<string>} allowedRoles Nombres de los roles permitidos en minúsculas (ej. ['root', 'admin'])
 */
module.exports = (allowedRoles) => {
    return async (req, res, next) => {
        try {
            let usr;
            try {
                usr = auth.decodeAuth(req);
            } catch (err) {
                return res.status(401).json({ success: false, error: "Token inválido." });
            }

            if (!usr || typeof usr.rol === 'undefined') {
                return res.status(403).json({
                    success: false,
                    error: "Usuario no autenticado o información de rol faltante."
                });
            }

            const rolUsuario = await ca_roles.findByPk(usr.rol);

            if (!rolUsuario || !allowedRoles.includes(rolUsuario.descripcion.toLowerCase())) {
                return res.status(403).json({
                    success: false,
                    error: "Acceso denegado. Permisos insuficientes."
                });
            }

            // Permiso concedido, inyectamos en req.user para la conveniencia del controlador si en un futuro lo requiere
            req.user = usr;
            next();

        } catch (error) {
            console.error("Error en RoleMiddleware:", error);
            res.status(500).json({ success: false, error: "Error interno del servidor validando permisos." });
        }
    };
};
