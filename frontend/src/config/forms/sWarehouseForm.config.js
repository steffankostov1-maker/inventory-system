const sWarehouseFormConfig = {
  title: 'Нов договор',
  submitLabel: 'Напред',
  cancelLabel: 'Отказ',
  fields: [
    {
      name: 'tenantId',
      type: 'dropdown',
      label: 'Избери наемател',
      placeholder: 'Избери фирма',
      required: true,
    },
    {
      name: 'sWarehouseId',
      type: 'dropdown',
      label: 'Склад-Сутерен',
      placeholder: 'Избери склад-сутерен',
      required: true,
    },
    {
      name: 'isIndefinite',
      type: 'checkbox',
      label: 'Безсрочен договор',
    },
    {
      name: 'startDate',
      type: 'date',
      label: 'Начална дата',
      required: true,
    },
    {
      name: 'endDate',
      type: 'date',
      label: 'Крайна дата',
      required: true,
    },
    {
      name: 'indexation',
      label: 'Индексира се:',
      type: 'checkbox',
    },
    {
      name: 'tariffVAT',
      type: 'number',
      label: 'Тарифа с ДДС',
      required: true,
      min: 0,
      step: '0.01',
    },
    {
      name: 'waterFeeVAT',
      type: 'number',
      label: 'Тарифа за вода',
      required: true,
      min: 0,
      step: '0.01',
    },
    {
      name: 'hygieneFeeVAT',
      type: 'number',
      label: 'Хигиенни разходи',
      required: true,
      min: 0,
      step: '0.01',
    },
    {
      name: 'paymentDate',
      type: 'number',
      label: 'Падежна дата',
      required: true,
      min: 1,
      step: '1',
    },
  ],
}

export default sWarehouseFormConfig
