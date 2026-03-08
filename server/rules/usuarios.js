function createSesion(body) {
    let json = {
        codigo: 0,
        mensaje: "Éxito"
    }
    if (!body.correo || typeof body.correo !== "string") {
        json.codigo = 1
        json.mensaje = "Lo sentimos es necesario el correo del usuario"
        return json
    }
    if (!body.contrasenia || typeof body.contrasenia !== "string") {
        json.codigo = 1
        json.mensaje = "Lo sentimos es necesaria la contraseña del usuario"
        return json
    }

    return json
}

function create(body) {
    let json = {
        codigo: 0,
        mensaje: "Éxito"
    }
    if (!body.nombre || typeof body.nombre !== "string") {
        json.codigo = 1
        json.mensaje = "Lo sentimos es necesario el nombre del usuario"
        return json
    }
    if (!body.correo || typeof body.correo !== "string") {
        json.codigo = 1
        json.mensaje = "Lo sentimos es necesario el correo del usuario"
        return json
    }
    if (!body.contrasenia || typeof body.contrasenia !== "string") {
        json.codigo = 1
        json.mensaje = "Lo sentimos es necesaria la contraseña del usuario"
        return json
    }

    return json
}

function createMember(body) {
    let json = {
        codigo: 0,
        mensaje: "Éxito"
    }
    if (!body.nombre || typeof body.nombre !== "string") {
        json.codigo = 1
        json.mensaje = "Lo sentimos es necesario el nombre del usuario"
        return json
    }
    if (!body.correo || typeof body.correo !== "string") {
        json.codigo = 1
        json.mensaje = "Lo sentimos es necesario el correo del usuario"
        return json
    }
    if (!body.contrasenia || typeof body.contrasenia !== "string") {
        json.codigo = 1
        json.mensaje = "Lo sentimos es necesaria la contraseña del usuario"
        return json
    }

    return json
}

function update(body) {
    let json = {
        codigo: 0,
        mensaje: "Éxito"
    }
    
    // Validar nombre si se proporciona
    if (body.nombre !== undefined && (typeof body.nombre !== "string" || body.nombre.trim() === "")) {
        json.codigo = 1
        json.mensaje = "El nombre debe ser una cadena de texto válida"
        return json
    }
    
    // Validar correo si se proporciona
    if (body.correo !== undefined && (typeof body.correo !== "string" || body.correo.trim() === "")) {
        json.codigo = 1
        json.mensaje = "El correo debe ser una cadena de texto válida"
        return json
    }
    
    // Validar contraseña si se proporciona
    if (body.contrasenia !== undefined && (typeof body.contrasenia !== "string" || body.contrasenia.trim() === "")) {
        json.codigo = 1
        json.mensaje = "La contraseña debe ser una cadena de texto válida"
        return json
    }
    
    // Validar id_rol si se proporciona
    if (body.id_rol !== undefined) {
        // Convertir a número si es string
        const rolId = typeof body.id_rol === "string" ? parseInt(body.id_rol) : body.id_rol;
        
        if (isNaN(rolId) || rolId <= 0) {
            json.codigo = 1
            json.mensaje = "El rol debe ser un número válido"
            return json
        }
        
        // Actualizar el valor en el body para que sea número
        body.id_rol = rolId;
    }
    
    // Validar estatus si se proporciona
    if (body.estatus !== undefined) {
        // Convertir a booleano si es string
        let estatusValue = body.estatus;
        if (typeof body.estatus === "string") {
            if (body.estatus.toLowerCase() === "true") {
                estatusValue = true;
            } else if (body.estatus.toLowerCase() === "false") {
                estatusValue = false;
            } else {
                json.codigo = 1
                json.mensaje = "El estatus debe ser un valor booleano válido"
                return json
            }
        } else if (typeof body.estatus !== "boolean") {
            json.codigo = 1
            json.mensaje = "El estatus debe ser un valor booleano"
            return json
        }
        
        // Actualizar el valor en el body para que sea booleano
        body.estatus = estatusValue;
    }

    return json
}

function remove(req) {
    let json = {
        codigo: 0,
        mensaje: "Éxito"
    }
    if (!req.params.id) {
        json.codigo = 1
        json.mensaje = "Lo sentimos es necesario el id del usuario"
        return json
    }

    return json
}

function invitar(body) {
    let json = {
        codigo: 0,
        mensaje: "Éxito"
    }
    
    // Validar nombre
    if (!body.nombre || typeof body.nombre !== "string" || body.nombre.trim() === "") {
        json.codigo = 1
        json.mensaje = "El nombre es requerido y debe ser una cadena de texto válida"
        return json
    }
    
    // Validar correo
    if (!body.correo || typeof body.correo !== "string" || body.correo.trim() === "") {
        json.codigo = 1
        json.mensaje = "El correo es requerido y debe ser una cadena de texto válida"
        return json
    }
    
    // Validar id_rol
    if (body.id_rol !== undefined) {
        // Convertir a número si es string
        const rolId = typeof body.id_rol === "string" ? parseInt(body.id_rol) : body.id_rol;
        
        if (isNaN(rolId) || rolId <= 0) {
            json.codigo = 1
            json.mensaje = "El rol debe ser un número válido"
            return json
        }
        
        // Actualizar el valor en el body para que sea número
        body.id_rol = rolId;
    } else {
        json.codigo = 1
        json.mensaje = "El rol es requerido"
        return json
    }

    return json
}

module.exports = {
    createSesion,
    create,
    createMember,
    update,
    remove,
    invitar,
}