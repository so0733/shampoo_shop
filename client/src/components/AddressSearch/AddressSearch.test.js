import { act, render, waitFor } from '@testing-library/react';
import AddressSearch from './AddressSearch';

test('loads the Kakao CDN script and passes selected fields to the form', async () => {
  const onAddressSelect = jest.fn();
  const onClose = jest.fn();
  const embed = jest.fn();
  const Postcode = jest.fn(() => ({ embed }));
  render(<AddressSearch onAddressSelect={onAddressSelect} onClose={onClose} />);
  const script = await waitFor(() => {
    const element = document.querySelector('script[src*="postcode.v2.js"]');
    expect(element.src).toBe('https://t1.kakaocdn.net/mapjsapi/bundle/postcode/prod/postcode.v2.js');
    return element;
  });
  // The installed React wrapper uses Kakao's backwards-compatible namespace.
  window.daum = { Postcode };
  try {
    await act(async () => { script.dispatchEvent(new Event('load')); });
    expect(embed).toHaveBeenCalledTimes(1);
    act(() => Postcode.mock.calls[0][0].oncomplete({
      zonecode: '01234', address: '테스트로 1', bname: '테스트동', buildingName: ''
    }));
    expect(onAddressSelect).toHaveBeenCalledWith({
      zipcode: '01234', basicAddress: '테스트로 1', extraAddress: '(테스트동)'
    });
    expect(onClose).toHaveBeenCalledTimes(1);
  } finally {
    delete window.daum;
    script.remove();
  }
});
