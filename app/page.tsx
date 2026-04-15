"use client";

export default function Home() {
  return (
    <div
      style={{
        height: "100vh",
        backgroundImage:
          "url(https://images.unsplash.com/photo-1465447142348-e9952c393450)",
        backgroundSize: "cover",
        backgroundPosition: "center",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
      }}
    >
      <div
        style={{
          backdropFilter: "blur(10px)",
          background: "rgba(0,0,0,0.5)",
          padding: "50px",
          borderRadius: "20px",
          textAlign: "center",
          color: "white",
        }}
      >
        <h1 style={{ fontSize: "48px", marginBottom: "10px" }}>
          Move Together
        </h1>

        <p style={{ marginBottom: "30px" }}>
          Plateforme moderne de covoiturage
        </p>

        <div style={{ display: "flex", gap: "20px", justifyContent: "center" }}>
          <a href="/login">
            <button style={btn}>Connexion</button>
          </a>

          <a href="/register">
            <button style={btn}>Inscription</button>
          </a>

          

          <a href="/help">
            <button style={btn}>Aide</button>
          </a>
        </div>
      </div>
    </div>
  );
}

const btn = {
  padding: "12px 25px",
  borderRadius: "8px",
  border: "none",
  cursor: "pointer",
  fontSize: "16px",
};