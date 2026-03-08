'use strict'

const config = require('../config/config')

const db = require('../models/index')
const op = db.Sequelize.Op

const ca_usuarios = require('../models/').ca_usuarios
const ca_roles = require('../models/').ca_roles
const ca_equipos = require('../models/').ca_equipos

const rules = require('../rules/usuarios')

const moment = require('moment')

const auth = require('../services/auth')
const mail = require('../services/mail')
const bcrypt = require('bcrypt');

async function crearSesion(req, res) {

    let json = {}
    let transaction

    try {

        console.log(req.body);

        let rule = rules.createSesion(req.body)
        if (rule.codigo != 0) {
            json.mensaje = rule.mensaje
            return res.status(400).json(json)
        }

        let user = await ca_usuarios.findOne({
            attributes: ['id', 'id_rol', 'id_equipo', 'nombre', 'estatus', 'ultimo_acceso', 'correo', 'contrasenia'],
            where: {
                correo: req.body.correo,
            },
            include: {
                model: ca_roles,
                attributes: ['permisos']
            },
            raw: true,
        })

        if (!user) {
            return res.status(400).json({ mensaje: "Credenciales inválidas." })
        }
        if (!user.estatus) {
            return res.status(403).json({ mensaje: "Debes confirmar tu cuenta antes de iniciar sesión." });
        }
        const match = await bcrypt.compare(req.body.contrasenia, user.contrasenia);
        if (!match) {
            return res.status(400).json({ mensaje: "Credenciales inválidas." })
        }

        transaction = await db.sequelize.transaction()

        let updateData = { ultimo_acceso: moment.tz("America/Mexico_City") };
        let updateAcceso = await ca_usuarios.update(
            updateData,
            {
                where: {
                    correo: req.body.correo,
                }, transaction
            }
        )

        if (!updateAcceso || updateAcceso[0] != 1) {
            await transaction.rollback();
            return res.status(400).send({
                mensaje: 'Error al procesar la solicitud.',
            });
        }

        await transaction.commit();

        let permisos = []

        for (let i in user['ca_role.permisos']) {
            permisos.push(
                {
                    acceso: i,
                    slug: user['ca_role.permisos'][i]['slug'],
                    icon: user['ca_role.permisos'][i]['icon'],
                }
            )
        }

        let payload = {
            "id": user.id,
            "nombre": user.nombre,
            "correo": user.correo,
            "rol": user.id_rol,
            "equipo": user.id_equipo,
            "exp": moment().add(1, "day").unix(),
        }

        let response = {
            token: auth.encodeAuth(payload),
            nombre: user.nombre,
            rol: user.id_rol,
            permisos: permisos,
            equipo: user.id_equipo,
            exp: payload.exp,
            usuario_activado: false,
            correo: user.correo
        }

        return res.status(200).json(response)

    } catch (error) {
        console.error(error)
        if (transaction) await transaction.rollback()
        return res.status(500).json({ mensaje: "Error interno del servidor." })
    }
}


async function forgotPwd(req, res) {

    try {

        let user = await ca_usuarios.findOne({
            where: {
                correo: req.body.correo
            },
        })

        if (!user) {
            // Por seguridad, no revelar si el correo existe o no
            return res.status(200).json({ mensaje: "Si el correo existe, recibirás tu nueva contraseña temporal." })
        }

        // Generar contraseña aleatoria de 8 caracteres
        const newPassword = Math.random().toString(36).substring(2, 10);
        const hashedPassword = await bcrypt.hash(newPassword, 10);

        // Actualizar contraseña en la base de datos
        await ca_usuarios.update(
            { contrasenia: hashedPassword },
            { where: { id: user.id } }
        );

        let data = {
            correo: req.body.correo,
            nombre: user.nombre,
            subject: "Tu nueva contraseña de e-POS",
            contrasenia: newPassword,
            origin: req.headers.origin,
            option: 2
        }

        let send = await mail.sendMail(data)

        if (send.status != 200) {
            // Si falla el envío de mail, intentamos no dejar al usuario sin su contraseña ni notificar éxito falso
            // Podríamos hacer rollback, pero req. no está en transacción. Dejaremos este caso como error.
            return res.status(400).json({ mensaje: "Error al procesar la solicitud." })
        }

        return res.status(200).json({ mensaje: "Tu nueva contraseña ha sido enviada al correo electrónico." })

    } catch (error) {
        console.error(error)
        return res.status(500).json({ mensaje: "Error interno del servidor." })
    }
}

