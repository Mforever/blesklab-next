// app/not-found.tsx
import Button from '@/components/ui/Button';

export default function NotFound() {
  return (
    <div className="section-surface flex min-h-[70vh] items-center justify-center px-4 pb-24 pt-32">
      <div className="text-center">
        <div className="mb-4 text-7xl font-bold text-accent/20 sm:text-8xl">404</div>
        <h1 className="mb-4 text-2xl font-bold sm:text-3xl">Страница не найдена</h1>
        <p className="mx-auto mb-8 max-w-md text-sm text-text-secondary sm:text-base">
          Возможно, вы перешли по старой ссылке или страница была перемещена.
        </p>
        <div className="flex flex-wrap justify-center gap-3 sm:gap-4">
          <Button href="/">На главную</Button>
          <Button href="/contacts" variant="outline">Контакты</Button>
        </div>
      </div>
    </div>
  );
}
