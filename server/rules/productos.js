function findById(req) {
    let json = {
        codigo: 0,
        mensaje: "Éxito"
    }
    if (!req.params.id) {
        json.codigo = 1
        json.mensaje = "Lo sentimos es necesario el id del producto"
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
        json.mensaje = "Lo sentimos es necesario el nombre del producto"
        return json
    }
    if (body.descripcion && typeof body.descripcion !== "string") {
        json.codigo = 1
        json.mensaje = "La descripción debe ser un texto válido"
        return json
    }
    if (!body.precio || body.precio <= 0 || typeof body.precio !== "number") {
        json.codigo = 1
        json.mensaje = "Lo sentimos es necesario el precio del producto"
        return json
    }
    if (!body.stock || body.stock <= 0 || typeof body.stock !== "number") {
        json.codigo = 1
        json.mensaje = "Lo sentimos es necesario el stock del producto"
        return json
    }
    if (!body.tipo_venta || typeof body.tipo_venta !== "string") {
        json.codigo = 1
        json.mensaje = "Lo sentimos es necesario el tipo de venta del producto"
        return json
    }
    if (body.categoria && typeof body.categoria !== "string") {
        json.codigo = 1
        json.mensaje = "La categoría debe ser un texto válido"
        return json
    }
    if (body.costo_compra !== undefined && body.costo_compra !== null) {
        if (typeof body.costo_compra !== "number" || body.costo_compra < 0) {
            json.codigo = 1
            json.mensaje = "El costo de compra debe ser un número válido mayor o igual a 0"
            return json
        }
    }

    return json
}

function update(body) {
    let json = {
        codigo: 0,
        mensaje: "Éxito"
    }
    if (!body.nombre || typeof body.nombre !== "string") {
        json.codigo = 1
        json.mensaje = "Lo sentimos es necesario el nombre del producto"
        return json
    }
    if (body.descripcion && typeof body.descripcion !== "string") {
        json.codigo = 1
        json.mensaje = "La descripción debe ser un texto válido"
        return json
    }
    if (body.precio <= 0 || typeof body.precio !== "number") {
        json.codigo = 1
        json.mensaje = "Lo sentimos es necesario el precio del producto"
        return json
    }
    if (body.stock <= 0) {
        json.codigo = 1
        json.mensaje = "Lo sentimos es necesario el stock del producto"
        return json
    }
    if (!body.tipo_venta || typeof body.tipo_venta !== "string") {
        json.codigo = 1
        json.mensaje = "Lo sentimos es necesario el tipo de venta del producto"
        return json
    }
    if (body.categoria && typeof body.categoria !== "string") {
        json.codigo = 1
        json.mensaje = "La categoría debe ser un texto válido"
        return json
    }
    if (body.costo_compra !== undefined && body.costo_compra !== null) {
        if (typeof body.costo_compra !== "number" || body.costo_compra < 0) {
            json.codigo = 1
            json.mensaje = "El costo de compra debe ser un número válido mayor o igual a 0"
            return json
        }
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
        json.mensaje = "Lo sentimos es necesario el id del producto"
        return json
    }

    return json
}

module.exports = {
    findById,
    create,
    update,
    remove,
}