async function newMemberToken(req, res) {

    try {

        let usr = auth.decodeAuth(req)

        if (usr.rol != 10) {
            return res.status(400).json({ mensaje: config.api.error_general })
        }

        let member = await ca_usuarios.findOne({
            where: {
                correo: req.body.correo
            },
            raw: true,
        })

        if (member) {
            return res.status(400).json({ mensaje: "El correo ya está registrado en el sistema." })
        }

        let user = await ca_usuarios.findOne({
            attributes: ['nombre'],
            where: {
                id: usr.id,
            },
            include: {
                model: ca_equipos,
                attributes: ['nombre']
            },
        })


        let payload = {
            "equipo": usr.equipo,
            "is_admin": false,
            "exp": moment().add(30, "minutes").unix()
        }

        let token = auth.encodeAuth(payload)

        let data = {
            equipo: user.ca_equipo.nombre,
            token: token,
            correo: req.body.correo,
            subject: "Unete a tu equipo.",
            origin: req.headers.origin,
            option: 1
        }

        let send = await mail.sendMail(data)

        if (send.status != 200) {
            return res.status(400).json({ mensaje: "Error al procesar la solicitud." })
        }

        return res.status(200).json({ mensaje: "Invitación enviada exitosamente." })

    } catch (error) {
        console.error(error)
        return res.status(500).json({ mensaje: "Error interno del servidor." })
    }
}

async function findAll(req, res) {

    let transaction

    try {
        let usr = auth.decodeAuth(req)

        // Construir condiciones de búsqueda
        let whereCondition = {}

        // Si no es un usuario ROOT (rol 0), limitamos a su equipo
        if (usr.rol !== 0) {
            whereCondition.id_equipo = usr.equipo;
        }

        // Agregar búsqueda por nombre o correo si se proporciona
        if (req.query.search) {
            whereCondition[op.or] = [
                {
                    nombre: {
                        [op.like]: `%${req.query.search}%`
                    }
                },
                {
                    correo: {
                        [op.like]: `%${req.query.search}%`
                    }
                }
            ]
        }

        let users = await ca_usuarios.findAll({
            attributes: { exclude: ['contrasenia', 'ultimo_acceso'] },
            where: whereCondition,
            include: {
                model: ca_roles,
                attributes: ['descripcion'],
            },
            raw: true,
            order: [['id_rol', 'ASC']],
        },
        )
        return res.status(200).json(users)

    } catch (error) {
        console.error(error)
        return res.status(500).json({ mensaje: "Error interno del servidor." })
    }
}

async function findById(req, res) {

    try {

        let user = await ca_usuarios.findOne({
            where: {
                id: req.params.id,
            },
            include: {
                model: ca_roles,
            },
            raw: true
        },
        )

        return res.status(200).json(user)

    } catch (error) {
        console.error(error)
        return res.status(500).json({ mensaje: "Error interno del servidor." })
    }
}

async function create(req, res) {

    let json = {}
    let transaction

    try {

        let rule = rules.create(req.body)
        if (rule.codigo != 0) {
            json.mensaje = rule.mensaje
            return res.json(json)
        }


        let repeat = await ca_usuarios.findOne({
            where: {
                correo: req.body.correo,
            },
        })

        if (repeat) {
            return res.status(400).json({ mensaje: 'El correo ya está registrado en el sistema.' })
        }

        transaction = await db.sequelize.transaction();

        let newEquipo = await ca_equipos.create({
            nombre: req.body.nombre_equipo,
            integrantes: { "id": [] }
        }, { transaction })

        if (!newEquipo) {
            await transaction.rollback();
            return res.status(400).send({
                mensaje: 'Error al procesar la solicitud.',
            });
        }

        const hashedPassword = await bcrypt.hash(req.body.contrasenia, 10);
        let newUsuario = await ca_usuarios.create({
            id_equipo: newEquipo["dataValues"].id,
            nombre: req.body.nombre,
            contrasenia: hashedPassword,
            correo: req.body.correo,
            id_rol: config.api.rol.administrador,
            is_admin: true,
            estatus: true
        }, { transaction })

        if (!newUsuario) {
            await transaction.rollback();
            return res.status(400).send({
                mensaje: 'Lo sentimos, no fue posible agregar al usuario.',
            });
        }

        await transaction.commit();

        json.mensaje = "Cuenta creada exitosamente. Ahora puedes iniciar sesión."

        return res.status(200).json(json)

    } catch (error) {
        console.error(error)
        if (transaction) transaction.rollback()
        return res.status(500).json({ mensaje: "Error interno del servidor." })
    }
}

