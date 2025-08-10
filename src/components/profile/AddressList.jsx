'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import { Plus, Edit, Trash2 } from 'lucide-react';
import Link from 'next/link';

const AddressList = () => {
  const { data: session } = useSession();
  const [addresses, setAddresses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (session) {
      fetchAddresses();
    }
  }, [session]);

  const fetchAddresses = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/user/profile');
      if (response.ok) {
        const data = await response.json();
        setAddresses(data.addresses || []);
      } else {
        setError('Failed to fetch addresses.');
      }
    } catch (err) {
      setError('An error occurred while fetching addresses.');
    }
    setLoading(false);
  };

  const handleDelete = async (addressId) => {
    if (window.confirm('Are you sure you want to delete this address?')) {
      try {
        const response = await fetch(
          `/api/user/profile/addresses/${addressId}`,
          {
            method: 'DELETE',
          }
        );

        if (response.ok) {
          fetchAddresses(); // Refresh the list
        } else {
          const data = await response.json();
          setError(data.error || 'Failed to delete address.');
        }
      } catch (err) {
        setError('An error occurred while deleting the address.');
      }
    }
  };

  if (loading) {
    return <div>Loading...</div>;
  }

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle>Your Addresses</CardTitle>
        <Link href="/profile/addresses/new">
          <Button variant="outline">
            <Plus className="w-4 h-4 mr-2" />
            Add Address
          </Button>
        </Link>
      </CardHeader>
      <CardContent>
        {error && (
          <div className="bg-gray-100 text-gray-900 p-3 rounded border border-gray-200 mb-4">
            {error}
          </div>
        )}
        <div className="space-y-4">
          {addresses.length > 0 ? (
            addresses.map((address) => (
              <div
                key={address._id}
                className="border p-4 rounded-md flex justify-between items-start"
              >
                <div>
                  <p className="font-semibold">{address.label}</p>
                  <p>{address.street}</p>
                  <p>
                    {address.city}, {address.state} {address.zipCode}
                  </p>
                </div>
                <div className="flex items-center space-x-2">
                  <Link href={`/profile/addresses/${address._id}`}>
                    <Button variant="ghost" size="sm">
                      <Edit className="w-4 h-4" />
                    </Button>
                  </Link>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleDelete(address._id)}
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            ))
          ) : (
            <p>You have no saved addresses.</p>
          )}
        </div>
      </CardContent>
    </Card>
  );
};

export default AddressList;
