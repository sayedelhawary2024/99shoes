FROM node:18

WORKDIR /app

COPY package.json .
RUN npm install

COPY . .

# أضف السطر ده عشان يضمن إنشاء المجلد مع صلاحيات صحيحة
RUN mkdir -p /app/uploads/products && chmod -R 755 /app/uploads/products

CMD ["npm", "start"]
