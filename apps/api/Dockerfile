# Node.js base image
FROM node:20-alpine

# Working directory set karein
WORKDIR /app

# Package files copy karein
COPY package*.json ./
COPY prisma ./prisma/

# Dependencies install karein
RUN npm install

# Prisma client generate karein
RUN npx prisma generate

# Baaki saara code copy karein
COPY . .

# TypeScript ko compile karein (agar zaroorat ho toh)
RUN npm run build

# Port expose karein
EXPOSE 5001

# Server start karein
CMD ["npm", "run", "dev"]