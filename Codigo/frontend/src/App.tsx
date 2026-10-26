import { useCategorias } from '@/hooks/useCategorias';
import { Route, Routes } from 'react-router';

import ThemeDisplay from '@/pages/ThemeDisplay';
import Home from './pages/Home';

// Página inicial provisória da base técnica (#10): confirma que o front-end conversa com a API.
// O layout definitivo e a Home entram com a issue #15.
function App() {
  const { categorias, carregando, erro } = useCategorias();

  return (
    <main className="mx-auto max-w-3xl px-4 py-12">
      <h1 className="text-3xl font-bold">Bem-vindos ao Doapp!</h1>

      <section className="mt-8" aria-labelledby="titulo-categorias">
        <h2 id="titulo-categorias" className="text-xl font-semibold">
          Categorias
        </h2>

        {carregando && <p className="mt-4 text-gray-700">Carregando categorias…</p>}

        {erro && (
          <p className="mt-4 rounded-lg bg-red-50 p-4 text-red-800" role="alert">
            {erro}
          </p>
        )}

        {!carregando && !erro && (
          <ul className="mt-4 flex flex-wrap gap-2">
            {categorias.map((categoria) => (
              <li key={categoria.id} className="rounded-full bg-gray-100 px-4 py-2">
                {categoria.nome}
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
    <Routes>
      <Route path='/' element={<Home />} />
      <Route path='/theme' element={<ThemeDisplay />} />
    </Routes>
  );
}

export default App;
