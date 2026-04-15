"use client";

import { useRouter } from "next/navigation";

// TYPE DEMANDE
type Demande = {

  passager: string;

  chauffeur: string;

  depart: string;

  prix: string;

  message: string;

};

export default function Demandes() {

  const router = useRouter(); // 

  const user =
    JSON.parse(localStorage.getItem("user") || "null");


  const demandes: Demande[] =

    JSON.parse(localStorage.getItem("demandes") || "[]")

      .filter((d: Demande) =>

        d.chauffeur === user?.nom

      );


  // ouvrir chat
  const ouvrirChat = (passager: string) => {

    localStorage.setItem("chatUser", passager);

    router.push("/chat"); // 

  };


  return (

    <main
      className="min-h-screen flex justify-center items-center bg-cover"
      style={{ backgroundImage: "url('/map-bg.jpg')" }}
    >

      <div className="bg-white/90 p-10 w-[500px]">

        <h1 className="text-3xl">

          Demandes

        </h1>


        {demandes.map((d: Demande, i: number) => (

          <div key={i}
            className="bg-white p-3 mt-3">

            <p>

              Passager: {d.passager}

            </p>


            <p>

              Prix: {d.prix}$

            </p>


            <button

              onClick={() => ouvrirChat(d.passager)}

              className="bg-blue-600 text-white px-3 py-1"

            >

              Chat

            </button>


          </div>

        ))}


      </div>

    </main>

  );

}