async function createMember(req, res) {

    let json = {}
    let transaction

    try {

        let usr = auth.decodeAuth(req)

        let rule = rules.createMember(req.body)
        if (rule.codigo != 0) {
            json.mensaje = rule.mensaje
            return res.json(json)
        }


        let repeat = await ca_usuarios.findOne({
            where: {
                correo: req.body.correo,
            },
        })

        if (repeat) {
            return res.status(400).json({ mensaje: 'El correo ya está registrado en el sistema.' })
        }

        transaction = await db.sequelize.transaction();

        const hashedPassword = await bcrypt.hash(req.body.contrasenia, 10);
        let newUsuario = await ca_usuarios.create({
            id_equipo: usr.equipo,
            nombre: req.body.nombre,
            contrasenia: hashedPassword,
            correo: req.body.correo,
            id_rol: config.api.rol.empleado,
            is_admin: usr.is_admin,
            estatus: true
        }, { transaction })

        if (!newUsuario) {
            await transaction.rollback();
            return res.status(400).send({
                mensaje: 'Error al procesar la solicitud.',
            });
        }

        let equipo = await ca_equipos.findOne({
            where: {
                id: usr.equipo
            },
            raw: true,
            transaction
        })

        equipo.integrantes['id'].push(parseInt(newUsuario["dataValues"].id))

        let updateEquipo = await ca_equipos.update(
            {
                integrantes: equipo.integrantes
            },
            {
                where: {
                    id: usr.equipo
                }
            }, transaction
        )

        if (!updateEquipo || updateEquipo[0] != 1) {
            await transaction.rollback();
            return res.status(400).send({
                mensaje: 'Error al procesar la solicitud.',
            });
        }

        await transaction.commit()

        json.mensaje = "Usuario agregado exitosamente al equipo."

        return res.status(200).json(json)

    } catch (error) {
        console.error(error)
        if (transaction) await transaction.rollback()
        return res.status(500).json({ msg: error })
    }
}

async function update(req, res) {

    let json = {}
    let transaction

    try {

        let usr = auth.decodeAuth(req)
        if (usr.rol != config.api.rol.administrador) {
            return res.status(400).send({
                mensaje: 'No tienes autorización para realizar esta acción.',
            });
        }

        let rule = rules.update(req.body)
        if (rule.codigo != 0) {
            json.mensaje = rule.mensaje
            return res.status(400).json(json)
        }

        // Verificar que el usuario existe y pertenece al equipo
        let existingUser = await ca_usuarios.findOne({
            where: {
                id: req.params.id,
                id_equipo: usr.equipo
            }
        })

        if (!existingUser) {
            return res.status(400).json({ mensaje: "Recurso no encontrado." })
        }

        // Verificar que el correo no esté en uso por otro usuario del mismo equipo
        if (req.body.correo && req.body.correo !== existingUser.correo) {
            let emailExists = await ca_usuarios.findOne({
                where: {
                    correo: req.body.correo,
                    id_equipo: usr.equipo,
                    id: {
                        [op.ne]: req.params.id
                    }
                }
            })

            if (emailExists) {
                return res.status(400).json({ mensaje: "El correo ya está registrado en el sistema." })
            }
        }

        transaction = await db.sequelize.transaction()

        // Construir objeto de actualización con los campos permitidos
        let updateData = {}
        if (req.body.nombre) updateData.nombre = req.body.nombre
        if (req.body.correo) updateData.correo = req.body.correo
        if (req.body.id_rol) updateData.id_rol = req.body.id_rol
        if (req.body.estatus !== undefined) updateData.estatus = req.body.estatus
        if (req.body.contrasenia) updateData.contrasenia = await bcrypt.hash(req.body.contrasenia, 10)

        let updateUsuario = await ca_usuarios.update(
            updateData,
            {
                where: {
                    id: req.params.id,
                    id_equipo: usr.equipo
                },
                transaction
            })

        if (!updateUsuario || updateUsuario[0] != 1) {
            await transaction.rollback();
            return res.status(400).send({
                mensaje: 'Error al procesar la solicitud.',
            });
        }

        await transaction.commit();

        json.mensaje = "Usuario actualizado exitosamente."

        return res.status(200).json(json)
    } catch (error) {
        console.error(error)
        if (transaction) await transaction.rollback()
        return res.status(500).json({ mensaje: "Error interno del servidor." })
    }
}

