FROM node:22-alpine
WORKDIR /app

# Copiar archivos de dependencias
COPY package.json ./
COPY backend/package*.json ./backend/
COPY frontend/package*.json ./frontend/

# Instalar dependencias
RUN npm --prefix backend install
RUN npm --prefix frontend install

# Copiar código fuente
COPY . .

# Compilar frontend
RUN npm --prefix frontend run build

ENV NODE_ENV=production
ENV PORT=5001
EXPOSE 5001

CMD ["npm", "start"]
