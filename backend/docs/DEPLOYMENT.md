# Deployment Guide

## Target: Ubuntu 22.04 VPS

---

## 1. Server Setup

```bash
# Update system
apt update && apt upgrade -y

# Install Docker
curl -fsSL https://get.docker.com | sh
usermod -aG docker $USER
newgrp docker

# Install Docker Compose
apt install docker-compose-plugin -y

# Install Node.js 20
curl -fsSL https://deb.nodesource.com/setup_20.x | bash -
apt install -y nodejs
```

---

## 2. Clone & Configure

```bash
git clone https://github.com/abderraoufvisa-dotcom/vfs-bot-global.git /opt/vfs-bot
cd /opt/vfs-bot
cp .env.example .env
nano .env   # Fill in all required variables
```

---

## 3. Production Docker Compose

```bash
docker-compose up -d
```

This starts:
- `app` — Node.js backend on port 3001
- `frontend` — Next.js on port 3000
- `db` — PostgreSQL
- `redis` — Redis

### Run Prisma migrations
```bash
docker-compose exec app npx prisma migrate deploy
```

---

## 4. Reverse Proxy (Nginx)

```nginx
server {
    listen 80;
    server_name your-domain.com;

    location /api {
        proxy_pass http://localhost:3001;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }

    location / {
        proxy_pass http://localhost:3000;
        proxy_set_header Host $host;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
    }
}
```

```bash
apt install nginx -y
nano /etc/nginx/sites-available/vfs-bot
ln -s /etc/nginx/sites-available/vfs-bot /etc/nginx/sites-enabled/
nginx -t && systemctl reload nginx
```

### Add HTTPS (Let's Encrypt)
```bash
apt install certbot python3-certbot-nginx -y
certbot --nginx -d your-domain.com
```

---

## 5. Monitor with PM2 (alternative to Docker)

```bash
npm install -g pm2

# Start backend
cd /opt/vfs-bot/backend && npm run build
pm2 start dist/index.js --name vfs-backend

# Start frontend
cd /opt/vfs-bot/frontend && npm run build
pm2 start node_modules/.bin/next --name vfs-frontend -- start -p 3000

pm2 save
pm2 startup
```

---

## 6. Environment Security

- Store `.env` with `chmod 600 .env`
- Never commit `.env` to git (it's in `.gitignore`)
- Rotate `JWT_ACCESS_SECRET` and `JWT_REFRESH_SECRET` periodically
- Use a secrets manager (HashiCorp Vault, AWS Secrets Manager) for production

---

## 7. Logs

```bash
# Docker logs
docker-compose logs -f app

# Or query via API
curl -H "Authorization: Bearer <token>" http://localhost:3001/api/logs
curl -H "Authorization: Bearer <token>" "http://localhost:3001/api/logs/export?format=csv" -o logs.csv
```

---

## 8. Updating

```bash
cd /opt/vfs-bot
git pull
docker-compose down
docker-compose up -d --build
docker-compose exec app npx prisma migrate deploy
```
