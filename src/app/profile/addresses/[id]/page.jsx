
'use client';

import ProfileLayout from '@/components/profile/ProfileLayout';
import AddressForm from '@/components/profile/AddressForm';
import { useParams } from 'next/navigation';

const EditAddressPage = () => {
  const { id } = useParams();

  return (
    <ProfileLayout>
      <AddressForm addressId={id} />
    </ProfileLayout>
  );
};

export default EditAddressPage;
