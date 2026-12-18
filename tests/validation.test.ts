import { describe, expect, it } from 'vitest';
import {
  formatZodError,
  normalizePhoneForDisplay,
  orderSchema,
  reviewSchema,
} from '@/lib/validation';

describe('orderSchema', () => {
  it('нормализует российский телефон и сохраняет поля заявки', () => {
    const parsed = orderSchema.safeParse({
      name: ' Иван ',
      phone: '+7 (962) 055-58-58',
      service: 'Полировка',
      promotion: 'Весенняя акция',
      promoCode: 'SPRING15',
      totalPrice: 12000,
      consent: true,
    });
    expect(parsed.success).toBe(true);
    if (parsed.success) {
      expect(parsed.data.name).toBe('Иван');
      expect(parsed.data.phone).toBe('+79620555858');
      expect(parsed.data.promotion).toBe('Весенняя акция');
      expect(parsed.data.promoCode).toBe('SPRING15');
    }
  });

  it('отклоняет слишком короткий телефон и пустое имя', () => {
    expect(orderSchema.safeParse({ name: 'Иван', phone: '+7 962', consent: true }).success).toBe(false);
    expect(orderSchema.safeParse({ name: '', phone: '+79620555858', consent: true }).success).toBe(false);
  });

  it('требует согласие на обработку персональных данных', () => {
    expect(orderSchema.safeParse({ name: 'Иван', phone: '+79620555858' }).success).toBe(false);
    expect(orderSchema.safeParse({ name: 'Иван', phone: '+79620555858', consent: false }).success).toBe(false);
    expect(orderSchema.safeParse({ name: 'Иван', phone: '+79620555858', consent: true }).success).toBe(true);
  });

  it('принимает массив зон', () => {
    const parsed = orderSchema.safeParse({
      name: 'Иван',
      phone: '+79620555858',
      selectedZones: ['hood', 'roof'],
      consent: true,
    });
    expect(parsed.success).toBe(true);
  });
});

describe('reviewSchema', () => {
  it('требует текст не короче 10 символов', () => {
    expect(
      reviewSchema.safeParse({ name: 'Анна', rating: 5, text: 'Коротко' }).success
    ).toBe(false);
    expect(
      reviewSchema.safeParse({ name: 'Анна', rating: 5, text: 'Очень довольна результатом работы' }).success
    ).toBe(true);
  });

  it('ограничивает оценку диапазоном 1–5', () => {
    expect(
      reviewSchema.safeParse({ name: 'Анна', rating: 6, text: 'Очень довольна результатом работы' }).success
    ).toBe(false);
  });
});

describe('normalizePhoneForDisplay', () => {
  it('форматирует 11-значные номера', () => {
    expect(normalizePhoneForDisplay('+79620555858')).toBe('+7 (962) 055-58-58');
    expect(normalizePhoneForDisplay('89620555858')).toBe('+7 (962) 055-58-58');
  });

  it('форматирует 10-значный номер, начинающийся с 9', () => {
    expect(normalizePhoneForDisplay('9620555858')).toBe('+7 (962) 055-58-58');
  });

  it('возвращает исходную строку, если номер не распознан', () => {
    expect(normalizePhoneForDisplay('+1 555 0100')).toBe('+1 555 0100');
  });
});

describe('formatZodError', () => {
  it('возвращает сообщение первой ошибки', () => {
    const parsed = orderSchema.safeParse({ name: '', phone: '+79620555858', consent: true });
    expect(parsed.success).toBe(false);
    if (!parsed.success) {
      expect(typeof formatZodError(parsed.error)).toBe('string');
      expect(formatZodError(parsed.error).length).toBeGreaterThan(0);
    }
  });
});
