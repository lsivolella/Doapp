const colors = [
    ['bg-background', 'background'],
    ['bg-surface', 'surface'],
    ['bg-surface-soft', 'surface-soft'],
    ['bg-line', 'line'],
    ['bg-foreground text-background', 'foreground'],
    ['bg-muted text-background', 'muted'],
    ['bg-faint', 'faint'],
    ['bg-accent text-accent-foreground', 'accent'],
    ['bg-accent-soft', 'accent-soft'],
    ['bg-sage text-background', 'sage'],
    ['bg-sage-soft', 'sage-soft'],
    ['bg-navy text-background', 'navy'],
    ['bg-navy-soft', 'navy-soft'],
    ['bg-highlight', 'highlight'],
    ['bg-highlight-soft', 'highlight-soft'],
    ['bg-danger text-background', 'danger'],
    ['bg-danger-soft', 'danger-soft'],
];

const texts = [
    'text-display', 'text-title-1', 'text-title-2', 'text-title-3',
    'text-section', 'text-subtitle-l', 'text-body-l', 'text-subtitle',
    'text-card-title', 'text-button', 'text-body', 'text-label',
    'text-subtitle-s', 'text-link', 'text-caption',
    'text-caption-medium', 'text-caption-bold', 'text-eyebrow',
];

function ThemeDisplay() {
    return (
        <main className="space-y-8 p-8">
            <header className="space-y-3">
                <p className="text-eyebrow text-accent">01 · Base visual</p>
                <h1 className="text-display">
                    Doapp, <strong>do jeito de hoje</strong>
                </h1>
            </header>

            <section className="grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-6">
                {colors.map(([classes, name]) => (
                    <div key={name} className={`${classes} flex h-24 items-end rounded-card border border-line p-3 text-label`}>
                        {name}
                    </div>
                ))}
            </section>

            <section className="space-y-3 rounded-painel bg-surface p-6 shadow-card">
                {texts.map((cls) => (
                    <p key={cls} className={cls}>
                        {cls} — Doar é simples e seguro
                    </p>
                ))}
            </section>
        </main>
    );
}

export default ThemeDisplay;
