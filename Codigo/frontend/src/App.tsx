
import { Route, Routes } from 'react-router';

import ThemeDisplay from '@/pages/ThemeDisplay';
import MainLayout from './layouts/MainLayout';
import Adicionar from './pages/Adicionar';
import Home from './pages/Home';

function App() {
  return (
    <Routes>
      <Route element={<MainLayout />}>
        <Route path='/' element={<Home />} />
        <Route path='/adicionar' element={<Adicionar />} />
      </Route>
      <Route path='/theme' element={<ThemeDisplay />} />
    </Routes>
  );
}

export default App;
