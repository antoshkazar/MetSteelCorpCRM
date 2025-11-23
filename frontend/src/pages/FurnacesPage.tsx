import { useFurnaces } from '../features/smelting/hooks';
import { FurnaceList } from '../features/smelting/components/FurnaceList';

const FurnacesPage = () => {
  const { data, isLoading } = useFurnaces();
  return <FurnaceList data={data} isLoading={isLoading} />;
};

export default FurnacesPage;

