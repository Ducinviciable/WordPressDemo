import Link from 'next/link';

export default function Header() {
  return (
    <header className="sticky top-0 z-50 w-full bg-background/80 backdrop-blur-sm">
      <div className="container mx-auto px-4 h-16 flex items-center">
        <Link href="/" className="text-2xl font-bold font-headline text-foreground">
          Clarity
        </Link>
      </div>
    </header>
  );
}
