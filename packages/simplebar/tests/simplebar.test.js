import { waitFor, waitForElementToBeRemoved } from '@testing-library/dom';

let SimpleBar;

beforeEach(() => {
  jest.isolateModules(() => {
    SimpleBar = require('../src').default;
  });

  // Set up our document body
  document.body.innerHTML =
    '<div id="simplebar" data-simplebar-auto-hide="true"></div>';
});

test('should return the element options', async () => {
  const simpleBar = new SimpleBar(document.getElementById('simplebar'));
  await new Promise(process.nextTick);
  expect(SimpleBar.getOptions(simpleBar.el.attributes)).toEqual({
    autoHide: true,
  });
});

const prerendered = (axes) =>
  '<div class="simplebar-wrapper"><div class="simplebar-mask"><div class="simplebar-offset">' +
  '<div class="simplebar-content-wrapper"><div class="simplebar-content"></div></div>' +
  '</div></div></div>' +
  axes
    .map(
      (dir) =>
        `<div class="simplebar-track simplebar-${dir}"><div class="simplebar-scrollbar"></div></div>`
    )
    .join('');

test('should adopt pre-rendered tracks instead of appending new ones', () => {
  const el = document.getElementById('simplebar');
  el.innerHTML = prerendered(['horizontal', 'vertical']);
  const [horizontal, vertical] = el.querySelectorAll(
    ':scope > .simplebar-track'
  );

  const simpleBar = new SimpleBar(el);

  expect(el.querySelectorAll(':scope > .simplebar-track')).toHaveLength(2);
  expect(simpleBar.axis.x.track.el).toBe(horizontal);
  expect(simpleBar.axis.y.track.el).toBe(vertical);
});

test('should append only the missing track', () => {
  const el = document.getElementById('simplebar');
  el.innerHTML = prerendered(['vertical']);
  const vertical = el.querySelector(':scope > .simplebar-vertical');

  const simpleBar = new SimpleBar(el);

  expect(simpleBar.axis.y.track.el).toBe(vertical);
  expect(el.querySelectorAll(':scope > .simplebar-track')).toHaveLength(2);
  expect(
    simpleBar.axis.x.track.el.querySelector('.simplebar-scrollbar')
  ).not.toBeNull();
});

test('unmount on node removed from DOM', async () => {
  const simpleBar = new SimpleBar(document.getElementById('simplebar'));

  await waitFor(() =>
    expect(
      document.getElementById('simplebar').getAttribute('data-simplebar')
    ).toEqual('init')
  );

  waitForElementToBeRemoved(document.getElementById('simplebar')).then(() => {
    expect(SimpleBar.instances.get(simpleBar.el)).toBeUndefined();
  });

  document.getElementById('simplebar').remove();
});
