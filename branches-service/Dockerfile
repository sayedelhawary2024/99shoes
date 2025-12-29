FROM node:18-alpine

# تحديد مجلد العمل داخل الكونتينر
WORKDIR /app

# نسخ package.json وتثبيت الـ dependencies أولاً (للـ caching)
COPY package*.json ./
RUN npm install

# نسخ باقي الكود
COPY . .

# فتح البورت
EXPOSE 5001

# تشغيل التطبيق
CMD ["node", "src/app.js"]
