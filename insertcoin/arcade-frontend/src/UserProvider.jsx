import { createContext, useContext, useEffect, useState } from "react";
import axios from "axios";
import { API, comSessao } from "./api";

// Contexto com o utilizador que tem sessão iniciada (ou null)
const UserContext = createContext(null);

export const useUserContext = () => useContext(UserContext);

const UserProvider = ({ children }) => {

    const [user, setUser] = useState(null);
    // fica a true depois de se perguntar ao backend se existe uma sessão ativa
    const [verificado, setVerificado] = useState(false);

    // Volta a pedir ao backend os dados do utilizador (ex.: depois de mudar o avatar)
    const atualizarUser = () => {
        axios.get(API + 'user/', comSessao)
            .then(res => {
                setUser(res.data);
                setVerificado(true);
            })
            .catch(() => {
                setUser(null);
                setVerificado(true);
            });
    };

    useEffect(() => {
        atualizarUser();
    }, []);

    return (
        <UserContext.Provider value={{user, setUser, verificado, atualizarUser}}>
            {children}
        </UserContext.Provider>
    );
};

export default UserProvider;
