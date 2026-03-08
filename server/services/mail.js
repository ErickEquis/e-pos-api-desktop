const nodemailer = require('nodemailer');
const Mailjet = require('node-mailjet');

const config = require('../config/config')
const template_usuarios = require('./mail_templates/usuarios')

async function sendMail(data) {

    try {

        let json = {
            status: 200,
            mensaje: 'Correo enviado con éxito.'
        }

        // Usar Mailjet para confirmación de cuenta (option: 3) y recuperar contrasenia (option: 2)
        if (data.option === 3 || data.option === 2) {
            return await sendMailWithMailjet(data);
        }

        // Usar nodemailer para otros casos
        const transporter = nodemailer.createTransport({
            service: "gmail",
            auth: {
                user: config.api.mail,
                pass: config.api.token_mail
            }
        });

        const mailOptions = {
            from: config.api.mail,
            to: data.correo,
            subject: data.subject,
            html: selectTemplate(data)
        };

        try {
            const info = await transporter.sendMail(mailOptions);
            console.log("...correo enviado con nodemailer");
            console.log("Message ID:", info.messageId);
            return json;
        } catch (error) {
            console.log('...correo no enviado con nodemailer');
            console.error(error);
            json.status = 400;
            json.mensaje = 'Error al enviar el correo.';
            return json;
        }

    } catch (error) {
        console.error('...correo no enviado.')
        console.error(error)
        return {
            status: 400,
            mensaje: 'Error al enviar el correo.'
        }
    }

}

async function sendMailWithMailjet(data) {
    try {
        // Verificar que las credenciales de Mailjet estén configuradas
        if (!config.api.mailjet.api_key || !config.api.mailjet.secret_key) {
            console.error('Mailjet credentials not configured');
            return {
                status: 400,
                mensaje: 'Error de configuración del servicio de correo.'
            }
        }

        // Verificar que el email de origen esté configurado
        if (!config.api.mailjet.from_email) {
            console.error('Mailjet from_email not configured');
            return {
                status: 400,
                mensaje: 'Error de configuración del servicio de correo.'
            }
        }

        const mailjet = Mailjet.apiConnect(
            config.api.mailjet.api_key,
            config.api.mailjet.secret_key
        );

        const htmlContent = selectTemplate(data);

        if (!htmlContent) {
            console.error('No se pudo generar el contenido HTML del correo');
            return {
                status: 400,
                mensaje: 'Error al generar el contenido del correo.'
            }
        }

        const request = await mailjet
            .post('send', { version: 'v3.1' })
            .request({
                Messages: [
                    {
                        From: {
                            Email: config.api.mailjet.from_email,
                            Name: config.api.mailjet.from_name || 'e-POS'
                        },
                        To: [
                            {
                                Email: data.correo,
                                Name: data.nombre || 'Usuario'
                            }
                        ],
                        Subject: data.subject || 'Confirmar cuenta',
                        HTMLPart: htmlContent
                    }
                ]
            });

        // Verificar la respuesta de Mailjet
        // La respuesta de Mailjet v3.1 tiene la estructura: { body: { Messages: [...] } }
        console.log('Mailjet response received');

        if (request && request.body) {
            const responseBody = request.body;

            // Verificar si hay mensajes en la respuesta
            if (responseBody.Messages && Array.isArray(responseBody.Messages) && responseBody.Messages.length > 0) {
                const messageStatus = responseBody.Messages[0];

                // Mailjet devuelve errores en el array Errors
                if (messageStatus.Errors && Array.isArray(messageStatus.Errors) && messageStatus.Errors.length > 0) {
                    const errorMsg = messageStatus.Errors[0].ErrorMessage || messageStatus.Errors[0].ErrorRelatedTo || 'Error al enviar el correo.';
                    console.error('Mailjet returned errors:', messageStatus.Errors);
                    return {
                        status: 400,
                        mensaje: errorMsg
                    }
                }

                // Si hay MessageID, el correo se envió correctamente
                // MessageID es un UUID que Mailjet asigna cuando el correo se acepta para envío
                if (messageStatus.MessageID) {
                    console.log('...correo enviado con Mailjet exitosamente');
                    console.log('Mailjet MessageID:', messageStatus.MessageID);
                    return {
                        status: 200,
                        mensaje: 'Correo enviado con éxito.'
                    }
                }
            }

            // Log de la respuesta completa para debugging
            console.log('Mailjet full response:', JSON.stringify(responseBody, null, 2));
        }

        // Si llegamos aquí sin errores explícitos, asumir éxito
        // Mailjet puede devolver éxito sin MessageID en algunos casos
        console.log('...correo procesado con Mailjet');
        return {
            status: 200,
            mensaje: 'Correo enviado con éxito.'
        }

    } catch (error) {
        console.error('...correo no enviado con Mailjet');
        console.error('Mailjet error:', error.message || error);
        if (error.response && error.response.body) {
            console.error('Mailjet error details:', JSON.stringify(error.response.body, null, 2));
        }
        return {
            status: 400,
            mensaje: 'Error al enviar el correo.'
        }
    }
}

function selectTemplate(data) {
    switch (data.option) {
        case 1:
            return template_usuarios.newMember(data);

        case 2:
            return template_usuarios.restorePwd(data);

        case 3:
            return template_usuarios.newUsuario(data);

        case 4:
            return template_usuarios.invitarUsuario(data);

        default:
            break;
    }
}

module.exports = {
    sendMail
}