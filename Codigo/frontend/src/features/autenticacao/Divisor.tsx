function Divisor({ children }: { children: string }) {
    return (
        <div className='flex items-center gap-3 text-body text-muted'>
            <span aria-hidden className='h-px flex-1 bg-line' />
            <p>{children}</p>
            <span aria-hidden className='h-px flex-1 bg-line' />
        </div>
    );
}

export default Divisor;
