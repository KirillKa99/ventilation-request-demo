window.DEMO_CASES = {
  'techno-derevo': {
    brand: 'Техно-Дерево',
    title: 'Расчёт резки деталей для коробок',
    subtitle: 'Чертёж, материал и тираж в одной заявке для расчёта.',
    fields: [
      { id: 'material', label: 'Марка фанеры', value: 'ФК' },
      { id: 'thickness', label: 'Толщина, мм', type: 'number', min: 0.1, step: 0.1, value: '4' },
      { id: 'sheet', label: 'Формат листа, мм', value: '1525 × 1525' },
      { id: 'quantity', label: 'Количество комплектов', type: 'number', value: '100' },
      { id: 'parts', label: 'Детали в комплекте', value: 'Дно 180 × 110, 2 стенки 180 × 55, 2 стенки 102 × 55 мм' },
      { id: 'finish', label: 'Дополнительные работы', value: 'Резка контуров' },
    ],
    files: [
      { id: 'drawing', label: 'Исходный чертёж', accept: '.dxf,.pdf,.svg,.jpg,.jpeg,.png,.webp', sample: 'korobka-180x110.dxf' },
    ],
    primaryLabel: 'Посмотреть заявку на расчёт',
    managerHint: 'Для предварительной суммы понадобятся длина реза по проверенному чертежу, расход материала и ваши ставки. Итог подтверждает мастер.',
  },
};
