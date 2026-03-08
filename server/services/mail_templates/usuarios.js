function newMember(data) {
    return `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin:0 auto; padding: 20px;">
        <div style="text-align: center; margin-bottom: 30px;">
            <h1 style="color: #007bff; margin: 0; font-size: 28px;">e-POS</h1>
            <p style="color: #666; margin: 5px 0 0 0; font-size: 16px;">Sistema de Ventas</p>
        </div>
        <h2 style="color: #333; text-align: center; margin-bottom: 20px;">Bienvenido al equipo: ${data.equipo}</h2>
        <p>Hola,</p>
        <p>Has sido invitado a unirte al equipo <strong>${data.equipo}</strong> en e-POS. Para completar tu registro, haz clic en el siguiente botón:</p>
        <div style="text-align: center; margin: 30px 0;">
            <a href="${data.origin}/auth/new-member?token=${data.token}" style="background-color: #007bff; color: #fff; padding: 12px 30px; border-radius: 5px; text-decoration: none; font-size: 16px; display: inline-block;">Registrarse</a>
        </div>
        <p>Si el botón no funciona, copia y pega el siguiente enlace en tu navegador:</p>
        <div style="background-color: #f5f5f5; padding: 10px; border-radius: 5px; word-break: break-all;">
            <a href="${data.origin}/auth/new-member?token=${data.token}">${data.origin}/auth/new-member?token=${data.token}</a>
        </div>
        <div style="background-color: #fff3cd; padding: 15px; border-radius: 5px; margin: 20px 0; border-left:4px solid #ffc107;">
            <p style="margin: 0;"><strong>Importante:</strong> Este enlace expirará en 30 minutos por seguridad.</p>
        </div>
        <hr style="margin: 30px 0; border: none; border-top: 1px solid #eee;">
        <p style="color: #666; font-size: 14px;">Si no esperabas esta invitación, puedes ignorar este correo de forma segura.</p>
        <p style="text-align: center; color: #999; font-size: 12px; margin-top: 40px;">
            Este es un mensaje automático, por favor no respondas a este correo.
        </p>
    </div>
    `
}

function restorePwd(data) {
    return `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin:0 auto; padding: 20px;">
        <div style="text-align: center; margin-bottom: 30px;">
            <h1 style="color: #007bff; margin: 0; font-size: 28px;">e-POS</h1>
            <p style="color: #666; margin: 5px 0 0 0; font-size: 16px;">Sistema de Ventas</p>
        </div>
        <h2 style="color: #007bff; text-align: center; margin-bottom: 20px;">Nueva Contraseña</h2>
        <p>Hola <strong>${data.nombre || 'Usuario'}</strong>,</p>
        <p>Has solicitado restablecer tu contraseña en e-POS. Hemos generado una nueva contraseña temporal para tu cuenta:</p>
        <div style="background-color: #f8f9fa; padding: 15px; border-radius: 5px; text-align: center; margin: 20px 0; border: 1px solid #dee2e6;">
            <p style="font-size: 20px; letter-spacing: 2px; margin: 0;"><strong>${data.contrasenia}</strong></p>
        </div>
        <div style="background-color: #e7f3ff; padding: 15px; border-radius: 5px; margin: 20px 0; border-left:4px solid #007bff;">
            <p style="margin: 0;"><strong>Recomendación:</strong> Te sugerimos cambiar esta contraseña temporal desde la configuración de tu cuenta una vez que inicies sesión.</p>
        </div>
        <hr style="margin: 30px 0; border: none; border-top: 1px solid #eee;">
        <p style="color: #666; font-size: 14px;">Si no solicitaste restablecer tu contraseña, te recomendamos iniciar sesión e inmediatamente cambiar tu contraseña por seguridad.</p>
        <p style="text-align: center; color: #999; font-size: 12px; margin-top: 40px;">
            Este es un mensaje automático, por favor no respondas a este correo.
        </p>
    </div>
    `
}

