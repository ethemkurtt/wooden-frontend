import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  Title,
  Text,
  Paper,
  Table,
  Group,
  Button,
  ActionIcon,
  Badge,
  Image,
  TextInput,
  Skeleton,
  Stack,
  Modal,
  Pagination,
  Box,
  rem,
  Select
} from '@mantine/core';
import { useDisclosure } from '@mantine/hooks';
import { notifications } from '@mantine/notifications';
import { IconPlus, IconEdit, IconTrash, IconSearch, IconFilter } from '@tabler/icons-react';
import api from '../../api/axios';

export default function AdminProducts() {
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [categoryFilter, setCategoryFilter] = useState('');
  const [deleteId, setDeleteId] = useState(null);
  const [deleteOpened, { open: openDelete, close: closeDelete }] = useDisclosure(false);
  
  const queryClient = useQueryClient();

  const { data: categories } = useQuery({
    queryKey: ['admin', 'categories'],
    queryFn: async () => {
      const res = await api.get('/admin/categories');
      return res.data || [];
    }
  });

  const { data, isLoading } = useQuery({
    queryKey: ['admin', 'products', search, page, categoryFilter],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (search) params.append('search', search);
      if (categoryFilter) params.append('category', categoryFilter);
      params.append('page', page);
      params.append('limit', '15');
      const res = await api.get(`/admin/products?${params}`);
      return res.data;
    }
  });

  const deleteMutation = useMutation({
    mutationFn: async (id) => {
      await api.delete(`/admin/products/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['admin', 'products']);
      notifications.show({
        title: 'Başarılı',
        message: 'Ürün silindi',
        color: 'green'
      });
      closeDelete();
    },
    onError: (error) => {
      notifications.show({
        title: 'Hata',
        message: error.response?.data?.message || 'Ürün silinemedi',
        color: 'red'
      });
    }
  });

  const handleDelete = (id) => {
    setDeleteId(id);
    openDelete();
  };

  // Kategori seçenekleri
  const categoryOptions = [
    { value: '', label: 'Tüm Kategoriler' },
    ...(categories?.map(c => ({ value: c._id, label: c.name })) || [])
  ];

  return (
    <Stack gap="lg">
      <Group justify="space-between">
        <Box>
          <Title order={2} style={{ fontFamily: 'Work Sans, sans-serif', fontWeight: 700 }}>
            Ürünler
          </Title>
          <Text c="dimmed" size="sm" style={{ fontFamily: 'Work Sans, sans-serif' }}>
            Toplam {data?.total || 0} ürün
          </Text>
        </Box>
        <Button 
          component={Link} 
          to="/admin/urunler/ekle"
          leftSection={<IconPlus size={18} />}
          style={{
            background: 'linear-gradient(135deg, #8B4513 0%, #A0522D 100%)',
            fontFamily: 'Work Sans, sans-serif'
          }}
        >
          Yeni Ürün
        </Button>
      </Group>

      <Paper p="lg" radius="md" withBorder>
        <Group mb="lg" gap="md">
          <TextInput
            placeholder="Ürün ara..."
            leftSection={<IconSearch size={16} />}
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            w={300}
            styles={{
              input: { fontFamily: 'Work Sans, sans-serif' }
            }}
          />
          <Select
            placeholder="Kategori filtrele"
            leftSection={<IconFilter size={16} />}
            data={categoryOptions}
            value={categoryFilter}
            onChange={(val) => { setCategoryFilter(val || ''); setPage(1); }}
            clearable
            w={200}
            styles={{
              input: { fontFamily: 'Work Sans, sans-serif' }
            }}
          />
        </Group>

        {isLoading ? (
          <Stack gap="xs">
            {[...Array(5)].map((_, i) => (
              <Skeleton key={i} height={60} />
            ))}
          </Stack>
        ) : (
          <>
            <Table.ScrollContainer minWidth={900}>
              <Table 
                striped 
                highlightOnHover
                styles={{
                  th: { fontFamily: 'Work Sans, sans-serif', fontWeight: 600, fontSize: rem(12) },
                  td: { fontFamily: 'Work Sans, sans-serif', fontSize: rem(13) }
                }}
              >
                <Table.Thead>
                  <Table.Tr>
                    <Table.Th>Görsel</Table.Th>
                    <Table.Th>Ürün Adı</Table.Th>
                    <Table.Th>SKU</Table.Th>
                    <Table.Th>Kategori</Table.Th>
                    <Table.Th>Fiyat</Table.Th>
                    <Table.Th>Stok</Table.Th>
                    <Table.Th>Durum</Table.Th>
                    <Table.Th>İşlemler</Table.Th>
                  </Table.Tr>
                </Table.Thead>
                <Table.Tbody>
                  {data?.products?.length === 0 ? (
                    <Table.Tr>
                      <Table.Td colSpan={8}>
                        <Text ta="center" c="dimmed" py="xl" style={{ fontFamily: 'Work Sans, sans-serif' }}>
                          Ürün bulunamadı
                        </Text>
                      </Table.Td>
                    </Table.Tr>
                  ) : (
                    data?.products?.map((product) => (
                      <Table.Tr key={product._id}>
                        <Table.Td>
                          <Image
                            src={product.images?.[0]}
                            alt={product.name}
                            w={50}
                            h={50}
                            radius="sm"
                            fit="cover"
                            fallbackSrc="https://placehold.co/50x50?text=Ürün"
                          />
                        </Table.Td>
                        <Table.Td>
                          <Text fw={500} lineClamp={1} maw={200}>{product.name}</Text>
                        </Table.Td>
                        <Table.Td>
                          <Text size="xs" c="dimmed">{product.sku || '-'}</Text>
                        </Table.Td>
                        <Table.Td>
                          <Badge variant="light" color="gray" size="sm">
                            {product.category?.name || '-'}
                          </Badge>
                        </Table.Td>
                        <Table.Td>
                          {product.salePrice ? (
                            <Stack gap={0}>
                              <Text fw={600} c="orange.7" size="sm">
                                ₺{product.salePrice.toLocaleString('tr-TR')}
                              </Text>
                              <Text size="xs" td="line-through" c="dimmed">
                                ₺{product.price.toLocaleString('tr-TR')}
                              </Text>
                            </Stack>
                          ) : (
                            <Text fw={600} size="sm">₺{product.price?.toLocaleString('tr-TR') || 0}</Text>
                          )}
                        </Table.Td>
                        <Table.Td>
                          <Badge 
                            color={product.stock === 0 ? 'red' : product.stock <= 5 ? 'orange' : 'green'}
                            variant="filled"
                            size="sm"
                          >
                            {product.stock}
                          </Badge>
                        </Table.Td>
                        <Table.Td>
                          <Badge 
                            color={product.isActive ? 'green' : 'gray'} 
                            variant="light"
                            size="sm"
                          >
                            {product.isActive ? 'Aktif' : 'Pasif'}
                          </Badge>
                        </Table.Td>
                        <Table.Td>
                          <Group gap="xs">
                            <ActionIcon
                              variant="subtle"
                              color="blue"
                              component={Link}
                              to={`/admin/urunler/${product._id}`}
                            >
                              <IconEdit size={18} />
                            </ActionIcon>
                            <ActionIcon
                              variant="subtle"
                              color="red"
                              onClick={() => handleDelete(product._id)}
                            >
                              <IconTrash size={18} />
                            </ActionIcon>
                          </Group>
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
                  styles={{
                    control: { fontFamily: 'Work Sans, sans-serif' }
                  }}
                />
              </Group>
            )}
          </>
        )}
      </Paper>

      {/* Delete Confirmation Modal */}
      <Modal 
        opened={deleteOpened} 
        onClose={closeDelete} 
        title={<Text fw={600} style={{ fontFamily: 'Work Sans, sans-serif' }}>Ürünü Sil</Text>}
        centered
      >
        <Text mb="lg" style={{ fontFamily: 'Work Sans, sans-serif' }}>
          Bu ürünü silmek istediğinizden emin misiniz?
        </Text>
        <Group justify="flex-end">
          <Button 
            variant="subtle" 
            onClick={closeDelete}
            style={{ fontFamily: 'Work Sans, sans-serif' }}
          >
            İptal
          </Button>
          <Button 
            color="red" 
            onClick={() => deleteMutation.mutate(deleteId)}
            loading={deleteMutation.isPending}
            style={{ fontFamily: 'Work Sans, sans-serif' }}
          >
            Sil
          </Button>
        </Group>
      </Modal>
    </Stack>
  );
}
