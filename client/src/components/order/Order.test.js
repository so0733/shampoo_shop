import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import api from '../../api';
import { checkoutItems, totals } from '../../checkout';
import Order from './Order';

jest.mock('../../api', () => ({ get: jest.fn(), post: jest.fn() }));
jest.mock('../common/Header', () => () => null);
jest.mock('../common/Footer', () => () => null);

const items = checkoutItems([
  { productId: 'a', productName: 'A', price: 20000, quantity: 3 },
  { productId: 'b', productName: 'B', price: 10000, quantity: 1 }
]);

function openOrder(state) {
  render(<MemoryRouter initialEntries={[{ pathname: '/order', state }]}>
    <Routes>
      <Route path="/order" element={<Order />} />
      <Route path="/cart" element={<div>cart</div>} />
      <Route path="/" element={<div>home</div>} />
    </Routes>
  </MemoryRouter>);
}

beforeEach(() => {
  window.alert = jest.fn();
  api.get.mockResolvedValue({ data: { user: { name: 'Kim', phone: '010', email: 'a@example.com', address: {} } } });
  api.post.mockResolvedValue({});
});

test('direct entry redirects to cart', async () => {
  openOrder(null);
  expect(await screen.findByText('cart')).toBeInTheDocument();
});

test('preserves quantities and submits only checked items', async () => {
  expect(totals(items).totalPrice).toBe(70000);
  expect(totals([]).totalPrice).toBe(0);
  openOrder({ selectedItems: items });
  await screen.findByDisplayValue('Kim');
  const boxes = screen.getAllByRole('checkbox');
  fireEvent.click(boxes[1]);
  fireEvent.click(boxes[0]);
  fireEvent.click(screen.getByText('결제하기'));
  expect(api.post).not.toHaveBeenCalled();
  fireEvent.click(boxes[0]);
  fireEvent.click(screen.getByText('무통장 입금'));
  fireEvent.click(screen.getByText('결제하기'));
  await screen.findByText('home');
  expect(api.post).toHaveBeenCalledTimes(1);
  expect(api.post.mock.calls[0][1].orderInfo.items).toEqual([{ productId: 'a', price: 20000, quantity: 3 }]);
});
