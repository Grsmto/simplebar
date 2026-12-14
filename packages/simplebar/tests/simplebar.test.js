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

afterEach(() => SimpleBar.removeObserver());

test('should return the element options', async () => {
  const simpleBar = new SimpleBar(document.getElementById('simplebar'));
  await new Promise(process.nextTick);
  expect(SimpleBar.getOptions(simpleBar.el.attributes)).toEqual({
    autoHide: true,
  });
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

const mount = async (html) => {
  document.body.innerHTML = html;
  const el = document.body.firstElementChild;
  await waitFor(() => expect(el.getAttribute('data-simplebar')).toBe('init'));
  return el;
};

test('should restart an element whose init attribute was reset', async () => {
  const el = await mount('<div data-simplebar><p>old</p></div>');
  const stale = SimpleBar.instances.get(el);

  el.innerHTML = '<p>new</p>';
  el.setAttribute('data-simplebar', '');

  await waitFor(() => expect(el.getAttribute('data-simplebar')).toBe('init'));
  expect(SimpleBar.instances.get(el)).not.toBe(stale);
  expect(el.querySelectorAll(':scope > .simplebar-track')).toHaveLength(2);
  expect(el.querySelector('.simplebar-content').textContent).toBe('new');
});

test('should unmount without restarting when the attribute is removed', async () => {
  const el = await mount('<div data-simplebar><p>old</p></div>');

  el.removeAttribute('data-simplebar');

  await waitFor(() => expect(SimpleBar.instances.has(el)).toBe(false));
  expect(el.hasAttribute('data-simplebar')).toBe(false);
});
