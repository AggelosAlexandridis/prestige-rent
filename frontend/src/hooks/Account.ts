import { useAppQuery } from '../utils/Api';

export default function useAccount() {
  const account = useAppQuery({
    path: 'account',
  });

  return account.data;
}
