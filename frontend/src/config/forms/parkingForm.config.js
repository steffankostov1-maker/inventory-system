const parkingFormConfig = {
  title: '\u041d\u043e\u0432 \u0434\u043e\u0433\u043e\u0432\u043e\u0440',
  submitLabel: '\u041d\u0430\u043f\u0440\u0435\u0434',
  cancelLabel: '\u041e\u0442\u043a\u0430\u0437',
  fields: [
    {
      name: 'tenantId',
      type: 'dropdown',
      label: '\u0418\u0437\u0431\u0435\u0440\u0438 \u043d\u0430\u0435\u043c\u0430\u0442\u0435\u043b',
      placeholder: '\u0418\u0437\u0431\u0435\u0440\u0438 \u0444\u0438\u0440\u043c\u0430',
      required: true,
    },
    {
      name: 'parkingSpotId',
      type: 'dropdown',
      label: '\u041f\u0430\u0440\u043a\u043e\u043c\u044f\u0441\u0442\u043e',
      placeholder: '\u0418\u0437\u0431\u0435\u0440\u0438 \u043c\u044f\u0441\u0442\u043e',
      required: true,
    },
    {
      name: 'contractType',
      type: 'dropdown',
      label: '\u0422\u0438\u043f',
      required: true,
      options: [
        '\u0410\u0431\u043e\u043d\u0430\u0442',
        '\u0412\u0440\u0435\u043c\u0435\u043d\u0435\u043d',
        '\u0414\u043d\u0435\u0432\u0435\u043d',
        '\u041f\u0430\u0440\u043a\u043e\u043c\u044f\u0441\u0442\u043e \u043a\u044a\u043c \u043f\u0430\u0432\u0438\u043b\u0438\u043e\u043d',
        '\u041f\u0430\u0440\u043a\u0438\u043d\u0433',
      ],
    },
    {
      name: 'isIndefinite',
      type: 'checkbox',
      label: '\u0411\u0435\u0437\u0441\u0440\u043e\u0447\u0435\u043d \u0434\u043e\u0433\u043e\u0432\u043e\u0440',
    },
    {
      name: 'startDate',
      type: 'date',
      label: '\u041d\u0430\u0447\u0430\u043b\u043d\u0430 \u0434\u0430\u0442\u0430',
      required: true,
    },
    {
      name: 'endDate',
      type: 'date',
      label: '\u041a\u0440\u0430\u0439\u043d\u0430 \u0434\u0430\u0442\u0430',
      required: true,
    },
    {
      name: 'paymentCycleDays',
      type: 'number',
      label: '\u0426\u0438\u043a\u044a\u043b \u043d\u0430 \u043f\u043b\u0430\u0449\u0430\u043d\u0435',
      required: true,
      min: 1,
      step: '1',
    },
    {
      name: 'tariffWithVAT',
      type: 'number',
      label: '\u0422\u0430\u0440\u0438\u0444\u0430 \u0441 \u0414\u0414\u0421',
      required: true,
      min: 0,
      step: '0.01',
    },
  ],
}

export default parkingFormConfig
