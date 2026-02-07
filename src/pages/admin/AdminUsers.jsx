import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  Title,
  Text,
  Paper,
  Table,
  Group,
  Badge,
  Avatar,
  Select,
  Stack,
  TextInput,
  Skeleton,
  Pagination
} from '@mantine/core';
import { notifications } from '@mantine/notifications';
import { IconSearch } from '@tabler/icons-react';
import api from '../../api/axios';

export default function AdminUsers() {
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ['admin', 'users', search, page],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (search) params.append('search', search);
      params.append('page', page);
      params.append('limit', '10');
      const res = await api.get(`/admin/users?${params}`);
      return res.data;
    }
  });

  const updateRoleMutation = useMutation({
    mutationFn: async ({ id, role }) => {
      return api.put(`/admin/users/${id}`, { role });
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['admin', 'users']);
      notifications.show({
        title: 'Başarılı',
        message: 'Kullanıcı rolü güncellendi',
        color: 'green'
      });
    },
    onError: (error) => {
      notifications.show({
        title: 'Hata',
        message: error.response?.data?.message || 'Güncelleme başarısız',
        color: 'red'
      });
    }
  });

  return (
    <Stack gap="lg">
      <Title order={2} style={{ fontFamily: 'Playfair Display, serif' }}>
        Kullanıcılar
      </Title>

      <Paper p="lg" radius="md" withBorder>
        <TextInput
          placeholder="Kullanıcı ara..."
          leftSection={<IconSearch size={16} />}
          value={search}
          onChange={(e) => { setSearch(e.target.value); setPage(1); }}
          mb="md"
          w={300}
        />

        {isLoading ? (
          <Stack gap="xs">
            {[...Array(5)].map((_, i) => (
              <Skeleton key={i} height={60} />
            ))}
          </Stack>
        ) : (
          <>
            <Table.ScrollContainer minWidth={700}>
              <Table striped highlightOnHover>
                <Table.Thead>
                  <Table.Tr>
                    <Table.Th>Kullanıcı</Table.Th>
                    <Table.Th>E-posta</Table.Th>
                    <Table.Th>Sipariş Sayısı</Table.Th>
                    <Table.Th>Kayıt Tarihi</Table.Th>
                    <Table.Th>Rol</Table.Th>
                  </Table.Tr>
                </Table.Thead>
                <Table.Tbody>
                  {data?.users?.length === 0 ? (
                    <Table.Tr>
                      <Table.Td colSpan={5}>
                        <Text ta="center" c="dimmed" py="md">
                          Kullanıcı bulunamadı
                        </Text>
                      </Table.Td>
                    </Table.Tr>
                  ) : (
                    data?.users?.map((user) => (
                      <Table.Tr key={user._id}>
                        <Table.Td>
                          <Group gap="sm">
                            <Avatar color="orange" radius="xl">
                              {user.name?.charAt(0)}
                            </Avatar>
                            <Text fw={500}>{user.name}</Text>
                          </Group>
                        </Table.Td>
                        <Table.Td>
                          <Text size="sm" c="dimmed">{user.email}</Text>
                        </Table.Td>
                        <Table.Td>{user.orderCount || 0}</Table.Td>
                        <Table.Td>
                          {new Date(user.createdAt).toLocaleDateString('tr-TR')}
                        </Table.Td>
                        <Table.Td>
                          <Select
                            size="xs"
                            data={[
                              { value: 'user', label: 'Kullanıcı' },
                              { value: 'admin', label: 'Admin' }
                            ]}
                            value={user.role}
                            onChange={(value) => updateRoleMutation.mutate({ id: user._id, role: value })}
                            w={120}
                          />
                        </Table.Td>
                      </Table.Tr>
                    ))
                  )}
                </Table.Tbody>
              </Table>
            </Table.ScrollContainer>

            {data?.pages > 1 && (
              <Group justify="center" mt="lg">
                <Pagination
                  total={data.pages}
                  value={page}
                  onChange={setPage}
                  color="orange"
                />
              </Group>
            )}
          </>
        )}
      </Paper>
    </Stack>
  );
}
