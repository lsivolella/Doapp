import { Route, Routes } from 'react-router';

import ThemeDisplay from '@/pages/ThemeDisplay';
import Home from './pages/Home';

function App() {

  return (
    <Routes>
      <Route path='/' element={<Home />} />
      <Route path='/theme' element={<ThemeDisplay />} />
    </Routes>
  );
}

export default App;
