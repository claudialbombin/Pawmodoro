// Settings tab: pick one of the ten cats or five dogs and dress it up.
(function () {
  'use strict';

  const { registerTab } = window.Pawmodoro.Settings;
  const { CatArt, Coats } = window.Pawmodoro;

  const SLOTS = [
    { key: 'hat', label: 'Hat' },
    { key: 'glasses', label: 'Glasses' },
    { key: 'neck', label: 'Neck' },
  ];

  registerTab({
    id: 'coat',
    label: 'Coat & style',
    icon: '🐾',
    order: 20,
    intro:
      'Ten cats and five dogs to choose from, plus a few accessories for the fashion-forward pet.',
    render(body, { el, get, set }) {
      const coatId = get('cat.coat');
      const accessories = get('cat.accessories') || {};
      const extras = CatArt.renderAccessories(accessories);

      // Large live preview of the current look.
      const preview = el('div', { class: 'coat-preview', 'aria-hidden': 'true' });
      preview.innerHTML = CatArt.renderCat(Coats.byId(coatId), { extras });

      const accessoryRows = SLOTS.map((slot) => {
        const select = el(
          'select',
          {
            'aria-label': slot.label,
            onchange: (event) => set(`cat.accessories.${slot.key}`, event.target.value),
          },
          CatArt.ACCESSORY_OPTIONS[slot.key].map((option) =>
            el(
              'option',
              { value: option.id, selected: option.id === accessories[slot.key] },
              option.name
            )
          )
        );
        return el('label', { class: 'row' }, el('strong', {}, slot.label), select);
      });

      body.append(
        el(
          'section',
          { class: 'card coat-hero' },
          preview,
          el(
            'div',
            { class: 'coat-hero-side' },
            el('h2', {}, Coats.byId(coatId).name),
            el('div', { class: 'accessory-list' }, accessoryRows)
          )
        )
      );

      const pickerFor = (coats, label) => {
        const grid = el('div', { class: 'coat-grid', role: 'radiogroup', 'aria-label': label });
        for (const coat of coats) {
          const thumb = el('span', { class: 'coat-thumb', 'aria-hidden': 'true' });
          thumb.innerHTML = CatArt.renderCat(coat, { desk: false });
          grid.append(
            el(
              'button',
              {
                type: 'button',
                role: 'radio',
                'aria-checked': String(coat.id === coatId),
                class: coat.id === coatId ? 'coat-option active' : 'coat-option',
                onclick: () => set('cat.coat', coat.id),
              },
              thumb,
              el('span', {}, coat.name)
            )
          );
        }
        return el('section', { class: 'card' }, el('h2', {}, label), grid);
      };

      const cats = Coats.COATS.filter((coat) => coat.species !== 'dog');
      const dogs = Coats.COATS.filter((coat) => coat.species === 'dog');
      body.append(pickerFor(cats, 'Cats'), pickerFor(dogs, 'Dogs'));
    },
  });
})();
