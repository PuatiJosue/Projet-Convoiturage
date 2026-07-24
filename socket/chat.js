import db from "../lib/db.js";

const presence = new Map();

export function initSocket(io) {
  io.on("connection", (socket) => {

    socket.on("set_presence", ({ nom, statut }) => {
      presence.set(nom, { socketId: socket.id, statut: statut || "en_ligne" });
      socket.data.nom = nom;
      io.emit("presence_update", { nom, statut: statut || "en_ligne" });
    });

    socket.on("set_statut", ({ nom, statut }) => {
      if (presence.has(nom)) {
        presence.get(nom).statut = statut;
        io.emit("presence_update", { nom, statut });
      }
    });

    socket.on("get_presence", ({ nom }) => {
      const p = presence.get(nom);
      socket.emit("presence_update", { nom, statut: p ? p.statut : "hors_ligne" });
    });

    socket.on("rejoindre", ({ userA, userB }) => {
      socket.join([userA, userB].sort().join("-"));
    });

    socket.on("message", async ({ sender, receiver, text }) => {
      const salle = [sender, receiver].sort().join("-");
      try {
        await db.query("INSERT INTO messages (sender, receiver, text) VALUES (?, ?, ?)", [sender, receiver, text]);
      } catch (err) { console.error("Erreur sauvegarde message :", err); }
      io.to(salle).emit("message", { sender, receiver, text });
    });

    socket.on("disconnect", () => {
      const nom = socket.data.nom;
      if (nom) {
        presence.delete(nom);
        io.emit("presence_update", { nom, statut: "hors_ligne" });
      }
    });
  });
}
