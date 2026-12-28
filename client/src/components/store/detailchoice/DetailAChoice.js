import ProductChoice from './ProductChoice';

const product = {
    name: '샴푸샵 두피케어 샴푸 720ml',
    description: '건강한 두피를 위한 완벽한 케어',
    regular: '25,900원',
    sale: '18,900원',
    discount: '27%',
};

export default function DetailAChoice() {
  return <ProductChoice product={product} />;
}
