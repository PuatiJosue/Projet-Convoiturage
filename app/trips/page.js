"use client";

import { useEffect, useState } from "react";

export default function TripsPage() {

  const [trips, setTrips] = useState([]);

  useEffect(() => {
    fetch("http://localhost:4000/trips")
      .then(res => res.json())
      .then(data => setTrips(data))
      .catch(error => console.error(error));
  }, []);

  return (

    <main style={styles.background}>

<style>{`

@media(max-width:768px){

.trips-container{
width:100% !important;
padding:20px !important;
}

.trip-card{
padding:15px !important;
}

}

`}</style>

      <div className="trips-container" style={styles.container}>

        <h1 style={styles.title}>Trajets disponibles</h1>

        {trips.length === 0 ? (
          <p style={styles.empty}>Aucun trajet disponible.</p>
        ) : (
          trips.map((trip) => (

            <div key={trip.id} className="trip-card" style={styles.card}>

              <p style={styles.text}>
                <strong>Conducteur :</strong> {trip.conducteur}
              </p>

              <p style={styles.text}>
                <strong>Départ :</strong> {trip.lieu_depart}
              </p>

              <p style={styles.text}>
                <strong>Destination :</strong> {trip.destination}
              </p>

            </div>

          ))
        )}

      </div>

    </main>

  );
}

const styles = {

background:{
minHeight:"100vh",
display:"flex",
justifyContent:"center",
alignItems:"center",
background:"linear-gradient(135deg,#0f0c29,#302b63,#24243e)",
padding:"20px"
},

container:{
background:"white",
padding:"40px",
borderRadius:"16px",
width:"500px",
boxShadow:"0 25px 50px rgba(0,0,0,0.4)"
},

title:{
fontSize:"1.8rem",
fontWeight:"bold",
marginBottom:"25px",
textAlign:"center"
},

card:{
background:"#f9fafb",
border:"1px solid #e5e7eb",
borderRadius:"10px",
padding:"18px",
marginBottom:"15px"
},

text:{
marginBottom:"6px",
color:"#1a1a1a"
},

empty:{
textAlign:"center",
color:"#6b7280"
}

};