// components/ppf/CarProtectionCalculator.tsx
'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
import Icon from '@/components/ui/Icon';
import Button from '@/components/ui/Button';
import { useModalContext } from '@/contexts/ModalContext';
import { useSite } from '@/contexts/SiteContext';
import { usePromotions } from '@/contexts/PromotionsContext';
import { applyPromotionToPrice, formatPromoDiscount } from '@/lib/content/promotions';

interface CarZone {
  id: string;
  name: string;
  price: number;
  category: string;
}

interface Package {
  id: string;
  name: string;
  description: string;
  zones: string[];
  price: number;
  discount: number;
  popular?: boolean;
  bonus?: string;
}

interface CarProtectionCalculatorProps {
  onSelectionChange?: (selectedZones: string[], totalPrice: number, bonus?: string) => void;
}

export default function CarProtectionCalculator({ onSelectionChange }: CarProtectionCalculatorProps) {
  const { openModal } = useModalContext();
  const site = useSite();
  const { promotions } = usePromotions();
  const ppfPrices = site.prices.ppf;
  const ceramicPrices = site.prices.ceramic;

  const CAR_ZONES: CarZone[] = useMemo(() => ppfPrices.zones, [ppfPrices.zones]);
  const PACKAGES: Package[] = useMemo(
    () => ppfPrices.packages.map((pkg) => ({ ...pkg, description: pkg.description || '' })),
    [ppfPrices.packages]
  );
  const CATEGORY_LABELS = ppfPrices.categories || {};

  const [selectedZones, setSelectedZones] = useState<Set<string>>(new Set());
  const [selectedPackage, setSelectedPackage] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'packages' | 'zones'>('packages');
  const [addCeramic, setAddCeramic] = useState(false);
  const [ceramicClassId, setCeramicClassId] = useState(ceramicPrices.classes[0]?.id || 'sedan');
  const [ceramicType, setCeramicType] = useState<'base' | 'premium'>('base');

  const selectPackage = (packageId: string) => {
    const pkg = PACKAGES.find((p) => p.id === packageId);
    if (pkg) {
      setSelectedPackage(packageId);
      if (pkg.zones[0] === 'full_body') {
        setSelectedZones(new Set());
        setAddCeramic(false);
      } else {
        setSelectedZones(new Set(pkg.zones));
      }
    }
  };

  const toggleZone = (zoneId: string) => {
    setSelectedPackage(null);
    setSelectedZones((prev) => {
      const next = new Set(prev);
      if (next.has(zoneId)) {
        next.delete(zoneId);
      } else {
        next.add(zoneId);
      }
      return next;
    });
  };

  // Цена бронирования
  const calculatePrice = useCallback(() => {
    if (selectedPackage) {
      const pkg = PACKAGES.find((p) => p.id === selectedPackage);
      if (pkg) {
        return Math.round(pkg.price * (1 - pkg.discount / 100));
      }
    }

    const sum = Array.from(selectedZones).reduce((total, zoneId) => {
      const zone = CAR_ZONES.find((z) => z.id === zoneId);
      return total + (zone?.price || 0);
    }, 0);

    const count = selectedZones.size;
    const discountTier = ppfPrices.discounts
      .slice()
      .sort((a, b) => b.zones - a.zones)
      .find((d) => count >= d.zones);
    const discount = discountTier?.percent || 0;

    return Math.round(sum * (1 - discount / 100));
  }, [selectedPackage, selectedZones, PACKAGES, CAR_ZONES, ppfPrices.discounts]);

  const totalPrice = calculatePrice();

  // Скидка на керамику = скидка на бронирование
  const getCeramicDiscount = useCallback(() => {
    if (selectedPackage) {
      const pkg = PACKAGES.find((p) => p.id === selectedPackage);
      return pkg?.discount || 0;
    }
    const count = selectedZones.size;
    const discountTier = ppfPrices.discounts
      .slice()
      .sort((a, b) => b.zones - a.zones)
      .find((d) => count >= d.zones);
    return discountTier?.percent || 0;
  }, [selectedPackage, selectedZones, PACKAGES, ppfPrices.discounts]);

  const ceramicDiscount = getCeramicDiscount();

  const ceramicClass = ceramicPrices.classes.find((c) => c.id === ceramicClassId) || ceramicPrices.classes[0];
  const ceramicBasePrice = ceramicClass ? ceramicClass[ceramicType] : 0;
  const ceramicPrice = addCeramic ? Math.round(ceramicBasePrice * (1 - ceramicDiscount / 100)) : 0;
  const baseTotal = totalPrice + ceramicPrice;

  const promoResult = applyPromotionToPrice(baseTotal, promotions);
  const grandTotal = promoResult.finalPrice;
  const promoDiscount = promoResult.discountAmount;
  const activePromo = promoResult.promotion;

  const isFullBody = selectedPackage
    ? PACKAGES.find((p) => p.id === selectedPackage)?.id === 'full_body'
    : selectedZones.has('full_body');

  const selectedZonesList = Array.from(selectedZones);
  const selectedPackageData = selectedPackage ? PACKAGES.find((p) => p.id === selectedPackage) : null;

  const getCurrentBonus = useCallback((): string | undefined => {
    if (selectedPackage) {
      const pkg = PACKAGES.find((p) => p.id === selectedPackage);
      if (pkg?.bonus) return pkg.bonus;
    }
    return selectedPackageData?.bonus;
  }, [selectedPackage, PACKAGES, selectedPackageData]);

  useEffect(() => {
    onSelectionChange?.(
      selectedPackage
        ? PACKAGES.find((p) => p.id === selectedPackage)?.zones || []
        : Array.from(selectedZones),
      grandTotal,
      getCurrentBonus()
    );
  }, [selectedZones, grandTotal, selectedPackage, addCeramic, ceramicClassId, ceramicType, onSelectionChange, PACKAGES, getCurrentBonus]);

  const getZoneName = (zoneId: string) => CAR_ZONES.find((z) => z.id === zoneId)?.name || zoneId;

  const hasSelection = selectedZonesList.length > 0 || !!selectedPackageData;

  const getPackageSavings = () => {
    if (!selectedPackageData || selectedPackageData.discount === 0) return null;
    return {
      original: selectedPackageData.price,
      discounted: totalPrice,
      savings: selectedPackageData.price - totalPrice,
      percent: selectedPackageData.discount,
    };
  };

  const getManualDiscount = () => {
    if (selectedPackage || selectedZones.size < 3) return null;
    const fullPrice = Array.from(selectedZones).reduce((total, zoneId) => {
      const zone = CAR_ZONES.find((z) => z.id === zoneId);
      return total + (zone?.price || 0);
    }, 0);

    const count = selectedZones.size;
    const discountTier = ppfPrices.discounts
      .slice()
      .sort((a, b) => b.zones - a.zones)
      .find((d) => count >= d.zones);
    const percent = discountTier?.percent || 0;
    if (percent === 0) return null;

    return {
      original: fullPrice,
      discounted: totalPrice,
      savings: fullPrice - totalPrice,
      percent,
    };
  };

  const packageSavings = getPackageSavings();
  const manualDiscount = getManualDiscount();

  const handleOrderClick = () => {
    openModal({
      serviceType: 'ppf',
      serviceName: 'Бронирование плёнкой',
      packageName: selectedPackageData?.name,
      selectedZones: selectedPackage ? selectedPackageData?.zones || [] : selectedZonesList,
      totalPrice: grandTotal,
      bonus: getCurrentBonus(),
      ceramic: addCeramic && ceramicClass
        ? {
          className: ceramicClass.name,
          typeName: ceramicPrices.types.find((t) => t.id === ceramicType)?.name,
          price: ceramicPrice,
          discount: ceramicDiscount,
        }
        : undefined,
      source: 'ppf_calculator',
    });
  };

  return (
    <div>
      {/* Вкладки */}
      <div className="flex gap-2 bg-bg-element rounded-xl p-1 w-fit mx-auto mb-8">
        <button
          type="button"
          onClick={() => setActiveTab('packages')}
          className={`rounded-lg px-6 py-2 text-sm font-medium transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-bg-element ${activeTab === 'packages' ? 'bg-accent text-bg-primary' : 'text-text-secondary hover:text-accent'}`}
        >
          <Icon name="FaBox" className="w-3.5 h-3.5 inline mr-2" />
          Готовые пакеты
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('zones')}
          className={`rounded-lg px-6 py-2 text-sm font-medium transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-bg-element ${activeTab === 'zones' ? 'bg-accent text-bg-primary' : 'text-text-secondary hover:text-accent'}`}
        >
          <Icon name="FaList" className="w-3.5 h-3.5 inline mr-2" />
          Собрать самому
        </button>
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        {/* ========== ЛЕВАЯ КОЛОНКА ========== */}
        <div className="lg:col-span-2">
          {activeTab === 'packages' ? (
            <div className="space-y-3">
              {PACKAGES.map((pkg) => {
                const discounted = Math.round(pkg.price * (1 - pkg.discount / 100));
                const isSelected = selectedPackage === pkg.id;

                return (
                  <button
                    type="button"
                    key={pkg.id}
                    onClick={() => selectPackage(pkg.id)}
                    className={`w-full rounded-xl p-4 text-left transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/70 ${isSelected
                      ? 'border-2 border-accent bg-accent/20'
                      : 'border border-white/10 bg-bg-element hover:border-accent/30 hover:bg-accent/10'
                      }`}
                  >
                    <div className="flex items-center justify-between flex-wrap gap-2">
                      <div className="flex items-center gap-3">
                        <div
                          className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${isSelected ? 'bg-accent text-bg-primary' : 'bg-accent/20 text-accent'}`}
                        >
                          <Icon name="FaShieldAlt" className="text-sm" />
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-semibold">{pkg.name}</span>
                            {pkg.popular && (
                              <span className="text-[10px] bg-accent/30 text-accent px-2 py-0.5 rounded-full">
                                Рекомендуем
                              </span>
                            )}
                          </div>
                          <p className="text-text-secondary text-xs">{pkg.description}</p>
                        </div>
                      </div>
                      <div className="text-right shrink-0">
                        {pkg.discount > 0 && (
                          <div className="text-text-secondary/50 line-through text-xs">
                            {pkg.price.toLocaleString('ru-RU')} ₽
                          </div>
                        )}
                        <div className="text-accent font-bold">
                          {discounted.toLocaleString('ru-RU')} ₽
                        </div>
                        {pkg.discount > 0 && (
                          <div className="text-success text-[10px]">–{pkg.discount}%</div>
                        )}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="space-y-4">
              {Object.keys(CATEGORY_LABELS).map((category) => {
                const categoryZones = CAR_ZONES.filter((z) => z.category === category);
                if (categoryZones.length === 0) return null;

                return (
                  <div key={category}>
                    <h4 className="text-xs text-text-secondary/60 uppercase tracking-wider mb-2 px-1">
                      {CATEGORY_LABELS[category]}
                    </h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {categoryZones.map((zone) => (
                        <button
                          type="button"
                          key={zone.id}
                          onClick={() => toggleZone(zone.id)}
                          className={`flex items-center justify-between rounded-xl p-3 text-left transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/70 ${selectedZones.has(zone.id)
                            ? 'border border-accent bg-accent/20'
                            : 'border border-white/10 bg-bg-element hover:border-accent/30 hover:bg-accent/10'
                            }`}
                        >
                          <span className="text-sm pr-2">{zone.name}</span>
                          <span className="text-accent font-semibold text-sm shrink-0">
                            {zone.price.toLocaleString('ru-RU')} ₽
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* ========== ПРАВАЯ КОЛОНКА ========== */}
        <div className="card-base sticky top-24 h-fit p-6">
          <h4 className="font-semibold text-lg mb-4 flex items-center gap-2 border-b border-white/10 pb-3">
            <Icon name="FaShoppingCart" className="text-accent w-4 h-4" />
            Ваш выбор
          </h4>

          {!hasSelection ? (
            <div className="text-center py-8">
              <Icon name="FaHandPointer" className="text-3xl text-text-secondary/30 mb-3 mx-auto" />
              <p className="text-text-secondary text-sm">Выберите зоны или пакет</p>
            </div>
          ) : (
            <div className="space-y-4">
              {/* Единая карточка выбора */}
              <div className="p-4 bg-accent/10 rounded-lg border border-accent/20">
                <div className="flex justify-between items-start mb-3">
                  <div>
                    <p className="text-accent font-semibold">
                      {selectedPackageData ? selectedPackageData.name : 'Свой набор'}
                    </p>
                    <p className="text-text-secondary text-xs mt-0.5">
                      {selectedPackageData
                        ? selectedPackageData.description
                        : `${selectedZonesList.length} зон выбрано`}
                    </p>
                  </div>
                  {selectedPackageData && (
                    <button
                      type="button"
                      onClick={() => setSelectedPackage(null)}
                      className="ml-2 shrink-0 rounded text-text-secondary/50 transition-colors hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/70"
                      aria-label="Сбросить пакет"
                    >
                      <Icon name="FaTimes" className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                {/* Список зон */}
                <div className="mb-3">
                  <p className="text-text-secondary/50 text-[10px] uppercase tracking-wider mb-1.5">
                    Что входит:
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {(selectedPackageData
                      ? selectedPackageData.zones
                      : selectedZonesList
                    ).map((zoneId) => (
                      <span
                        key={zoneId}
                        className="bg-bg-secondary text-text-secondary text-[10px] px-2 py-0.5 rounded-full"
                      >
                        {getZoneName(zoneId)}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Выгода */}
                {(packageSavings || manualDiscount) && (
                  <div className="pt-3 border-t border-accent/20 space-y-1">
                    <div className="flex justify-between text-xs">
                      <span className="text-text-secondary">Без скидки:</span>
                      <span className="text-text-secondary/50 line-through">
                        {(packageSavings ? packageSavings.original : manualDiscount!.original).toLocaleString('ru-RU')} ₽
                      </span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-text-secondary">Со скидкой:</span>
                      <span className="text-accent font-bold text-lg">
                        {(packageSavings ? packageSavings.discounted : manualDiscount!.discounted).toLocaleString('ru-RU')} ₽
                      </span>
                    </div>
                    <div className="flex justify-between text-xs">
                      <span className="text-success">
                        Скидка {packageSavings ? packageSavings.percent : manualDiscount!.percent}%
                      </span>
                      <span className="text-success font-medium">
                        Экономия {(packageSavings ? packageSavings.savings : manualDiscount!.savings).toLocaleString('ru-RU')} ₽
                      </span>
                    </div>
                  </div>
                )}

                {/* Бонус пакета */}
                {selectedPackageData?.bonus && (
                  <div className="pt-2 mt-2 border-t border-accent/20">
                    <p className="text-accent text-[10px]">🎁 {selectedPackageData.bonus}</p>
                  </div>
                )}
              </div>

              {/* Керамика */}
              {!isFullBody && (
                <div className="p-4 bg-bg-secondary rounded-lg space-y-3">
                  <label className="flex items-start gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={addCeramic}
                      onChange={(e) => setAddCeramic(e.target.checked)}
                      className="w-4 h-4 rounded border-white/20 bg-bg-element text-accent focus:ring-accent/50 mt-0.5"
                    />
                    <span className="text-text-secondary text-xs">
                      Добавить керамическое покрытие на незащищённые элементы
                    </span>
                  </label>

                  {addCeramic && (
                    <>
                      <div>
                        <p className="text-text-secondary/50 text-[10px] uppercase tracking-wider mb-2">
                          Класс автомобиля
                        </p>
                        <div className="space-y-1.5">
                          {ceramicPrices.classes.map((cls) => (
                            <button
                              type="button"
                              key={cls.id}
                              onClick={() => setCeramicClassId(cls.id)}
                              className={`w-full rounded-lg px-3 py-2 text-left text-xs transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/70 ${ceramicClassId === cls.id
                                ? 'bg-accent/20 text-accent'
                                : 'bg-bg-element text-text-secondary hover:text-accent'
                                }`}
                            >
                              <span>{cls.name}</span>
                              <span className="text-text-secondary/50 ml-1">({cls.examples})</span>
                            </button>
                          ))}
                        </div>
                      </div>

                      <div>
                        <p className="text-text-secondary/50 text-[10px] uppercase tracking-wider mb-2">
                          Тип покрытия
                        </p>
                        <div className="grid grid-cols-2 gap-2">
                          {ceramicPrices.types.map((type) => (
                            <button
                              type="button"
                              key={type.id}
                              onClick={() => setCeramicType(type.id as 'base' | 'premium')}
                              className={`rounded-lg px-3 py-2 text-center text-xs transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/70 ${ceramicType === type.id
                                ? 'bg-accent/20 text-accent'
                                : 'bg-bg-element text-text-secondary hover:text-accent'
                                }`}
                            >
                              <div className="font-medium">{type.name}</div>
                              <div className="text-text-secondary/50 text-[10px] mt-0.5">
                                {type.description}
                              </div>
                            </button>
                          ))}
                        </div>
                      </div>

                      {ceramicDiscount > 0 && (
                        <div className="bg-accent/5 rounded-lg p-3 text-center">
                          <p className="text-text-secondary text-[10px]">
                            {ceramicPrices.discountNote}
                          </p>
                          <p className="text-success text-xs font-medium mt-0.5">
                            Ваша скидка: –{ceramicDiscount}%
                          </p>
                        </div>
                      )}

                      <div className="flex justify-between items-center pt-2 border-t border-white/5">
                        <span className="text-text-secondary text-xs">Керамика:</span>
                        <div className="text-right">
                          {ceramicDiscount > 0 && (
                            <div className="text-text-secondary/50 line-through text-[10px]">
                              {ceramicBasePrice.toLocaleString('ru-RU')} ₽
                            </div>
                          )}
                          <span className="text-accent font-bold">
                            {ceramicPrice.toLocaleString('ru-RU')} ₽
                          </span>
                        </div>
                      </div>
                      <p className="text-text-secondary/50 text-[10px]">
                        Точная стоимость после осмотра · Полировка включена
                      </p>
                    </>
                  )}
                </div>
              )}

              {/* Акция */}
              {activePromo && (
                <div className="p-3 rounded-lg bg-accent/10 border border-accent/20 text-xs">
                  <p className="text-accent font-medium">{activePromo.title}</p>
                  {promoDiscount > 0 ? (
                    <p className="text-success mt-0.5">
                      Скидка по акции: –{promoDiscount.toLocaleString('ru-RU')} ₽
                      {formatPromoDiscount(activePromo) ? ` (${formatPromoDiscount(activePromo)})` : ''}
                    </p>
                  ) : (
                    <p className="text-text-secondary mt-0.5">Условия акции уточняйте при записи</p>
                  )}
                </div>
              )}

              {/* Итого */}
              <div className="pt-4 border-t border-white/10 space-y-2">
                {ceramicPrice > 0 && (
                  <>
                    <div className="flex justify-between text-xs">
                      <span className="text-text-secondary">Бронирование:</span>
                      <span className="text-accent">{totalPrice.toLocaleString('ru-RU')} ₽</span>
                    </div>
                    <div className="flex justify-between text-xs">
                      <span className="text-text-secondary">Керамика:</span>
                      <span className="text-accent">+{ceramicPrice.toLocaleString('ru-RU')} ₽</span>
                    </div>
                  </>
                )}
                {promoDiscount > 0 && (
                  <div className="flex justify-between text-xs">
                    <span className="text-text-secondary">Акция:</span>
                    <span className="text-success">–{promoDiscount.toLocaleString('ru-RU')} ₽</span>
                  </div>
                )}
                <div className="flex justify-between items-center">
                  <span className="text-text-secondary font-medium">Итого:</span>
                  <span className="text-2xl font-bold text-accent">
                    {grandTotal.toLocaleString('ru-RU')} ₽
                  </span>
                </div>
                {getCurrentBonus() && (
                  <p className="text-accent text-xs text-center">
                    🎁 {getCurrentBonus()}
                  </p>
                )}

                <Button fullWidth onClick={handleOrderClick} className="mt-2">
                  Оставить заявку
                </Button>
              </div>
            </div>
          )}

          <div className="mt-4 p-3 bg-accent/5 rounded-lg text-text-secondary/60 text-xs flex items-start gap-2">
            <Icon name="FaInfoCircle" className="w-3.5 h-3.5 mt-0.5 shrink-0" />
            Цены ориентировочные. Точная стоимость после осмотра автомобиля. {ppfPrices.note}.
          </div>
        </div>
      </div>
    </div>
  );
}
