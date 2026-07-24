import express from "express";
import cors from "cors";
import { createServer } from "http";
import { Server } from "socket.io";
import dotenv from "dotenv";

// Charge .env.local (config backend : DB, ALLOWED_ORIGINS, PORT) puis .env.
dotenv.config({ path: [".env.local", ".env"] });

import { limiterGlobal } from "./lib/rateLimiter.js";
import { initSocket } from "./socket/chat.js";

import authRoutes         from "./routes/auth.routes.js";
import usersRoutes        from "./routes/users.routes.js";
import tripsRoutes        from "./routes/trips.routes.js";
import reservationsRoutes from "./routes/reservations.routes.js";
import paymentsRoutes     from "./routes/payments.routes.js";
import statsRoutes        from "./routes/stats.routes.js";
import notificationsRoutes from "./routes/notifications.routes.js";
import ratingsRoutes      from "./routes/ratings.routes.js";
import ticketsRoutes      from "./routes/tickets.routes.js";

const app = express();

const allowedOrigins = (process.env.ALLOWED_ORIGINS || "http://localhost:3000")
  .split(",").map(o => o.trim());

app.use(cors({
  origin: (origin, callback) => {
    if (!origin || allowedOrigins.includes(origin)) return callback(null, true);
    callback(new Error(`CORS bloqué : ${origin}`));
  },
  credentials: true,
}));

app.use(express.json({ limit: "10mb" }));
app.use(limiterGlobal);

app.get("/", (_, res) => res.send("API Move Together fonctionne"));

app.use(authRoutes);
app.use(usersRoutes);
app.use(tripsRoutes);
app.use(reservationsRoutes);
app.use(paymentsRoutes);
app.use(statsRoutes);
app.use(notificationsRoutes);
app.use(ratingsRoutes);
app.use(ticketsRoutes);

const httpServer = createServer(app);
const io = new Server(httpServer, { cors: { origin: allowedOrigins, methods: ["GET", "POST"] } });
initSocket(io);

const PORT = process.env.PORT || 4000;
httpServer.listen(PORT, () => console.log(`Serveur démarré sur le port ${PORT}`));
