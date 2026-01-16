import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { ChevronLeft, ChevronRight } from 'lucide-react';

type PaginationControlsProps = {
  currentPage: number;
  totalPages: number;
};

export default function PaginationControls({ currentPage, totalPages }: PaginationControlsProps) {
  const hasPrev = currentPage > 1;
  const hasNext = currentPage < totalPages;

  return (
    <div className="flex justify-center items-center gap-4">
      <Button asChild variant="outline" disabled={!hasPrev}>
        <Link href={`/?page=${currentPage - 1}`} aria-disabled={!hasPrev}>
          <ChevronLeft />
          Previous
        </Link>
      </Button>
      <span className="text-sm text-muted-foreground">
        Page {currentPage} of {totalPages}
      </span>
      <Button asChild variant="outline" disabled={!hasNext}>
        <Link href={`/?page=${currentPage + 1}`} aria-disabled={!hasNext}>
          Next
          <ChevronRight />
        </Link>
      </Button>
    </div>
  );
}