async function remove(req, res) {

    let json = {}
    let transaction

    try {

        let usr = auth.decodeAuth(req)
        if (usr.rol != config.api.rol.administrador) {
            return res.status(400).send({
                mensaje: 'No tienes autorización para realizar esta acción.',
            });
        }

        let rule = rules.remove(req)
        if (rule.codigo != 0) {
            json.mensaje = rule.mensaje
            return res.status(400).json(json)
        }

        transaction = await db.sequelize.transaction();

        let deleteUsuario = await ca_usuarios.destroy({
            where: {
                id: req.params.id,
                id_equipo: usr.equipo,
            }, transaction
        })

        if (!deleteUsuario) {
            await transaction.rollback();
            return res.status(400).send({
                mensaje: 'Error al procesar la solicitud.',
            });
        }

        await transaction.commit()

        json.mensaje = "Usuario eliminado exitosamente."

        return res.status(200).json(json)

    } catch (error) {
        console.error(error)
        if (transaction) await transaction.rollback()
        return res.status(500).json({ msg: error })
    }
}



async function findAllRoles(req, res) {

    try {
        let usr = auth.decodeAuth(req)

        let roles = await ca_roles.findAll({
            attributes: ['id', 'descripcion', 'permisos'],
            where: {
                id: {
                    [op.gt]: 1
                }
            },
            raw: true,
        })

        return res.status(200).json(roles)

    } catch (error) {
        console.error(error)
        return res.status(500).json({ mensaje: "Error interno del servidor." })
    }
}

async function invitar(req, res) {
    let json = {}
    let transaction
    try {
        let usr = auth.decodeAuth(req)
        if (usr.rol != config.api.rol.administrador) {
            return res.status(400).send({
                mensaje: 'No tienes autorización para realizar esta acción.',
            });
        }
        // Validar campos requeridos
        let rule = rules.invitar(req.body)
        if (rule.codigo != 0) {
            json.mensaje = rule.mensaje
            return res.status(400).json(json)
        }
        // Validar que el correo no exista
        let existingUser = await ca_usuarios.findOne({
            where: {
                correo: req.body.correo,
                id_equipo: usr.equipo
            }
        })
        if (existingUser) {
            return res.status(400).json({ mensaje: "El correo ya está registrado en el sistema." })
        }
        transaction = await db.sequelize.transaction();
        // Generar contraseña aleatoria
        const contrasenia = Math.random().toString(36).substring(2, 15);
        const hashedPassword = await bcrypt.hash(contrasenia, 10);
        // Crear el usuario con estatus true (invitado activo)
        let newUsuario = await ca_usuarios.create({
            id_equipo: usr.equipo,
            nombre: req.body.nombre,
            correo: req.body.correo,
            contrasenia: hashedPassword,
            id_rol: req.body.id_rol,
            estatus: true, // Usuario invitado activo
            is_admin: false
        }, { transaction })
        if (!newUsuario) {
            await transaction.rollback();
            return res.status(400).send({
                mensaje: 'Error al procesar la solicitud.',
            });
        }
        // Obtener descripción del rol
        let rol = await ca_roles.findOne({
            where: {
                id: req.body.id_rol
            },
            attributes: ['descripcion'],
            raw: true
        })
        // Obtener nombre real del admin
        let admin = await ca_usuarios.findOne({
            where: { id: usr.id },
            attributes: ['nombre'],
            raw: true
        });
        // Enviar email de invitación
        let data = {
            correo: req.body.correo,
            subject: "Invitación para unirse al equipo",
            origin: req.headers.origin,
            option: 4, // Opción para invitación
            rol_descripcion: rol ? rol.descripcion : 'Usuario',
            admin_nombre: admin ? admin.nombre : 'Administrador',
            contrasenia: contrasenia
        }
        let send = await mail.sendMail(data)
        if (!send) {
            await transaction.rollback();
            return res.status(400).json({ mensaje: 'Error al procesar la solicitud.' })
        }
        await transaction.commit();
        json.mensaje = "Usuario invitado exitosamente al equipo."
        return res.status(200).json(json)
    } catch (error) {
        console.error(error)
        if (transaction) await transaction.rollback()
        return res.status(500).json({ mensaje: "Error interno del servidor." })
    }
}

