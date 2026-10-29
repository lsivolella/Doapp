import { Link } from 'react-router';

import { useCategorias } from '@/hooks/useCategorias';

// Página inicial provisória da base técnica (#10): confirma que o front-end conversa com a API.
// O layout definitivo e a Home entram com a issue #15.
function Home() {
    const { categorias, carregando, erro } = useCategorias();

    return (
        <main className="space-y-4 p-8">
            <p className="text-2xl font-bold">Bem-vindos ao Doapp!</p>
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
            <Link
                to="/theme"
                className="inline-block rounded-full bg-accent px-6 py-3 text-button text-accent-foreground"
            >
                Ver tema
            </Link>
        </main>
    );
}

export default Home;