import { Link } from 'react-router';

function Home() {
    return (
        <main className="space-y-4 p-8">
            <p className="text-2xl font-bold">Bem-vindos ao Doapp!</p>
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