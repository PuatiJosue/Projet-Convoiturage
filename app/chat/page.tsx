
"use client";

import { useEffect, useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { io, Socket } from "socket.io-client";

type Message = {
  sender: string;
  receiver: string;
  text: string;
};

interface User {
  id: number;
  nom: string;
  role: string;
}

export default function Chat() {

  const [user, setUser] = useState<User | null>(null);
  const [chatUser, setChatUser] = useState<string>("");
  const [messages, setMessages] = useState<Message[]>([]);
  const [text, setText] = useState("");

  const socketRef = useRef<Socket | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);

  const router = useRouter(); 

  useEffect(() => {

    const userStocke: User = JSON.parse(localStorage.getItem("user") || "null");
    const params = new URLSearchParams(window.location.search);
    const destinataire = params.get("with") || "";

    if (!userStocke) {
      router.push("/login");
      return;
    }

    setUser(userStocke);
    setChatUser(destinataire);

    fetch(`http://localhost:4000/messages/${userStocke.nom}/${destinataire}`)
      .then((res) => res.json())
      .then((data) => setMessages(data))
      .catch((err) => console.error("Erreur lors du chargement des messages :", err));

    const socket = io("http://localhost:4000", {
      reconnection: true,
      reconnectionAttempts: 10,
      reconnectionDelay: 1000,
    });

    socketRef.current = socket;

    socket.emit("rejoindre", {
      userA: userStocke.nom,
      userB: destinataire,
    });

    socket.on("message", (msg: Message) => {
      setMessages((prev) => [...prev, msg]);
    });

    return () => {
      socket.disconnect();
    };

  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const envoyer = () => {

    if (!text.trim() || !user || !socketRef.current) return;

    const msg: Message = {
      sender: user.nom,
      receiver: chatUser,
      text: text.trim(),
    };

    socketRef.current.emit("message", msg);

    setText("");
  };

  const gererTouche = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") envoyer();
  };

  const deconnecter = () => {
    socketRef.current?.disconnect();
    localStorage.removeItem("user");
    router.push("/login");
  };

  return (
    <div style={{
      minHeight: "100vh",
      background: "linear-gradient(-45deg,#1a1a2e,#16213e,#0f3460,#533483)",
      backgroundSize: "400% 400%",
      animation: "gradientBG 10s ease infinite",
      fontFamily: "Arial",
      display: "flex",
      flexDirection: "column",
    }}>

<style>{`

@keyframes gradientBG {
0% {background-position:0% 50%;}
50% {background-position:100% 50%;}
100% {background-position:0% 50%;}
}

.message-bubble {
animation: messageIn .2s ease forwards;
}

@keyframes messageIn {
from {opacity:0; transform:scale(.95);}
to {opacity:1; transform:scale(1);}
}

/* RESPONSIVE */

@media (max-width:768px){

nav{
padding:12px 16px !important;
}

nav div{
gap:12px !important;
flex-wrap:wrap;
}

nav a{
font-size:13px !important;
}

.chat-container{
max-width:100% !important;
border-radius:0 !important;
}

.chat-messages{
height:calc(100vh - 230px) !important;
}

}

`}</style>

      <nav style={{
        background:"rgba(255,255,255,0.05)",
        backdropFilter:"blur(10px)",
        padding:"16px 32px",
        display:"flex",
        justifyContent:"space-between",
        alignItems:"center",
        borderBottom:"1px solid rgba(255,255,255,0.1)",
      }}>
        <h1 style={{color:"white",fontSize:"1.5rem",fontWeight:"bold"}}>
          Move Together 🚗
        </h1>

        <div style={{display:"flex",gap:"24px",alignItems:"center"}}>

          <a
          href={user?.role === "conducteur" ? "/dashboard-driver" : "/dashboard-passenger"}
          style={{color:"rgba(255,255,255,0.8)",textDecoration:"none"}}>
          Dashboard
          </a>

          <a
          href="/mes-reservations"
          style={{color:"rgba(255,255,255,0.8)",textDecoration:"none"}}>
           Mes réservations
          </a>

          <a
          href="/chat"
          style={{color:"white",fontWeight:"bold",textDecoration:"none"}}>
           Chat
          </a>

          <button
          onClick={deconnecter}
          style={{
          color:"#ff6b6b",
          background:"none",
          border:"1px solid rgba(255,100,100,0.4)",
          borderRadius:"8px",
          padding:"6px 14px",
          cursor:"pointer",
          fontSize:"14px",
          fontWeight:"bold",
          }}>
           Déconnexion
          </button>

        </div>
      </nav>

      <div style={{
        flex:1,
        display:"flex",
        justifyContent:"center",
        alignItems:"center",
        padding:"20px",
      }}>

        <div
        className="chat-container"
        style={{
          background:"rgba(255,255,255,0.07)",
          backdropFilter:"blur(20px)",
          borderRadius:"24px",
          border:"1px solid rgba(255,255,255,0.15)",
          boxShadow:"0 25px 60px rgba(0,0,0,0.5)",
          width:"100%",
          maxWidth:"600px",
          overflow:"hidden"
        }}>

          <div style={{
            background:"rgba(59,130,246,0.2)",
            borderBottom:"1px solid rgba(255,255,255,0.1)",
            padding:"20px 24px",
            display:"flex",
            alignItems:"center",
            gap:"12px"
          }}>

            <div style={{
              width:"44px",
              height:"44px",
              borderRadius:"50%",
              background:"linear-gradient(135deg,#3b82f6,#8b5cf6)",
              display:"flex",
              alignItems:"center",
              justifyContent:"center",
              color:"white",
              fontWeight:"bold",
              fontSize:"18px"
            }}>
              {chatUser?.charAt(0).toUpperCase()}
            </div>

            <div>
              <p style={{color:"white",fontWeight:"bold",margin:0}}>
                {chatUser}
              </p>
              <p style={{color:"#22c55e",fontSize:"0.8rem",margin:0}}>
                ● En ligne
              </p>
            </div>

          </div>

          <div
          className="chat-messages"
          style={{
            height:"380px",
            overflowY:"auto",
            padding:"20px",
            display:"flex",
            flexDirection:"column",
            gap:"12px"
          }}>

            {messages.length===0 && (
              <p style={{
                color:"rgba(255,255,255,0.4)",
                textAlign:"center",
                margin:"auto"
              }}>
               Commencez la conversation avec {chatUser}
              </p>
            )}

            {messages.map((m,i)=>(
              <div
              key={i}
              className="message-bubble"
              style={{
                display:"flex",
                justifyContent:
                m.sender===user?.nom
                ?"flex-end"
                :"flex-start"
              }}>

                <div style={{
                  maxWidth:"70%",
                  padding:"10px 16px",
                  borderRadius:
                  m.sender===user?.nom
                  ?"18px 18px 4px 18px"
                  :"18px 18px 18px 4px",
                  background:
                  m.sender===user?.nom
                  ?"linear-gradient(135deg,#3b82f6,#2563eb)"
                  :"rgba(255,255,255,0.12)",
                  color:"white"
                }}>

                  {m.sender!==user?.nom && (
                    <p style={{
                      color:"#93c5fd",
                      fontSize:"0.75rem",
                      margin:"0 0 4px 0",
                      fontWeight:"bold"
                    }}>
                      {m.sender}
                    </p>
                  )}

                  <p style={{margin:0}}>
                    {m.text}
                  </p>

                </div>

              </div>
            ))}

            <div ref={bottomRef}/>

          </div>

          <div style={{
            padding:"16px 20px",
            borderTop:"1px solid rgba(255,255,255,0.1)",
            display:"flex",
            gap:"12px",
            background:"rgba(0,0,0,0.2)"
          }}>

            <input
            className="chat-input"
            type="text"
            value={text}
            onChange={(e)=>setText(e.target.value)}
            onKeyDown={gererTouche}
            placeholder="Écrivez votre message..."
            style={{
              flex:1,
              padding:"12px 16px",
              borderRadius:"12px",
              border:"2px solid rgba(255,255,255,0.15)",
              background:"rgba(255,255,255,0.1)",
              color:"white",
              fontSize:"15px"
            }}
            />

            <button
            onClick={envoyer}
            style={{
              background:"#3b82f6",
              color:"white",
              padding:"12px 20px",
              borderRadius:"12px",
              border:"none",
              cursor:"pointer",
              fontWeight:"bold"
            }}>
            Envoyer 
            </button>

          </div>

        </div>

      </div>

    </div>
  );
}

