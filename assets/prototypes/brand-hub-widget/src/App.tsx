import BrandHub from './components/BrandHub/BrandHub';
import { sampleBrands } from './components/BrandHub/sampleData';

function App() {
  return <BrandHub brands={sampleBrands} defaultBrandId="costar" />;
}

export default App;