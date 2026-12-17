import { describe, expect, it } from 'vitest';
import { formatOrderMessage } from '@/app/api/order/route';

describe('formatOrderMessage', () => {
  it('включает данные заявки, зоны, акцию и промокод', () => {
    const message = formatOrderMessage({
      name: 'Иван',
      phone: '+79620555858',
      car: 'BMW X5',
      service: 'Бронирование плёнкой',
      source: 'ppf_calculator',
      selectedZones: 'hood,roof',
      totalPrice: 25000,
      packageName: 'Комплекс',
      bonus: 'Полировка в подарок',
      ceramicClass: 'Кроссовер',
      ceramicType: 'База',
      ceramicPrice: 30000,
      promotion: 'Весенняя акция',
      promoCode: 'SPRING15',
      message: 'Нужна консультация',
    });

    expect(message).toContain('Имя: Иван');
    expect(message).toContain('Телефон: +7 (962) 055-58-58');
    expect(message).toContain('Зоны: Капот целиком, Крыша');
    expect(message).toContain('Акция: Весенняя акция');
    expect(message).toContain('Промокод: SPRING15');
    expect(message).toContain('Бонус: Полировка в подарок');
    expect(message).toContain('Комментарий: Нужна консультация');
  });

  it('не добавляет пустые строки', () => {
    const message = formatOrderMessage({ name: 'Анна', phone: '+79620555858' });
    expect(message).toContain('Имя: Анна');
    expect(message).not.toContain('Автомобиль:');
    expect(message).not.toContain('Акция:');
    expect(message).not.toContain('Промокод:');
  });
});
