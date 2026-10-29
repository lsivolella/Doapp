
import { Route, Routes } from 'react-router';

import ThemeDisplay from '@/pages/ThemeDisplay';
import MainLayout from './layouts/MainLayout';
import Adicionar from './pages/Adicionar';
import CadastrarItem from './pages/CadastrarItem';
import EmConstrucao from './pages/EmConstrucao';
import Home from './pages/Home';
import ItemPublicado from './pages/ItemPublicado';
import DetalheSolicitacao from './pages/solicitacao/DetalheSolicitacao';
import EditarSolicitacao from './pages/solicitacao/EditarSolicitacao';
import NovaSolicitacao from './pages/solicitacao/NovaSolicitacao';
import PedidoPublicado from './pages/solicitacao/PedidoPublicado';

function App() {
  return (
    <Routes>
      <Route element={<MainLayout />}>
        <Route path='/' element={<Home />} />
        <Route path='/adicionar' element={<Adicionar />} />
        <Route path='/adicionar/item/:id?' element={<CadastrarItem />} />
        <Route path='/adicionar/item/:id/publicado' element={<ItemPublicado />} />
        {/* Provisória: a página da doação é de outra task. */}
        <Route path='/doacoes/:id' element={<EmConstrucao />} />
        <Route path='/adicionar/pedido' element={<NovaSolicitacao />} />
        <Route path='/adicionar/pedido/:id/publicado' element={<PedidoPublicado />} />
        <Route path='/pedidos/:id' element={<DetalheSolicitacao />} />
        <Route path='/pedidos/:id/editar' element={<EditarSolicitacao />} />
      </Route>
      <Route path='/theme' element={<ThemeDisplay />} />
    </Routes>
  );
}

export default App;
