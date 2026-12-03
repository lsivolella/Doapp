import { Route, Routes } from 'react-router';

import RotaProtegida from '@/features/autenticacao/RotaProtegida';
import RotaVisitante from '@/features/autenticacao/RotaVisitante';
import ThemeDisplay from '@/pages/ThemeDisplay';
import AuthLayout from './layouts/AuthLayout';
import MainLayout from './layouts/MainLayout';
import Adicionar from './pages/Adicionar';
import Conversa from './pages/bate-papo/Conversa';
import Conversas from './pages/bate-papo/Conversas';
import Busca from './pages/Busca';
import CadastrarItem from './pages/CadastrarItem';
import Conta from './pages/Conta';
import CriarConta from './pages/CriarConta';
import DicasSeguranca from './pages/DicasSeguranca';
import Entrar from './pages/Entrar';
import EsqueciSenha from './pages/EsqueciSenha';
import Home from './pages/Home';
import ItemPublicado from './pages/ItemPublicado';
import Menu from './pages/Menu';
import MinhasDoacoes from './pages/MinhasDoacoes';
import ItensExcluidos from './pages/ItensExcluidos';
import NaoEncontrada from './pages/NaoEncontrada';
import Notificacoes from './pages/Notificacoes';
import Perfil from './pages/Perfil';
import RedefinirSenha from './pages/RedefinirSenha';
import Sugestoes from './pages/Sugestoes';
import DetalheDoacao from './pages/DetalheDoacao';
import DetalheReserva from './pages/reserva/DetalheReserva';
import EntregarReserva from './pages/reserva/EntregarReserva';
import DetalheSolicitacao from './pages/solicitacao/DetalheSolicitacao';
import EditarDoacao from './pages/EditarDoacao';
import EditarSolicitacao from './pages/solicitacao/EditarSolicitacao';
import NovaSolicitacao from './pages/solicitacao/NovaSolicitacao';
import PedidoPublicado from './pages/solicitacao/PedidoPublicado';

function App() {
  return (
    <Routes>
      <Route element={<MainLayout />}>
        <Route path='/' element={<Home />} />
        <Route element={<RotaProtegida />}>
          <Route path='/adicionar' element={<Adicionar />} />
          <Route path='/adicionar/item/:id?' element={<CadastrarItem />} />
          <Route path='/adicionar/item/:id/publicado' element={<ItemPublicado />} />
          <Route path='/adicionar/pedido' element={<NovaSolicitacao />} />
          <Route path='/adicionar/pedido/:id/publicado' element={<PedidoPublicado />} />
          <Route path='/pedidos/:id/editar' element={<EditarSolicitacao />} />
          <Route path='/reservas/:id' element={<DetalheReserva />} />
          <Route path='/reservas/:id/entregar' element={<EntregarReserva />} />
          <Route path='/sugestoes' element={<Sugestoes />} />
          <Route path='/minhas-doacoes' element={<MinhasDoacoes />} />
          <Route path='/itens-excluidos' element={<ItensExcluidos />} />
          <Route path='/doacoes/:id/editar' element={<EditarDoacao />} />
          <Route path='/menu' element={<Menu />} />
          <Route path='/conta' element={<Conta />} />
          <Route path='/bate-papo' element={<Conversas />} />
          <Route path='/bate-papo/:id' element={<Conversa />} />
          <Route path='/voce' element={<Perfil />} />
          <Route path='/notificacoes' element={<Notificacoes />} />
        </Route>
        <Route path='/buscar' element={<Busca />} />
        <Route path='/dicas-de-seguranca' element={<DicasSeguranca />} />
        <Route path='/doacoes/:id' element={<DetalheDoacao />} />
        <Route path='/pedidos/:id' element={<DetalheSolicitacao />} />
        <Route path='*' element={<NaoEncontrada />} />
      </Route>
      <Route element={<AuthLayout />}>
        <Route element={<RotaVisitante />}>
          <Route path='/entrar' element={<Entrar />} />
          <Route path='/criar-conta' element={<CriarConta />} />
          <Route path='/esqueci-senha' element={<EsqueciSenha />} />
        </Route>
        <Route path='/redefinir-senha' element={<RedefinirSenha />} />
      </Route>
      <Route path='/theme' element={<ThemeDisplay />} />
    </Routes>
  );
}

export default App;