async function cambiarContrasenia(req, res) {
    let transaction;
    try {
        const usr = auth.decodeAuth(req);
        const { contrasenia_actual, nueva_contrasenia, correo } = req.body;
        if (!contrasenia_actual || !nueva_contrasenia || !correo) {
            return res.status(400).json({ mensaje: "Todos los campos son obligatorios." });
        }
        // Buscar usuario por id y correo
        const user = await ca_usuarios.findOne({
            where: {
                id: usr.id,
                correo: correo,
            }
        });
        if (!user) {
            return res.status(400).json({ mensaje: "Credenciales inválidas." });
        }
        const match = await bcrypt.compare(contrasenia_actual, user.contrasenia);
        if (!match) {
            return res.status(400).json({ mensaje: "Credenciales inválidas." });
        }
        transaction = await db.sequelize.transaction();
        const hashedPassword = await bcrypt.hash(nueva_contrasenia, 10);
        const updatePwd = await ca_usuarios.update(
            { contrasenia: hashedPassword },
            {
                where: {
                    id: usr.id,
                    correo: correo
                },
                transaction
            }
        );
        if (!updatePwd || updatePwd[0] !== 1) {
            await transaction.rollback();
            return res.status(400).json({ mensaje: "Error al procesar la solicitud." });
        }
        await transaction.commit();
        return res.status(200).json({ mensaje: "Contraseña actualizada exitosamente." });
    } catch (error) {
        console.error(error);
        if (transaction) await transaction.rollback();
        return res.status(500).json({ mensaje: "Error interno al cambiar la contraseña." });
    }
}


async function getCuentasClabe(req, res) {
    try {
        const usr = auth.decodeAuth(req);

        const equipo = await ca_equipos.findOne({
            where: {
                id: usr.equipo
            },
            attributes: ['cuentas_clabe'],
            raw: true
        });

        if (!equipo) {
            return res.status(404).json({ mensaje: "Equipo no encontrado." });
        }

        let cuentas = equipo.cuentas_clabe || [];
        if (typeof cuentas === 'string') {
            try { cuentas = JSON.parse(cuentas); } catch (e) { cuentas = []; }
        }
        return res.status(200).json(cuentas);
    } catch (error) {
        console.error(error);
        return res.status(500).json({ mensaje: "Error interno al obtener las cuentas CLABE." });
    }
}

async function createCuentaClabe(req, res) {
    let transaction;
    try {
        const usr = auth.decodeAuth(req);
        const { clabe, banco, nombre } = req.body;

        if (!clabe || !banco || !nombre) {
            return res.status(400).json({ mensaje: "Todos los campos son obligatorios (clabe, banco, nombre)." });
        }

        // Validar formato CLABE (18 dígitos)
        if (!/^\d{18}$/.test(clabe)) {
            return res.status(400).json({ mensaje: "La CLABE debe tener 18 dígitos." });
        }

        const equipo = await ca_equipos.findOne({
            where: { id: usr.equipo },
            raw: true
        });

        if (!equipo) {
            return res.status(404).json({ mensaje: "Equipo no encontrado." });
        }

        transaction = await db.sequelize.transaction();

        let cuentas = equipo.cuentas_clabe || [];
        if (typeof cuentas === 'string') {
            try { cuentas = JSON.parse(cuentas); } catch (e) { cuentas = []; }
        }

        // Generar nuevo ID (máximo ID existente + 1, o 1 si no hay cuentas)
        const maxId = cuentas.length > 0 ? Math.max(...cuentas.map(c => c.id || 0)) : 0;
        const nuevoId = maxId + 1;

        // Verificar que no exista una CLABE duplicada
        const clabeExiste = cuentas.some(c => c.clabe === clabe);
        if (clabeExiste) {
            await transaction.rollback();
            return res.status(400).json({ mensaje: "Esta CLABE ya está registrada." });
        }

        const nuevaCuenta = {
            id: nuevoId,
            clabe: clabe,
            banco: banco,
            nombre: nombre
        };

        cuentas.push(nuevaCuenta);

        const updateEquipo = await ca_equipos.update(
            { cuentas_clabe: cuentas },
            {
                where: { id: usr.equipo },
                transaction
            }
        );

        if (!updateEquipo || updateEquipo[0] !== 1) {
            await transaction.rollback();
            return res.status(400).json({ mensaje: "Error al procesar la solicitud." });
        }

        await transaction.commit();
        return res.status(200).json({
            mensaje: "Cuenta CLABE creada exitosamente.",
            cuenta: nuevaCuenta
        });
    } catch (error) {
        console.error(error);
        if (transaction) await transaction.rollback();
        return res.status(500).json({ mensaje: "Error interno al crear la cuenta CLABE." });
    }
}

