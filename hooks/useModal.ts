'use client';

import { useState, useCallback } from 'react';

export interface ModalCeramicInfo {
  className?: string;
  typeName?: string;
  price?: number;
  discount?: number;
}

export interface ModalOptions {
  serviceType?: 'polish' | 'ceramic' | 'ppf' | 'general';
  serviceName?: string;
  packageName?: string;
  selectedZones?: string[];
  totalPrice?: number;
  bonus?: string;
  ceramic?: ModalCeramicInfo;
  source?: string;
}

export function useModal() {
  const [isOpen, setIsOpen] = useState(false);
  const [modalOptions, setModalOptions] = useState<ModalOptions>({});

  const openModal = useCallback((options: ModalOptions = {}) => {
    setModalOptions(options);
    setIsOpen(true);
  }, []);

  const closeModal = useCallback(() => {
    setIsOpen(false);
  }, []);

  return { isOpen, modalOptions, openModal, closeModal };
}
