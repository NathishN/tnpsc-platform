# TNPSC Academy Production Deployment Guide

## 1. System Requirements

- **Operating System**: Ubuntu 22.04 LTS / Debian 12 / Any modern Linux distribution
- **Hardware Minimum**: 2 vCPU, 4 GB RAM, 20 GB SSD
- **Hardware Recommended**: 4 vCPU, 8 GB RAM, 50 GB NVMe SSD
- **Software Dependencies**: Docker 24+, Docker Compose v2+

---

## 2. Docker Compose Deployment (Recommended)

The easiest and most reliable method to deploy the complete stack is using Docker Compose.

### Step 1: Clone Repository & Configure Environment
```bash
git clone https://github.com/your-org/tnpsc-platform.git
cd tnpsc-platform

# Copy example environment configuration
cp .env.example .env
```

### Step 2: Configure Environment Variables
Edit `.env` and set secure credentials:
```ini
PROJECT_NAME="TNPSC Academy"
ENVIRONMENT=production

# Database (PostgreSQL container in docker-compose.yml)
DATABASE_URL=postgresql://tnpsc_admin:StrongDbPassword2026!@db:5432/tnpsc_academy

# JWT Authentication
SECRET_KEY=generate-a-strong-random-64-character-secret-key-here
ACCESS_TOKEN_EXPIRE_MINUTES=60
REFRESH_TOKEN_EXPIRE_DAYS=14

# AI APIs (Optional)
GEMINI_API_KEY=your_gemini_api_key_here
GROQ_API_KEY=your_groq_api_key_here
```

### Step 3: Launch Containers
```bash
docker compose up -d --build
```

### Step 4: Verify Running Services
```bash
docker compose ps
```
You should see 3 running containers:
- `tnpsc_postgres`: PostgreSQL database on port `5432`
- `tnpsc_backend`: FastAPI application on port `8000`
- `tnpsc_frontend`: Nginx serving React production build on port `3000` (or `80`)

### Step 5: Seed Official Group 4 Syllabus & Authentic Questions
```bash
docker compose exec backend python -m app.data.seed
```

---

## 3. Native Linux (Bare-Metal / VM) Deployment

If deploying without Docker:

### 3.1 Backend Setup (FastAPI & PostgreSQL)
```bash
cd backend

# Create virtual environment
python3 -m venv venv
source venv/bin/activate

# Install production dependencies
pip install -r requirements.txt

# Run migrations and seed data
python -c "from app.core.database import init_db; init_db()"
python -m app.data.seed

# Run with Gunicorn + Uvicorn workers
gunicorn app.main:app -w 4 -k uvicorn.workers.UvicornWorker -b 127.0.0.1:8000
```

### 3.2 Frontend Build (React + Vite)
```bash
cd frontend
npm ci
npm run build
# The optimized production bundle will be in frontend/dist/
```

### 3.3 Nginx Reverse Proxy Configuration
Place the following in `/etc/nginx/sites-available/tnpscacademy.conf`:
```nginx
server {
    listen 80;
    server_name tnpscacademy.in www.tnpscacademy.in;

    # Serve React Static Files
    location / {
        root /var/www/tnpsc-platform/frontend/dist;
        index index.html;
        try_files $uri $uri/ /index.html;
    }

    # Reverse Proxy API to FastAPI
    location /api/ {
        proxy_pass http://127.0.0.1:8000/api/;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```
Enable and reload Nginx:
```bash
sudo ln -s /etc/nginx/sites-available/tnpscacademy.conf /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx
```

### 3.4 Enable SSL via Let's Encrypt Certbot
```bash
sudo apt install certbot python3-certbot-nginx -y
sudo certbot --nginx -d tnpscacademy.in -d www.tnpscacademy.in
```

---

## 4. Database Backup & Disaster Recovery

### Automated Daily Backup Script
```bash
#!/bin/bash
BACKUP_DIR="/backups/tnpsc"
TIMESTAMP=$(date +"%Y%m%d_%H%M%S")
mkdir -p $BACKUP_DIR

docker exec -t tnpsc_postgres pg_dump -U tnpsc_admin tnpsc_academy | gzip > $BACKUP_DIR/tnpsc_backup_$TIMESTAMP.sql.gz

# Keep only the last 14 days of backups
find $BACKUP_DIR -name "*.sql.gz" -mtime +14 -delete
```

### Database Restore Procedure
```bash
gunzip -c /backups/tnpsc/tnpsc_backup_20261123.sql.gz | docker exec -i tnpsc_postgres psql -U tnpsc_admin -d tnpsc_academy
```

---

## 5. Health Checks & Monitoring

- **API Health Check**: `GET http://localhost:8000/health` (returns `{"status": "healthy"}`)
- **Container Logs**:
  ```bash
  docker compose logs -f backend
  docker compose logs -f frontend
  ```
