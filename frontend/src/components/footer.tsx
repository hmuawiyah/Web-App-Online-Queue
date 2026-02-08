import Link from 'next/link'

export default function Footer() {
    return (
        <footer className="border-t border-border py-3">
            <div className="max-w-7xl mx-auto px-4 text-center text-xs text-muted-foreground">
                <Link href="https://github.com/hmuawiyah" target="_blank" className="font-semibold hover:text-primary"> Github </Link> © 2026 Online Queue - Husein's Web Portfolio
            </div>
        </footer>
    )
}