async function updateCuentaClabe(req, res) {
    let transaction;
    try {
        const usr = auth.decodeAuth(req);
        const { id } = req.params;
        const { clabe, banco, nombre } = req.body;

        if (!id) {
            return res.status(400).json({ mensaje: "El ID de la cuenta es obligatorio." });
        }

        if (!clabe || !banco || !nombre) {
            return res.status(400).json({ mensaje: "Todos los campos son obligatorios (clabe, banco, nombre)." });
        }

        // Validar formato CLABE (18 dígitos)
        if (!/^\d{18}$/.test(clabe)) {
            return res.status(400).json({ mensaje: "La CLABE debe tener 18 dígitos." });
        }

        const equipo = await ca_equipos.findOne({
            where: { id: usr.equipo },
            raw: true
        });

        if (!equipo) {
            return res.status(404).json({ mensaje: "Equipo no encontrado." });
        }

        transaction = await db.sequelize.transaction();

        let cuentas = equipo.cuentas_clabe || [];
        if (typeof cuentas === 'string') {
            try { cuentas = JSON.parse(cuentas); } catch (e) { cuentas = []; }
        }
        const cuentaIndex = cuentas.findIndex(c => c.id === parseInt(id));

        if (cuentaIndex === -1) {
            await transaction.rollback();
            return res.status(404).json({ mensaje: "Cuenta CLABE no encontrada." });
        }

        // Verificar que no exista otra cuenta con la misma CLABE (excepto la que se está editando)
        const clabeExiste = cuentas.some((c, index) => c.clabe === clabe && index !== cuentaIndex);
        if (clabeExiste) {
            await transaction.rollback();
            return res.status(400).json({ mensaje: "Esta CLABE ya está registrada en otra cuenta." });
        }

        cuentas[cuentaIndex] = {
            id: parseInt(id),
            clabe: clabe,
            banco: banco,
            nombre: nombre
        };

        const updateEquipo = await ca_equipos.update(
            { cuentas_clabe: cuentas },
            {
                where: { id: usr.equipo },
                transaction
            }
        );

        if (!updateEquipo || updateEquipo[0] !== 1) {
            await transaction.rollback();
            return res.status(400).json({ mensaje: "Error al procesar la solicitud." });
        }

        await transaction.commit();
        return res.status(200).json({
            mensaje: "Cuenta CLABE actualizada exitosamente.",
            cuenta: cuentas[cuentaIndex]
        });
    } catch (error) {
        console.error(error);
        if (transaction) await transaction.rollback();
        return res.status(500).json({ mensaje: "Error interno al actualizar la cuenta CLABE." });
    }
}

async function deleteCuentaClabe(req, res) {
    let transaction;
    try {
        const usr = auth.decodeAuth(req);
        const { id } = req.params;

        if (!id) {
            return res.status(400).json({ mensaje: "El ID de la cuenta es obligatorio." });
        }

        const equipo = await ca_equipos.findOne({
            where: { id: usr.equipo },
            raw: true
        });

        if (!equipo) {
            return res.status(404).json({ mensaje: "Equipo no encontrado." });
        }

        transaction = await db.sequelize.transaction();

        let cuentas = equipo.cuentas_clabe || [];
        if (typeof cuentas === 'string') {
            try { cuentas = JSON.parse(cuentas); } catch (e) { cuentas = []; }
        }
        const cuentaIndex = cuentas.findIndex(c => c.id === parseInt(id));

        if (cuentaIndex === -1) {
            await transaction.rollback();
            return res.status(404).json({ mensaje: "Cuenta CLABE no encontrada." });
        }

        cuentas.splice(cuentaIndex, 1);

        const updateEquipo = await ca_equipos.update(
            { cuentas_clabe: cuentas },
            {
                where: { id: usr.equipo },
                transaction
            }
        );

        if (!updateEquipo || updateEquipo[0] !== 1) {
            await transaction.rollback();
            return res.status(400).json({ mensaje: "Error al procesar la solicitud." });
        }

        await transaction.commit();
        return res.status(200).json({ mensaje: "Cuenta CLABE eliminada exitosamente." });
    } catch (error) {
        console.error(error);
        if (transaction) await transaction.rollback();
        return res.status(500).json({ mensaje: "Error interno al eliminar la cuenta CLABE." });
    }
}

module.exports = {
    crearSesion,
    forgotPwd,
    newMemberToken,
    findAll,
    findById,
    create,
    createMember,
    update,
    remove,
    findAllRoles,
    invitar,
    cambiarContrasenia,
    getCuentasClabe,
    createCuentaClabe,
    updateCuentaClabe,
    deleteCuentaClabe,
}