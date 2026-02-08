FROM node:22-alpine

WORKDIR /app

COPY package*.json ./

RUN npm install

COPY . .

EXPOSE 3000

# We use 'npm run dev' for development/demo ease, exposing the host.
# For production, we would build and serve with nginx or 'npm run preview'.
# Given the requirement "Frontend must be accessible at http://localhost:3000 after startup",
# and "npm run dev" usually runs on 5173, we need to configure vite or the command.
# Let's configure vite to use port 3000 and expose 0.0.0.0
CMD ["npm", "run", "dev", "--", "--host", "0.0.0.0", "--port", "3000"]
