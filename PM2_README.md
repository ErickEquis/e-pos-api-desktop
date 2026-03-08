# PM2 Configuration - e-POS API

## 📋 Overview

PM2 (Process Manager 2) está configurado para gestionar el proceso de la API de e-POS en producción. PM2 proporciona:

- ✅ Auto-restart en caso de crashes
- ✅ Logging centralizado
- ✅ Monitoreo de recursos (CPU, memoria)
- ✅ Zero-downtime reloads
- ✅ Startup automático en reinicio del servidor

## 📁 Archivos de Configuración

- **`ecosystem.config.js`**: Configuración principal de PM2
- **`logs/`**: Directorio para logs de PM2 (gitignored)

## 🚀 Uso Básico

### Instalación de PM2

PM2 ya está incluido en las dependencias del proyecto. Para instalarlo globalmente (opcional):

```bash
npm install -g pm2
```

### Comandos NPM (Recomendado)

```bash
# Iniciar con PM2 (desarrollo)
npm run start:pm2

# Iniciar en producción
npm run start:pm2:prod

# Detener la aplicación
npm run stop:pm2

# Reiniciar (con downtime)
npm run restart:pm2

# Recargar sin downtime (zero-downtime)
npm run reload:pm2

# Eliminar de PM2
npm run delete:pm2

# Ver logs en tiempo real
npm run logs:pm2

# Monitoreo interactivo
npm run monit:pm2

# Guardar configuración actual
npm run pm2:save

# Configurar startup automático
npm run pm2:startup
```

### Comandos PM2 Directos

```bash
# Iniciar
pm2 start ecosystem.config.js
pm2 start ecosystem.config.js --env production

# Estado
pm2 status
pm2 list

# Logs
pm2 logs e-pos-api
pm2 logs e-pos-api --lines 100  # Últimas 100 líneas

# Monitoreo
pm2 monit

# Información detallada
pm2 show e-pos-api

# Reiniciar/Recargar
pm2 restart e-pos-api
pm2 reload e-pos-api  # Zero-downtime

# Detener/Eliminar
pm2 stop e-pos-api
pm2 delete e-pos-api

# Guardar y startup
pm2 save
pm2 startup
```

## ⚙️ Configuración Actual

### Modo de Ejecución

- **Modo**: `fork` (single instance)
- **Razón**: La aplicación usa `node-cron` para tareas programadas que deben ejecutarse en una sola instancia
- **Instancias**: 1

> **Nota**: Si necesitas escalar horizontalmente, considera mover las tareas cron a un proceso separado o usar un scheduler externo (como cron del sistema o un servicio dedicado).

### Variables de Entorno

El archivo `ecosystem.config.js` define diferentes entornos:

- **Development** (`env`): `NODE_ENV=development`, `PORT=8880`
- **Production** (`env_production`): `NODE_ENV=production`, `PORT=8880`
- **Staging** (`env_staging`): `NODE_ENV=staging`, `PORT=8880`

Las variables de `.env` se cargan automáticamente mediante `dotenv` en `app.js`.

### Auto-Restart

- **Autorestart**: `true` - Se reinicia automáticamente si crashea
- **Max Memory Restart**: `500M` - Se reinicia si excede 500MB de RAM
- **Max Restarts**: 10 - Máximo de reinicios en `min_uptime`
- **Min Uptime**: `10s` - Tiempo mínimo para considerar estable
- **Restart Delay**: `4000ms` - Delay entre reinicios

### Logging

Los logs se guardan en `./logs/`:
- `pm2-error.log` - Solo errores
- `pm2-out.log` - Solo output
- `pm2-combined.log` - Logs combinados
- Timestamps incluidos en formato `YYYY-MM-DD HH:mm:ss Z`

## 🔧 Configuración de Producción

### 1. Setup Inicial

```bash
# 1. Instalar dependencias
npm install

# 2. Configurar variables de entorno
cp .env.example .env
# Editar .env con valores de producción

# 3. Ejecutar migraciones
npx sequelize-cli db:migrate

# 4. Iniciar con PM2
npm run start:pm2:prod
```

### 2. Configurar Startup Automático

Para que PM2 inicie automáticamente al reiniciar el servidor:

```bash
# 1. Generar script de startup
npm run pm2:startup
# Esto mostrará un comando como:
# sudo env PATH=$PATH:/usr/bin pm2 startup systemd -u usuario --hp /home/usuario

# 2. Ejecutar el comando mostrado (con sudo)

# 3. Guardar la configuración actual
npm run pm2:save
```

### 3. Monitoreo

```bash
# Ver estado en tiempo real
npm run monit:pm2

# Ver logs
npm run logs:pm2

# Ver información detallada
pm2 show e-pos-api
```

## 🔄 Zero-Downtime Deployments

Para deployments sin downtime:

```bash
# Opción 1: Reload (recomendado)
npm run reload:pm2

# Opción 2: Graceful restart
pm2 reload e-pos-api
```

Esto recarga la aplicación sin desconectar clientes activos.

## 📊 Monitoreo y Métricas

PM2 proporciona métricas en tiempo real:

```bash
# Monitoreo interactivo
pm2 monit

# Información de un proceso
pm2 show e-pos-api

# Métricas en JSON
pm2 jlist
```

Métricas disponibles:
- CPU usage
- Memory usage
- Uptime
- Restarts count
- Logs

## 🐛 Troubleshooting

### La aplicación no inicia

```bash
# Ver logs de error
pm2 logs e-pos-api --err

# Ver información detallada
pm2 show e-pos-api

# Verificar variables de entorno
pm2 show e-pos-api | grep env
```

### La aplicación se reinicia constantemente

```bash
# Ver logs para identificar el error
pm2 logs e-pos-api --lines 200

# Verificar límite de memoria
pm2 show e-pos-api | grep memory

# Aumentar límite de memoria si es necesario
# Editar ecosystem.config.js: max_memory_restart
```

### PM2 no inicia al reiniciar el servidor

```bash
# Reconfigurar startup
pm2 unstartup
npm run pm2:startup
# Ejecutar el comando mostrado
pm2 save
```

### Limpiar logs

```bash
# Limpiar todos los logs
pm2 flush

# O manualmente
rm -rf logs/*.log
```

## 🔒 Consideraciones de Seguridad

1. **Variables de entorno**: Nunca commitear `.env` a git
2. **Logs**: Los logs pueden contener información sensible, asegurar permisos adecuados
3. **PM2 Web**: No exponer PM2 web interface en producción sin autenticación
4. **Permisos**: Ejecutar PM2 con usuario no-root cuando sea posible

## 📝 Notas Importantes

### node-cron y PM2

La aplicación usa `node-cron` para tareas programadas (notificaciones de inventario, eliminación de productos). Con `exec_mode: 'fork'` y `instances: 1`, estas tareas se ejecutan una sola vez.

Si necesitas escalar a múltiples instancias:
1. Mover tareas cron a un proceso separado
2. Usar cron del sistema operativo
3. Usar un servicio de scheduling externo

### Puerto

El puerto ahora usa `process.env.PORT || 8880` en `app.js`, permitiendo configuración flexible.

### Desarrollo vs Producción

- **Desarrollo**: Usar `npm run dev` (nodemon) para hot-reload
- **Producción**: Usar `npm run start:pm2:prod` (PM2) para gestión de procesos

## 🔗 Referencias

- [PM2 Documentation](https://pm2.keymetrics.io/docs/usage/quick-start/)
- [PM2 Ecosystem File](https://pm2.keymetrics.io/docs/usage/application-declaration/)
- [PM2 Best Practices](https://pm2.keymetrics.io/docs/usage/best-practices/)

