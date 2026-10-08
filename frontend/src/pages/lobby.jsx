import { useState } from "react";
import { useNavigate } from "react-router";


export default function Lobby() {
    const navigate = useNavigate();
    const [showErrorMessage, setShowErrorMessage] = useState(false);

    const handleClick = () => {
        fetch("/api/logout.php")
          .then(reponse => reponse.json())
          .then(result => {
              if (result == "INVALID_KEY"){
                  setShowErrorMessage(true);
              }
              else{
                navigate("/");
              }
              
                  
          })
        
    }  

    return  <div title="Contact">
                {
                    showErrorMessage ?
                    <div>
                        clé invalid
                    </div>
                    :
                    null
                }
                <h1>Lobby</h1>
                <button onClick={handleClick}>Se déconnecter</button>
            </div>
}
