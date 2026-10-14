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
    return (
        <div className="min-h-screen flex items-center justify-center">
            <div className="border border-gray-400 p-6 rounded-lg shadow-sm">
                {
                  showErrorMessage ?
                  <div className="text-red-500 mb-4 text-center">
                    Erreur d'authentification
                  </div>
                  :
                  null
                }
                <form onSubmit={handleSubmit} className="flex flex-col items-center">
                  <div className="grid grid-cols-[auto_1fr] items-center gap-x-2 gap-y-2">
                    <label htmlFor="username" className="text-right">Nom d'utilisateur :</label>
                    <input id="username" type="text" name="username" className="border px-1" required={true} onChange={evt => {setData({...data, username : evt.target.value})}}/>

                    <label htmlFor="password" className="text-right">Mot de passe :</label>
                    <input id="password" type="password" name="password" className="border px-1" required={true} onChange={evt => {setData({...data, password : evt.target.value})}} />
                  </div>
                  <div className="mt-4">
                    <button className="border px-4 py-1 rounded cursor-pointer">Connecter</button>
                  </div>
                </form>
            </div>
        </div>
    );
}
