# ຄູ່ມື Deploy ຂຶ້ນ Hosting aaPanel (Production)

ລະບົບ **ຝຶກພາສາອັງກິດ (TypeScript Full-Stack + SQLite)** ສາມາດ Deploy ຂຶ້ນ **aaPanel** ໄດ້ 2 ວິທີ. ແນະນຳ **ວິທີທີ 1 (Node.js 24 + PM2 + Nginx)** ເພາະເບົາ, ໄວ ແລະ ຈັດການງ່າຍສຸດ.

---

## ສິ່ງທີ່ຕ້ອງຕຽມໃນ aaPanel
1. **Node.js Version Manager** (ໃນ aaPanel → App Store → ຕິດຕັ້ງ **Node.js v24.x**).
2. **PM2 Manager** (ຫຼື ຕິດຕັ້ງຜ່ານ SSH: `npm i -g pm2 pnpm`).
3. **Nginx** (ຕິດຕັ້ງມາພ້ອມ aaPanel ຢູ່ແລ້ວ).

---

## ວິທີທີ 1: Deploy ດ້ວຍ Node.js + PM2 (ແນະນຳ)

### ຂັ້ນຕອນ 1: ອັບໂຫຼດໂຄ້ດຂຶ້ນ Server
- ອັບໂຫຼດໂຟນເດີໂປຣເຈັກ (ຫຼື `git clone`) ໄປໄວ້ທີ່ `/www/wwwroot/english`
  *(ບໍ່ຕ້ອງອັບໂຫຼດໂຟນເດີ `node_modules` ແລະ `legacy`)*

### ຂັ້ນຕອນ 2: ສ້າງໄຟລ໌ `.env`
ສ້າງໄຟລ໌ `/www/wwwroot/english/.env` (ກ໋ອບປີ້ຈາກ `.env.example`):

```env
NODE_ENV=production
PORT=3001
DB_PATH=/www/wwwroot/english/server/data/english.db

# ໃສ່ Domain ແທ້ຂອງເຈົ້າ (ສຳຄັນສຳລັບ Google Login)
APP_URL=https://english.yourdomain.com

# Optional: AI Tutor (Gemini 2.5 Flash)
GEMINI_API_KEY=

# Optional: ສົ່ງລະຫັດ OTP ທາງອີເມວຈິງ (Resend)
RESEND_API_KEY=
MAIL_FROM=Lao English Trainer <noreply@yourdomain.com>

# Optional: Google OAuth 2.0
# Redirect URI ໃນ Google Console: https://english.yourdomain.com/api/auth/google/callback
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
```

### ຂັ້ນຕອນ 3: Build & ລັນແອັບຜ່ານ SSH Terminal
ເປີດ Terminal ໃນ aaPanel ແລ້ວລັນ:

```bash
cd /www/wwwroot/english
chmod +x deploy/deploy-aapanel.sh
./deploy/deploy-aapanel.sh
```

> ສະຄຣິບນີ້ຈະ `pnpm install`, `pnpm build`, ລັນແອັບດ້ວຍ PM2 (`ecosystem.config.cjs`) ແລະ ກວດ `/api/health` ໃຫ້ອັດຕະໂນມັດ.

### ຂັ້ນຕອນ 4: ຕັ້ງຄ່າ Domain + Reverse Proxy + SSL ໃນ aaPanel
1. ໄປທີ່ **Website → Add Site** → ໃສ່ Domain (ເຊັ່ນ `english.yourdomain.com`) → PHP version ເລືອກ **Static**.
2. ກົດເຂົ້າ **Settings** ຂອງເວັບນັ້ນ → ໄປທີ່ **SSL → Let's Encrypt** → ກົດຂໍ SSL ແລະ ເປີດ **Force HTTPS**.
3. ໄປທີ່ **Reverse Proxy → Add Reverse Proxy**:
   - Proxy Name: `english`
   - Target URL: `http://127.0.0.1:3001`
   - Sent Domain: `$host`
   *(ຫຼື ກ໋ອບປີ້ Config ຈາກ `deploy/nginx-aapanel.conf` ໄປວາງໃສ່ Config ຂອງເວັບໄດ້ເລີຍ).*

---

## ວິທີທີ 2: Deploy ດ້ວຍ Docker ໃນ aaPanel
ຖ້າ Server ມີ **Docker Manager** ຢູ່ແລ້ວ:
```bash
cd /www/wwwroot/english
docker compose up -d --build
```
ແລ້ວຕັ້ງ Nginx Reverse Proxy ໄປທີ່ `http://127.0.0.1:3001` + ເປີດ SSL ຄືຂັ້ນຕອນ 4 ດ້ານເທິງ.

---

## ການສຳຮອງຂໍ້ມູນ (Backup)
- ຂໍ້ມູນຜູ້ໃຊ້, ປະຫວັດການຮຽນ ແລະ ລາຍມືທັງໝົດຢູ່ໃນໄຟລ໌ດຽວ:
  `/www/wwwroot/english/server/data/english.db`
- ສາມາດຕັ້ງ **Cron Job** ໃນ aaPanel ໃຫ້ Backup ໂຟນເດີ `/www/wwwroot/english/server/data` ທຸກຄືນໄດ້ເລີຍ.

## ຄຳສັ່ງທີ່ໃຊ້ເລື້ອຍໆ
- ເບິ່ງ Log ແອັບ: `pm2 logs lao-english-trainer`
- ຣີສະຕາດແອັບ: `pm2 restart lao-english-trainer`
- ອັບເດດເວີຊັນໃໝ່: `git pull && ./deploy/deploy-aapanel.sh`
