import UserProvider from "./UserProvider";
import SiteRoutes from "./SiteRoutes";

// O componente SiteRoutes (e todos os seus descendentes) ficam com acesso ao
// contexto do utilizador, através do padrão "children prop" do UserProvider.
function App() {
    return (
        <UserProvider>
            <SiteRoutes/>
        </UserProvider>
    );
}

export default App;
