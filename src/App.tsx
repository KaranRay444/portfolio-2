import "./App.css";
import SpideyHero from "./components/SpideyHero";
import MainContainer from "./components/MainContainer";
import { LoadingProvider } from "./context/LoadingProvider";

const App = () => (
  <LoadingProvider>
    <MainContainer>
      <SpideyHero />
    </MainContainer>
  </LoadingProvider>
);

export default App;
