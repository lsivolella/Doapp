
import { Route, Routes } from 'react-router';

import ThemeDisplay from '@/pages/ThemeDisplay';
import MainLayout from './layouts/MainLayout';
import Home from './pages/Home';
import Conta from './pages/Conta';

function App() {
  return (
    <Routes>
      <Route element={<MainLayout />}>
        <Route path='/' element={<Home />} />
      </Route>
      <Route path='/theme' element={<ThemeDisplay />} />
      <Route path='/conta' element={<Conta />} />
    </Routes>
  );
}

export default App;
