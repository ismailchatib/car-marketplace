# AutoMarket - Marketplace Voiture

Projet full-stack MERN: Node.js, Express, MongoDB, React, JWT, bcrypt et Socket.io.

## Modeles
- User: signup, login, me
- Car: CRUD complet
- Offer: CRUD complet

## WebSocket events
- car:created
- car:updated
- car:deleted
- offer:created
- notification:new

## Installation backend
```bash
cd backend
npm install
copy .env.example .env
npm run dev
```

Dans `backend/.env`, mettre votre vrai MONGODB_URI.

## Installation frontend
```bash
cd frontend
npm install
copy .env.example .env
npm run dev
```

## Deploiement Render
Backend: Web Service, build command `npm install`, start command `npm start`.
Frontend: Static Site, build command `npm install && npm run build`, publish directory `dist`.
