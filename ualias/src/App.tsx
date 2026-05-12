import Gamezone from './components/gamezone/Gamezone';
import Header from './components/header/Header';
import Teams from './components/teams/Teams';
import useWS from './hooks/useWS';

function App() {
  useWS();

  return (
    <div className="flex flex-col w-full min-h-full">
      <Header />

      <div className="p-4 grid grid-cols-4 gap-8 flex-1">
        <Teams />

        <Gamezone />
      </div>
    </div>
  );
}

export default App;
