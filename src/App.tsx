import React from 'react';
import { useGameStore } from './store/useGameStore';
import { MainMenuScreen } from './components/screens/MainMenuScreen';
import { OrderPlayScreen } from './components/screens/OrderPlayScreen';
import { ManualModal } from './components/modals/ManualModal';
import { FeedbackModal } from './components/modals/FeedbackModal';

export const App: React.FC = () => {
  const screen = useGameStore((s) => s.screen);

  return (
    <div className="h-screen w-screen overflow-hidden bg-[#2C1B17] flex items-center justify-center p-0 sm:p-2 xl:p-3">
      <div className="w-full h-full max-w-[1680px] lg:aspect-video max-h-screen bg-[#FBF6EE] sm:rounded-3xl sm:border-4 border-[#3E2723] shadow-2xl overflow-hidden flex flex-col relative">
        {screen === 'menu' ? <MainMenuScreen /> : <OrderPlayScreen />}
        <ManualModal />
        <FeedbackModal />
      </div>
    </div>
  );
};

export default App;
