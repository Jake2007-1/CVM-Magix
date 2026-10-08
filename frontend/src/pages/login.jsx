import { useState } from "react";
import { useNavigate } from "react-router";

export default function Login() {
    const navigate = useNavigate();
    const [showErrorMessage, setShowErrorMessage] = useState(false);
    const [data, setData] = useState({
        username : "",
        password : ""
    });
    const handleSubmit = evt =>{
      evt.preventDefault();
      let formData = new FormData();
      formData.append("username", data.username);
      formData.append("password", data.password);

      fetch("/api/login.php" , {
              method: "POST",
              body: formData,
          })
          .then(reponse => reponse.json())
          .then(result => {
              if (result == "INVALID_USERNAME_PASSWORD"){
                  setShowErrorMessage(true);
              }
              else{
                navigate("/lobby");
              }
              
                  
          })

    }
    return  <div>
              {
                showErrorMessage ?
                <div>
                  Erreur d'authentification
                </div>
                :
                null
              }
              <form onSubmit={handleSubmit} >
                <div>
                  Nom d'utilisateur : <input type="text" name="username" className="border" required={true} onChange={evt => {setData({...data, username : evt.target.value})}}/>
                </div>
                <div>
                  Mot de passe : <input type="password" name="password" className="border" required={true} onChange={evt => {setData({...data, password : evt.target.value})}} />
                </div>
                <div>
                  <button>Connecter</button>
                </div>
              </form>
            </div>
}
