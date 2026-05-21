FROM node:20-alpine

WORKDIR /app

COPY package*.json ./

RUN npm install

COPY . .

# Build the app (if we wanted production build)
# RUN npm run build

EXPOSE 5173

# Start Vite server, bound to 0.0.0.0
CMD ["npm", "run", "dev", "--", "--host"]