function newUsuario(data) {
    return `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin:0 auto; padding: 20px;">
        <div style="text-align: center; margin-bottom: 30px;">
            <h1 style="color: #007bff; margin: 0; font-size: 28px;">e-POS</h1>
            <p style="color: #666; margin: 5px 0 0 0; font-size: 16px;">Sistema de Ventas</p>
        </div>
        <h2 style="color: #007bff; text-align: center; margin-bottom: 20px;">¡Bienvenido a e-POS!</h2>
        <p>Hola <strong>${data.nombre}</strong>,</p>
        <p>Gracias por registrarte en nuestra plataforma. Para completar tu registro y activar tu cuenta, por favor confirma tu correo electrónico haciendo clic en el siguiente botón:</p>
        <div style="text-align: center; margin: 30px 0;">
            <a href="${data.origin}/confirmar-cuenta?token=${data.token}" style="background-color: #007bff; color: #fff; padding: 12px 30px; border-radius: 5px; text-decoration: none; font-size: 16px; display: inline-block;">Confirmar cuenta</a>
        </div>
        <p>Si el botón no funciona, copia y pega el siguiente enlace en tu navegador:</p>
        <div style="background-color: #f5f5f5; padding: 10px; border-radius: 5px; word-break: break-all;">
            <a href="${data.origin}/confirmar-cuenta?token=${data.token}">${data.origin}/confirmar-cuenta?token=${data.token}</a>
        </div>
        <div style="background-color: #fff3cd; padding: 15px; border-radius: 5px; margin: 20px 0; border-left:4px solid #ffc107;">
            <p style="margin: 0;"><strong>Importante:</strong> Este enlace expirará en 1 hora por seguridad.</p>
        </div>
        <hr style="margin: 30px 0; border: none; border-top: 1px solid #eee;">
        <p style="color: #666; font-size: 14px;">Si no creaste esta cuenta, puedes ignorar este correo.</p>
        <p style="text-align: center; color: #999; font-size: 12px; margin-top: 40px;">
            Este es un mensaje automático, por favor no respondas a este correo.
        </p>
    </div>
    `
}

function invitarUsuario(data) {
    return `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin:0 auto; padding: 20px;">
        <div style="text-align: center; margin-bottom: 30px;">
            <h1 style="color: #007bff; margin: 0; font-size: 28px;">e-POS</h1>
            <p style="color: #666; margin: 5px 0 0 0; font-size: 16px;">Sistema de Ventas</p>
        </div>
        <h2 style="color: #333; text-align: center; margin-bottom: 20px;">Invitación para unirse al equipo</h2>
        <p>Hola,</p>
        <p><strong>${data.admin_nombre}</strong> te ha invitado a unirte a su equipo en e-POS con el rol de: <strong>${data.rol_descripcion || 'Usuario'}</strong></p>
        <div style="background-color: #f5f5f5; padding: 15px; border-radius: 5px; margin: 20px 0;">
            <h3 style="margin-top: 0; color: #333;">Tus credenciales de acceso:</h3>
            <p><strong>Correo:</strong> ${data.correo}</p>
            <p><strong>Contraseña:</strong> ${data.contrasenia}</p>
        </div>
        <h3>Pasos para acceder a tu cuenta:</h3>
        <ol style="line-height: 1.6;">
            <li>Ve al siguiente enlace: <a href="${data.origin}/login" style="color: #007bff;">Iniciar Sesión</a></li>
            <li>Ingresa tu correo electrónico: <strong>${data.correo}</strong></li>
            <li>Ingresa tu contraseña: <strong>${data.contrasenia}</strong></li>
            <li>Haz clic en Iniciar Sesión</li>
            <li>Tu cuenta se activará automáticamente en tu primer acceso</li>
        </ol>
        <div style="background-color: #e7f3ff; padding: 15px; border-radius: 5px; margin: 20px 0; border-left:4px solid #007bff;">
            <p style="margin: 0;"><strong>Nota:</strong> Esta contraseña es temporal. Te recomendamos cambiarla después de tu primer acceso por seguridad.</p>
        </div>
        <p>Si tienes alguna pregunta, no dudes en contactar a <strong>${data.admin_nombre}</strong>.</p>
        <p>¡Bienvenido al equipo!</p>
        <hr style="margin: 30px 0; border: none; border-top: 1px solid #eee;">
        <p style="color: #666; font-size: 14px;">Si no esperabas esta invitación, puedes ignorar este correo de forma segura.</p>
        <p style="text-align: center; color: #999; font-size: 12px; margin-top: 40px;">
            Este es un mensaje automático, por favor no respondas a este correo.
        </p>
    </div>
    `
}

module.exports = {
    newMember,
    restorePwd,
    newUsuario,
    invitarUsuario
} 